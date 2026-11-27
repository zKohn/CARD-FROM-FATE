#!/usr/bin/env python3
"""
scripts/process_portraits.py
Card From Fate - Pipeline de Processamento, Recorte e Tinting de Retratos Anime

Processa imagens brutas de raw_portraits/ para public/assets/portraits/:
1. Remoção de fundo branco via flood-fill dos 4 cantos + anti-aliasing (sem halos)
2. Subtração inteligente do manequim com segmentação anatômica:
   - base/: Preservação integral do busto (corpo, rosto, ombros)
   - hair/: Isolamento 100% limpo do cabelo (coroa + mechas), eliminação total do corpo (y >= 305)
           e fechamento de buracos internos (zero "queijo suíço")
   - accessories/: Isolamento de chapéus/adereços, eliminação de face/corpo (y >= 275)
   - robes/: Isolamento de vestes no torso, eliminação de cabeça/rosto (y < 205)
   - bosses/: Remoção de fundo e exportação direta em WEBP com cores originais
3. Normalização tonal para multiply tinting (#C0C0C0 - #D8D8D8, média ~204)
4. Exportação em 512x512 RGBA PNG (e WEBP para bosses/)
"""

import os
import sys
import argparse
import numpy as np
import cv2
from PIL import Image

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(BASE_DIR, "raw_portraits")
OUT_DIR = os.path.join(BASE_DIR, "public", "assets", "portraits")
MANNEQUIN_PATH = os.path.join(OUT_DIR, "base", "mannequin_ref.jpg")
MANNEQUIN_PNG_PATH = os.path.join(OUT_DIR, "base", "mannequin_ref.png")
RAW_MANNEQUIN_PATH = os.path.join(RAW_DIR, "base", "body_humano.jpg")


def load_mannequin_reference(target_size=(512, 512)):
    """Carrega a imagem de referência canônica do manequim redimensionada para 512x512."""
    for path in [RAW_MANNEQUIN_PATH, MANNEQUIN_PATH, MANNEQUIN_PNG_PATH]:
        if os.path.exists(path):
            img = Image.open(path).convert("RGB")
            if img.size != target_size:
                img = img.resize(target_size, Image.Resampling.LANCZOS)
            return np.array(img)
    print("[AVISO] Referência do manequim não encontrada!")
    return None


def get_white_background_mask(rgb, white_thresh=235, sat_thresh=20):
    """
    Identifica o fundo branco externo via flood-fill a partir das bordas e cantos.
    Retorna máscara booleana (True onde é fundo externo).
    """
    h, w = rgb.shape[:2]
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    sat = max_c.astype(float) - min_c.astype(float)
    
    is_white = (min_c >= white_thresh) & (sat <= sat_thresh)
    
    # Prepara máscara para cv2.floodFill (precisa de 2px a mais em cada dimensão)
    cv_mask = np.where(is_white, 0, 1).astype(np.uint8)
    padded_mask = np.pad(cv_mask, 1, mode="constant", constant_values=1)
    flood_img = np.zeros((h, w), dtype=np.uint8)
    
    # Pontos de início periféricos
    seed_points = [
        (0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1),
        (w // 2, 0), (0, h // 2), (w - 1, h // 2), (w // 2, h - 1),
        (w // 4, 0), (3 * w // 4, 0), (0, h // 4), (0, 3 * h // 4),
        (w - 1, h // 4), (w - 1, 3 * h // 4)
    ]
    
    for sx, sy in seed_points:
        if is_white[sy, sx] and padded_mask[sy + 1, sx + 1] == 0:
            cv2.floodFill(
                flood_img,
                padded_mask,
                (sx, sy),
                255,
                flags=4 | (255 << 8) | cv2.FLOODFILL_MASK_ONLY
            )
            
    return padded_mask[1:-1, 1:-1] == 255


def decontaminate_and_smooth(img_rgb, solid_mask, blur_radius=3):
    """
    Aplica suavização anti-aliasing na borda da máscara sólida e decontamina
    o halo branco nas bordas semitransparentes.
    """
    h, w = img_rgb.shape[:2]
    alpha = np.where(solid_mask, 255.0, 0.0)
    
    # Gaussian blur leve na transição
    alpha_blurred = cv2.GaussianBlur(alpha, (blur_radius, blur_radius), 0)
    alpha_final = np.clip(alpha_blurred, 0, 255).astype(np.uint8)
    
    out_rgba = np.dstack([img_rgb.copy(), alpha_final])
    
    # Decontaminação de halo branco em bordas intermediárias
    fringe = (alpha_final > 0) & (alpha_final < 250)
    if np.any(fringe):
        af = alpha_final[fringe].astype(float) / 255.0
        for c in range(3):
            orig = out_rgba[fringe, c].astype(float)
            decontam = (orig - 255.0 * (1.0 - af)) / np.maximum(af, 0.05)
            out_rgba[fringe, c] = np.clip(decontam, 0, 255).astype(np.uint8)
            
    return out_rgba


def fill_internal_holes(binary_mask):
    """
    Preenche 100% de quaisquer buracos internos enclausurados dentro da silhueta,
    impedindo o efeito de 'queijo suíço'.
    """
    # Adiciona borda de 1px vazia para o floodFill navegar pelo exterior
    padded = np.pad(binary_mask.astype(np.uint8) * 255, 1, mode="constant", constant_values=0)
    cv2.floodFill(padded, None, (0, 0), 255)
    # Tudo que não foi alcançado pelo floodFill externo é parte interna ou silhueta
    filled = (padded[1:-1, 1:-1] != 255)
    return filled


def normalize_grayscale_for_multiply(img_rgba, target_mid=204):
    """
    Normaliza os tons médios da imagem para a faixa ideal de multiply (#CDCDCD ~ 204).
    Garante que os pretos continuem pretos e as mechas fiquem neutras (R=G=B).
    """
    out = img_rgba.copy()
    alpha = out[:, :, 3]
    visible = alpha > 100
    
    if not np.any(visible):
        return out
        
    rgb = out[:, :, :3]
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    
    # Tons médios: ignora lineart muito escuro (< 60) e brilhos estourados (> 245)
    mid_mask = visible & (gray >= 60) & (gray <= 245)
    
    if np.sum(mid_mask) > 100:
        current_mean = np.mean(gray[mid_mask])
        if abs(current_mean - target_mid) > 8:
            gamma = np.log(current_mean / 255.0) / np.log(target_mid / 255.0)
            gamma = np.clip(gamma, 0.55, 1.75)
            lut = np.array([((i / 255.0) ** (1.0 / gamma)) * 255.0 for i in range(256)]).astype(np.uint8)
            gray_adj = cv2.LUT(gray, lut)
            for c in range(3):
                out[:, :, c] = np.where(visible, gray_adj, out[:, :, c])
        else:
            for c in range(3):
                out[:, :, c] = np.where(visible, gray, out[:, :, c])
    else:
        for c in range(3):
            out[:, :, c] = np.where(visible, gray, out[:, :, c])
            
    return out


def process_base_image(img_rgb):
    """Processa retrato base do jogador: preserva o busto completo e limpa o fundo."""
    bg_mask = get_white_background_mask(img_rgb)
    solid_mask = ~bg_mask
    out_rgba = decontaminate_and_smooth(img_rgb, solid_mask)
    # Pele com tom médio ligeiramente claro (~210) para aceitar cores de pele quentes/escuras
    out_rgba = normalize_grayscale_for_multiply(out_rgba, target_mid=212)
    return out_rgba


def process_hair_image(img_rgb, mannequin_rgb):
    """
    Processa cabelo:
    1. Remove fundo branco
    2. Coroa (y < 155): 100% cabelo
    3. Mechas/Franja (155 <= y < 305): mechas desenhadas sobre a face
    4. Corpo/Torso (y >= 305): 100% transparente (eliminação total do manequim)
    5. Fechamento de buracos internos (zero buracos transparentes no cabelo)
    """
    bg_hair = get_white_background_mask(img_rgb)
    
    diff_rgb = np.max(np.abs(img_rgb.astype(int) - mannequin_rgb.astype(int)), axis=2)
    diff_gray = np.abs(
        cv2.cvtColor(img_rgb, cv2.COLOR_RGB2GRAY).astype(int) -
        cv2.cvtColor(mannequin_rgb, cv2.COLOR_RGB2GRAY).astype(int)
    )
    
    # 1. Região da Coroa / Topo da cabeça: tudo que não for fundo branco é cabelo
    crown_mask = np.zeros((512, 512), dtype=bool)
    crown_mask[:155, :] = (~bg_hair)[:155, :]
    
    # 2. Região da Franja e Mechas Faciais (155 <= y < 305)
    bangs_raw = ((diff_gray >= 12) | (diff_rgb >= 15)) & (~bg_hair)
    bangs_raw[:155, :] = False
    bangs_raw[305:, :] = False
    
    hair_combined = crown_mask | bangs_raw
    
    # 3. Fechamento morfológico de pequenas lacunas nas mechas
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    hair_closed = cv2.morphologyEx(hair_combined.astype(np.uint8) * 255, cv2.MORPH_CLOSE, kernel) > 0
    
    # 4. Fechamento de TODOS os buracos internos na silhueta
    hair_filled = fill_internal_holes(hair_closed)
    
    # 5. Garante estritamente que nada exista fora do sujeito ou no torso
    final_hair_mask = hair_filled & (~bg_hair)
    final_hair_mask[305:, :] = False
    
    # 6. Suavização e Decontaminação
    out_rgba = decontaminate_and_smooth(img_rgb, final_hair_mask)
    out_rgba = normalize_grayscale_for_multiply(out_rgba, target_mid=200)
    return out_rgba


def process_accessory_image(img_rgb, mannequin_rgb):
    """
    Processa acessórios de cabeça (chapéus, diademas):
    1. Topo/Cone (y < 140): 100% adereço
    2. Aba/Sobreposição (140 <= y < 275): diferença contra o manequim
    3. Abaixo de y=275: 100% transparente (eliminação total do rosto e corpo)
    4. Fechamento de buracos internos
    """
    bg_acc = get_white_background_mask(img_rgb)
    
    diff_rgb = np.max(np.abs(img_rgb.astype(int) - mannequin_rgb.astype(int)), axis=2)
    diff_gray = np.abs(
        cv2.cvtColor(img_rgb, cv2.COLOR_RGB2GRAY).astype(int) -
        cv2.cvtColor(mannequin_rgb, cv2.COLOR_RGB2GRAY).astype(int)
    )
    
    top_mask = np.zeros((512, 512), dtype=bool)
    top_mask[:140, :] = (~bg_acc)[:140, :]
    
    brim_raw = ((diff_gray >= 12) | (diff_rgb >= 15)) & (~bg_acc)
    brim_raw[:140, :] = False
    brim_raw[275:, :] = False
    
    acc_combined = top_mask | brim_raw
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    acc_closed = cv2.morphologyEx(acc_combined.astype(np.uint8) * 255, cv2.MORPH_CLOSE, kernel) > 0
    
    acc_filled = fill_internal_holes(acc_closed)
    
    final_acc_mask = acc_filled & (~bg_acc)
    final_acc_mask[275:, :] = False
    
    out_rgba = decontaminate_and_smooth(img_rgb, final_acc_mask)
    out_rgba = normalize_grayscale_for_multiply(out_rgba, target_mid=204)
    return out_rgba


def process_robe_image(img_rgb, mannequin_rgb):
    """Processa vestes: elimina a cabeça (y < 205) e preserva as roupas sobre o torso."""
    bg_robe = get_white_background_mask(img_rgb)
    diff_rgb = np.max(np.abs(img_rgb.astype(int) - mannequin_rgb.astype(int)), axis=2)
    diff_gray = np.abs(
        cv2.cvtColor(img_rgb, cv2.COLOR_RGB2GRAY).astype(int) -
        cv2.cvtColor(mannequin_rgb, cv2.COLOR_RGB2GRAY).astype(int)
    )
    
    robe_raw = ((diff_gray >= 12) | (diff_rgb >= 15)) & (~bg_robe)
    robe_raw[:205, :] = False  # Elimina cabeça e rosto
    
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    robe_closed = cv2.morphologyEx(robe_raw.astype(np.uint8) * 255, cv2.MORPH_CLOSE, kernel) > 0
    robe_filled = fill_internal_holes(robe_closed)
    
    final_robe_mask = robe_filled & (~bg_robe)
    final_robe_mask[:205, :] = False
    
    out_rgba = decontaminate_and_smooth(img_rgb, final_robe_mask)
    out_rgba = normalize_grayscale_for_multiply(out_rgba, target_mid=200)
    return out_rgba


def process_boss_image(img_rgb):
    """Processa chefes e monstros: remove fundo branco e preserva paleta de cores original."""
    bg_mask = get_white_background_mask(img_rgb)
    out_rgba = decontaminate_and_smooth(img_rgb, ~bg_mask)
    return out_rgba


def process_image(src_path, category, mannequin_rgb, target_size=(512, 512)):
    """Carrega e despacha a imagem para a rotina especializada da sua categoria."""
    pil_img = Image.open(src_path).convert("RGB")
    if pil_img.size != target_size:
        pil_img = pil_img.resize(target_size, Image.Resampling.LANCZOS)
    img_rgb = np.array(pil_img)
    
    if category == "bosses":
        return process_boss_image(img_rgb), "webp"
    elif category == "base":
        return process_base_image(img_rgb), "png"
    elif category == "hair":
        return process_hair_image(img_rgb, mannequin_rgb), "png"
    elif category == "accessories":
        return process_accessory_image(img_rgb, mannequin_rgb), "png"
    elif category == "robes":
        return process_robe_image(img_rgb, mannequin_rgb), "png"
    else:
        # Fallback genérico
        bg = get_white_background_mask(img_rgb)
        return decontaminate_and_smooth(img_rgb, ~bg), "png"


def run_pipeline(selected_files=None):
    """Executa o pipeline em raw_portraits/ ou em arquivos selecionados."""
    print("=" * 65)
    print("  CARD FROM FATE - PIPELINE DE PROCESSAMENTO DE RETRATOS ANIME")
    print("=" * 65)
    
    mannequin_rgb = load_mannequin_reference()
    if mannequin_rgb is not None:
        print("[OK] Referência canônica do manequim carregada (512x512).")
    else:
        print("[AVISO] Operando sem referência do manequim!")
        
    categories = ["base", "hair", "accessories", "robes", "bosses"]
    total_processed = 0
    
    for cat in categories:
        src_cat_dir = os.path.join(RAW_DIR, cat)
        dst_cat_dir = os.path.join(OUT_DIR, cat)
        os.makedirs(dst_cat_dir, exist_ok=True)
        
        if not os.path.exists(src_cat_dir):
            continue
            
        files = [f for f in os.listdir(src_cat_dir) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))]
        
        for fname in sorted(files):
            rel_key = f"{cat}/{fname}"
            base_name, _ = os.path.splitext(fname)
            
            if selected_files:
                matched = any(
                    sel in rel_key or sel in fname or sel == base_name or sel == f"{cat}/{base_name}"
                    for sel in selected_files
                )
                if not matched:
                    continue
                    
            src_path = os.path.join(src_cat_dir, fname)
            
            # Normalização de nomenclatura canônica para hair (adiciona _front se necessário)
            if cat == "hair" and not (base_name.endswith("_front") or base_name.endswith("_back")):
                out_base_name = f"{base_name}_front"
            else:
                out_base_name = base_name
                
            print(f"-> Processando [{cat}]: {fname}...")
            
            try:
                processed_rgba, out_fmt = process_image(src_path, cat, mannequin_rgb)
                
                if out_fmt == "webp":
                    dst_path = os.path.join(dst_cat_dir, f"{out_base_name}.webp")
                    pil_out = Image.fromarray(processed_rgba, mode="RGBA")
                    pil_out.save(dst_path, "WEBP", quality=92, lossless=True)
                else:
                    dst_path = os.path.join(dst_cat_dir, f"{out_base_name}.png")
                    pil_out = Image.fromarray(processed_rgba, mode="RGBA")
                    pil_out.save(dst_path, "PNG", optimize=True)
                    
                    # Também salva uma cópia sem o sufixo _front se for cabelo para compatibilidade retroativa
                    if cat == "hair" and out_base_name.endswith("_front"):
                        short_name = out_base_name[:-6]
                        alt_dst = os.path.join(dst_cat_dir, f"{short_name}.png")
                        pil_out.save(alt_dst, "PNG", optimize=True)
                        
                print(f"   [SALVO] -> {dst_path}")
                total_processed += 1
            except Exception as e:
                print(f"   [ERRO] Falha ao processar {fname}: {e}")
                import traceback
                traceback.print_exc()
                
    print("-" * 65)
    print(f"Pipeline concluído! Total de peças processadas: {total_processed}")
    print("=" * 65)
    return total_processed


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Processa retratos de Card From Fate")
    parser.add_argument("--files", nargs="*", help="Processa apenas arquivos específicos (ex: body_humano spiky_front)")
    args = parser.parse_args()
    
    run_pipeline(args.files)

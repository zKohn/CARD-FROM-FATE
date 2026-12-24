// Utilitário de Auditoria em Dev — Valida clipping, licenças, normalização LUFS e presença de assets.
// Zero `any`; seguro para Node/tsx e navegador.

import { ALL_TRACK_PRESETS } from './catalog';
import type { AudioAuditIssue, AudioAuditReport, TrackPreset } from './types';

export interface AuditOptions {
  presets?: TrackPreset[];
  /** Callback opcional para verificar existência de arquivos de stems externos em disco/build. */
  assetExists?: (assetUrl: string) => boolean;
  /** Emite console.warn para alertas encontrados em modo dev. */
  logWarnings?: boolean;
}

/**
 * Audita o catálogo de presets de áudio verificando:
 * 1. IDs duplicados e presença obrigatória do stem `base`.
 * 2. Risco de clipping (soma de ganhos ativos * gainNormalize > 3.2 ou targetLufs > -10).
 * 3. Auditoria de licença da composição (domínio público) e gravação/master.
 * 4. Existência opcional de arquivos externos de stems quando `assetExists` é fornecido.
 */
export function auditAudioCatalog(options: AuditOptions = {}): AudioAuditReport {
  const presets = options.presets ?? ALL_TRACK_PRESETS;
  const errors: AudioAuditIssue[] = [];
  const warnings: AudioAuditIssue[] = [];
  const seenIds = new Set<string>();

  for (const preset of presets) {
    if (seenIds.has(preset.id)) {
      errors.push({
        severity: 'error',
        code: 'DUPLICATE_ID',
        presetId: preset.id,
        message: `Preset duplicado detectado: "${preset.id}".`
      });
    }
    seenIds.add(preset.id);

    const baseStem = preset.stems.find((s) => s.role === 'base');
    if (!baseStem || !baseStem.enabledByDefault || baseStem.gain <= 0) {
      errors.push({
        severity: 'error',
        code: 'MISSING_BASE_STEM',
        presetId: preset.id,
        message: `Preset "${preset.id}" precisa de stem "base" habilitado com ganho > 0.`
      });
    }

    if (preset.targetLufs > -10 || preset.targetLufs < -28) {
      errors.push({
        severity: 'error',
        code: 'LUFS_OUT_OF_RANGE',
        presetId: preset.id,
        message: `Preset "${preset.id}" possui targetLufs=${preset.targetLufs} fora da faixa segura [-28..-10 LUFS].`
      });
    }

    // Soma RMS/conservadora das camadas ativas com normalização aplicada
    const activeStems = preset.stems.filter((s) => s.enabledByDefault && s.gain > 0);
    const rmsSum =
      Math.sqrt(activeStems.reduce((acc, s) => acc + s.gain * s.gain, 0)) * preset.gainNormalize;
    const peakSingle =
      Math.max(0, ...activeStems.map((s) => s.gain)) * preset.gainNormalize;

    if (peakSingle > 1.35 || rmsSum > 2.2) {
      warnings.push({
        severity: 'warning',
        code: 'CLIPPING_RISK',
        presetId: preset.id,
        message: `Risco de clipping em "${preset.id}" (rms=${rmsSum.toFixed(2)}, pico=${peakSingle.toFixed(2)}).`
      });
    }

    if (!preset.compositionPublicDomain) {
      errors.push({
        severity: 'error',
        code: 'NON_PD_COMPOSITION',
        presetId: preset.id,
        message: `Composição de "${preset.id}" (${preset.composer} — ${preset.work}) não está marcada como domínio público.`
      });
    }

    if (preset.recordingLicenseStatus === 'pending_audit') {
      warnings.push({
        severity: 'warning',
        code: 'UNVERIFIED_LICENSE',
        presetId: preset.id,
        message: `Licença da gravação/master de "${preset.id}" está pendente de auditoria.`
      });
    }

    if (options.assetExists) {
      for (const stem of activeStems) {
        if (stem.url && !options.assetExists(stem.url)) {
          warnings.push({
            severity: 'warning',
            code: 'MISSING_ASSET',
            presetId: preset.id,
            message: `Stem externo ausente (${stem.url}); usando fallback smplr/Motor de Eventos.`
          });
        }
      }
    }
  }

  const report: AudioAuditReport = {
    ok: errors.length === 0,
    checkedPresets: presets.length,
    errors,
    warnings
  };

  if (options.logWarnings && (errors.length > 0 || warnings.length > 0)) {
    for (const issue of [...errors, ...warnings]) {
      const prefix = issue.severity === 'error' ? '[AudioAudit ERROR]' : '[AudioAudit WARN]';
      console.warn(`${prefix} (${issue.code}) ${issue.message}`);
    }
  }

  return report;
}

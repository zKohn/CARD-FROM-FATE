import React, { useEffect, useRef, useState } from 'react';
import { Enemy, FormType } from '../types';

type WorldDimension = NonNullable<Enemy['dimension']> | 'sombrio';

interface BackgroundShaderProps {
  form: FormType;
  dimension?: WorldDimension;
  expeditionTint?: {
    base: [number, number, number];
    c1: [number, number, number];
    speed: number;
  } | null;
}

interface ShaderTheme {
  base: [number, number, number];
  c1: [number, number, number];
  speed: number;
  cssGradient: string;
}

const DIMENSION_PALETTES: Record<WorldDimension, ShaderTheme> = {
  humana: {
    base: [16 / 255, 34 / 255, 24 / 255],
    c1: [28 / 255, 148 / 255, 102 / 255],
    speed: 0.28,
    cssGradient: 'radial-gradient(circle at center, #1c9466 0%, #102218 75%)'
  },
  sombrio: {
    base: [18 / 255, 12 / 255, 34 / 255],
    c1: [98 / 255, 58 / 255, 168 / 255],
    speed: 0.3,
    cssGradient: 'radial-gradient(circle at center, #623aa8 0%, #120c22 75%)'
  },
  vazio: {
    base: [8 / 255, 10 / 255, 24 / 255],
    c1: [68 / 255, 48 / 255, 142 / 255],
    speed: 0.34,
    cssGradient: 'radial-gradient(circle at center, #44308e 0%, #080a18 75%)'
  },
  espiritual: {
    base: [28 / 255, 22 / 255, 12 / 255],
    c1: [204 / 255, 166 / 255, 86 / 255],
    speed: 0.25,
    cssGradient: 'radial-gradient(circle at center, #cca656 0%, #1c160c 75%)'
  }
};

const THEME_PALETTES: Record<FormType, ShaderTheme> = {
  'ELEMENTAL JOKER': {
    base: [10 / 255, 36 / 255, 32 / 255],
    c1: [20 / 255, 184 / 255, 166 / 255],
    speed: 0.45,
    cssGradient: 'radial-gradient(circle at center, #0f766e 0%, #0a2420 75%)'
  },
  'SHADOW JOKER': {
    base: [22 / 255, 10 / 255, 16 / 255],
    c1: [168 / 255, 36 / 255, 76 / 255],
    speed: 0.4,
    cssGradient: 'radial-gradient(circle at center, #7f1d3a 0%, #160a10 75%)'
  },
  'LIGHT JOKER': {
    base: [30 / 255, 22 / 255, 8 / 255],
    c1: [235 / 255, 168 / 255, 42 / 255],
    speed: 0.35,
    cssGradient: 'radial-gradient(circle at center, #926012 0%, #1e1608 75%)'
  },
  'VOID JOKER': {
    base: [10 / 255, 20 / 255, 36 / 255],
    c1: [56 / 255, 130 / 255, 186 / 255],
    speed: 0.42,
    cssGradient: 'radial-gradient(circle at center, #1e4d73 0%, #0a1424 75%)'
  },
  BASIC: DIMENSION_PALETTES.humana
};

const VERTEX_SHADER_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec3 u_base;
  uniform vec3 u_c1;

  void main() {
    vec2 centered = (v_uv - 0.5) * vec2(u_res.x / max(1.0, u_res.y), 1.0);
    float dist = length(centered) * 1.414;
    float angle = atan(centered.y, centered.x);

    float v = sin(dist * 9.0 - u_time * 2.0 + cos(angle * 3.0 + u_time)) *
              cos(angle * 4.0 + dist * 5.0 - u_time * 1.5);
    float factor = clamp((v + 1.0) * 0.5, 0.0, 1.0);

    vec3 col = vec3(
      u_base.r + (u_c1.r - u_base.r) * factor * (0.6 + 0.4 * sin(u_time + dist * 3.0)),
      u_base.g + (u_c1.g - u_base.g) * factor * (0.6 + 0.4 * cos(u_time + dist * 3.0)),
      u_base.b + (u_c1.b - u_base.b) * factor
    );

    // Vinheta tática nas bordas: centro luminoso, perímetro escuro para leitura do HUD
    float vignette = smoothstep(1.38, 0.22, dist);
    col *= mix(0.36, 1.0, vignette);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function isMobileOrIOSDevice(): boolean {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1);
  if (isIOS) return true;
  return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
}

export const BackgroundShader: React.FC<BackgroundShaderProps> = ({
  form,
  dimension = 'humana',
  expeditionTint = null
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState<boolean>(() => isMobileOrIOSDevice());
  const resolvedTheme: ShaderTheme =
    form !== 'BASIC'
      ? THEME_PALETTES[form] || DIMENSION_PALETTES[dimension]
      : expeditionTint
        ? {
            base: expeditionTint.base,
            c1: expeditionTint.c1,
            speed: expeditionTint.speed,
            cssGradient: `radial-gradient(circle at center, rgb(${Math.round(expeditionTint.c1[0] * 255)}, ${Math.round(expeditionTint.c1[1] * 255)}, ${Math.round(expeditionTint.c1[2] * 255)}) 0%, rgb(${Math.round(expeditionTint.base[0] * 255)}, ${Math.round(expeditionTint.base[1] * 255)}, ${Math.round(expeditionTint.base[2] * 255)}) 75%)`
          }
        : DIMENSION_PALETTES[dimension] || THEME_PALETTES.BASIC;
  const themeRef = useRef<ShaderTheme>(resolvedTheme);
  themeRef.current = resolvedTheme;

  useEffect(() => {
    if (webglFailed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    const program = vs && fs ? gl.createProgram() : null;
    if (!program || !vs || !fs) {
      setWebglFailed(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglFailed(true);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTimeLoc = gl.getUniformLocation(program, 'u_time');
    const uResLoc = gl.getUniformLocation(program, 'u_res');
    const uBaseLoc = gl.getUniformLocation(program, 'u_base');
    const uC1Loc = gl.getUniformLocation(program, 'u_c1');

    const resize = () => {
      const w = Math.max(1, Math.ceil(window.innerWidth / 2));
      const h = Math.max(1, Math.ceil(window.innerHeight / 2));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };

    window.addEventListener('resize', resize);
    resize();

    let animationFrameId = 0;
    let lastNow = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        lastNow = now;
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      const dt = Math.min(0.1, (now - lastNow) / 1000);
      lastNow = now;
      const theme = themeRef.current;
      elapsed += dt * theme.speed;

      gl.uniform1f(uTimeLoc, elapsed);
      gl.uniform2f(uResLoc, canvas.width, canvas.height);
      gl.uniform3fv(uBaseLoc, theme.base);
      gl.uniform3fv(uC1Loc, theme.c1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [webglFailed]);

  if (webglFailed) {
    return (
      <div
        className="fixed inset-0 w-full h-full pointer-events-none -z-10 opacity-90 transition-colors duration-700"
        style={{ background: resolvedTheme.cssGradient }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none -z-10 object-cover opacity-85"
    />
  );
};

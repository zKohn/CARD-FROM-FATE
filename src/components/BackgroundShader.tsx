import React, { useEffect, useRef, useState } from 'react';
import { FormType } from '../types';

interface BackgroundShaderProps {
  form: FormType;
}

interface ShaderTheme {
  base: [number, number, number];
  c1: [number, number, number];
  speed: number;
  cssGradient: string;
}

const THEME_PALETTES: Record<FormType, ShaderTheme> = {
  'SHADOW JOKER': {
    base: [15 / 255, 8 / 255, 30 / 255],
    c1: [147 / 255, 51 / 255, 234 / 255],
    speed: 0.42,
    cssGradient: 'radial-gradient(circle at center, #581c87 0%, #0f081e 75%)'
  },
  'LIGHT JOKER': {
    base: [35 / 255, 25 / 255, 5 / 255],
    c1: [245 / 255, 158 / 255, 11 / 255],
    speed: 0.36,
    cssGradient: 'radial-gradient(circle at center, #92400e 0%, #231905 75%)'
  },
  'VOID JOKER': {
    base: [5 / 255, 10 / 255, 35 / 255],
    c1: [99 / 255, 102 / 255, 241 / 255],
    speed: 0.48,
    cssGradient: 'radial-gradient(circle at center, #312e81 0%, #050a23 75%)'
  },
  'CHAOTIC JOKER': {
    base: [35 / 255, 5 / 255, 15 / 255],
    c1: [244 / 255, 63 / 255, 94 / 255],
    speed: 0.72,
    cssGradient: 'radial-gradient(circle at center, #881337 0%, #23050f 75%)'
  },
  BASIC: {
    base: [12 / 255, 38 / 255, 28 / 255],
    c1: [16 / 255, 185 / 255, 129 / 255],
    speed: 0.3,
    cssGradient: 'radial-gradient(circle at center, #065f46 0%, #0c261c 75%)'
  }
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

export const BackgroundShader: React.FC<BackgroundShaderProps> = ({ form }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const themeRef = useRef<ShaderTheme>(THEME_PALETTES[form] || THEME_PALETTES.BASIC);
  themeRef.current = THEME_PALETTES[form] || THEME_PALETTES.BASIC;

  useEffect(() => {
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
  }, []);

  if (webglFailed) {
    const theme = THEME_PALETTES[form] || THEME_PALETTES.BASIC;
    return (
      <div
        className="fixed inset-0 w-full h-full pointer-events-none -z-10 opacity-85 transition-colors duration-700"
        style={{ background: theme.cssGradient }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none -z-10 object-cover opacity-85"
    />
  );
};

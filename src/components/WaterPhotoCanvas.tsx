import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useReducedMotion } from 'framer-motion';

interface WaterPhotoCanvasProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  /** Coordenada Y normalizada (0 = topo, 1 = base) onde começa a lâmina d'água */
  waterHorizonY?: number;
}

const SIM_W = 192;
const SIM_H = 128;
const DAMPING = 0.966;

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  attribute vec2 a_uv;
  varying vec2 v_uv;
  void main() {
    v_uv = a_uv;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

/**
 * Interactive Physical Water Ripple Shader (WebGL):
 * - Em repouso (sem passar o mouse na água): 100% idêntica à foto original, sem movimento.
 * - Ao passar o mouse ou clicar na piscina: a equação de onda 2D gera ondas físicas reais
 *   que se propagam, cruzam e dissipam refratando os próprios azulejos e reflexos da água.
 * - Restrito exclusivamente à água turquesa da piscina (céu, palmeiras, tronco e madeira intocados).
 */
const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D u_tex;
  uniform sampler2D u_heightMap;
  uniform vec2 u_resolution;
  uniform vec2 u_texSize;
  uniform vec2 u_simTexel;
  uniform float u_waterHorizonY;

  varying vec2 v_uv;

  vec2 coverUV(vec2 uv, vec2 res, vec2 texRes) {
    float canvasAspect = res.x / max(res.y, 1.0);
    float texAspect = texRes.x / max(texRes.y, 1.0);
    vec2 scale = vec2(1.0);
    if (canvasAspect > texAspect) {
      scale.y = texAspect / canvasAspect;
    } else {
      scale.x = canvasAspect / texAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  float isPoolWater(vec3 c, vec2 uv) {
    float belowHorizon = smoothstep(u_waterHorizonY - 0.015, u_waterHorizonY + 0.02, uv.y);
    float bMinusR = c.b - c.r;
    float gMinusR = c.g - c.r;
    float chromaWater = smoothstep(0.055, 0.16, bMinusR) * smoothstep(0.02, 0.11, gMinusR);
    float luma = dot(c, vec3(0.299, 0.587, 0.114));
    float brightRefl = smoothstep(0.70, 0.88, luma) * smoothstep(-0.015, 0.04, bMinusR);
    float notDark = smoothstep(0.16, 0.30, luma);
    return clamp(max(chromaWater, brightRefl * 0.85) * belowHorizon * notDark, 0.0, 1.0);
  }

  float sampleHeight(vec2 uv) {
    return (texture2D(u_heightMap, uv).r - 0.5) * 2.0;
  }

  void main() {
    vec2 uv = coverUV(v_uv, u_resolution, u_texSize);
    vec4 baseColor = texture2D(u_tex, uv);

    // Gradiente do campo de altura físico da onda (dH/dx, dH/dy)
    float hL = sampleHeight(v_uv - vec2(u_simTexel.x, 0.0));
    float hR = sampleHeight(v_uv + vec2(u_simTexel.x, 0.0));
    float hU = sampleHeight(v_uv - vec2(0.0, u_simTexel.y));
    float hD = sampleHeight(v_uv + vec2(0.0, u_simTexel.y));
    vec2 grad = vec2(hR - hL, hD - hU);

    // Se não houver onda ativa neste pixel, devolve a foto 100% original
    if (dot(grad, grad) < 0.00001) {
      gl_FragColor = baseColor;
      return;
    }

    // Máscara suave garantindo que apenas a água da piscina sofra refração
    float m0 = isPoolWater(baseColor.rgb, uv);
    float m1 = isPoolWater(texture2D(u_tex, uv + vec2( 0.005,  0.0  )).rgb, uv);
    float m2 = isPoolWater(texture2D(u_tex, uv + vec2(-0.005,  0.0  )).rgb, uv);
    float m3 = isPoolWater(texture2D(u_tex, uv + vec2( 0.0,    0.005)).rgb, uv);
    float m4 = isPoolWater(texture2D(u_tex, uv + vec2( 0.0,   -0.005)).rgb, uv);
    float waterMask = (m0 * 2.0 + m1 + m2 + m3 + m4) / 6.0;

    if (waterMask < 0.01) {
      gl_FragColor = baseColor;
      return;
    }

    // Refração física dos pixels reais da piscina (azulejos + reflexos)
    vec2 offset = clamp(grad * 0.028 * waterMask, vec2(-0.022), vec2(0.022));
    vec2 refractedUV = clamp(uv + offset, vec2(0.001), vec2(0.999));

    vec4 refractedSample = texture2D(u_tex, refractedUV);
    float targetIsWater = isPoolWater(refractedSample.rgb, refractedUV);
    float safeMix = smoothstep(0.06, 0.35, targetIsWater) * waterMask;

    // Micro-dispersão cromática realista da água cristalina
    vec2 chroma = offset * 0.18;
    float rCh = texture2D(u_tex, clamp(refractedUV + chroma, vec2(0.001), vec2(0.999))).r;
    float gCh = refractedSample.g;
    float bCh = texture2D(u_tex, clamp(refractedUV - chroma, vec2(0.001), vec2(0.999))).b;
    vec3 refractedRGB = vec3(rCh, gCh, bCh);

    vec3 finalRGB = mix(baseColor.rgb, refractedRGB, safeMix);

    // Iluminação especular física na inclinação da onda (luz solar real batendo na crista)
    vec3 normal = normalize(vec3(-grad.x * 2.4, -grad.y * 2.4, 1.0));
    vec3 sunDir = normalize(vec3(-0.32, -0.52, 0.79));
    float spec = pow(max(dot(normal, sunDir), 0.0), 28.0);
    float diffuseRipple = clamp(dot(grad, vec2(-0.45, -0.65)), -0.18, 0.24);

    finalRGB += vec3(0.88, 0.97, 1.0) * (spec * 0.32 + diffuseRipple * 0.18) * safeMix;

    gl_FragColor = vec4(finalRGB, baseColor.a);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function WaterPhotoCanvas({
  src,
  alt,
  className = '',
  loading = 'lazy',
  waterHorizonY = 0.635,
}: WaterPhotoCanvasProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  // Buffers da equação de onda 2D + controle de energia (pausa em repouso = 0% CPU/GPU)
  const simRef = useRef({
    bufA: new Float32Array(SIM_W * SIM_H),
    bufB: new Float32Array(SIM_W * SIM_H),
    texData: new Uint8Array(SIM_W * SIM_H),
    active: false,
    lastX: -1,
    lastY: -1,
    wake: () => {},
  });

  const disturbAt = (nx: number, ny: number, radius: number, strength: number) => {
    // Só perturba se o mouse estiver na região da piscina (abaixo da borda)
    if (ny < waterHorizonY - 0.02) return;
    const sim = simRef.current;
    const cx = Math.floor(nx * SIM_W);
    const cy = Math.floor(ny * SIM_H);
    const r2 = radius * radius;

    for (let y = Math.max(1, cy - radius); y < Math.min(SIM_H - 1, cy + radius); y++) {
      for (let x = Math.max(1, cx - radius); x < Math.min(SIM_W - 1, cx + radius); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2) {
          const falloff = Math.cos((Math.sqrt(d2) / radius) * (Math.PI * 0.5));
          const idx = y * SIM_W + x;
          sim.bufA[idx] = (sim.bufA[idx] ?? 0) - strength * falloff;
        }
      }
    }
    sim.active = true;
    sim.wake();
  };

  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'default',
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1, -1, 0, 1,
         1, -1, 1, 1,
        -1,  1, 0, 0,
         1,  1, 1, 0,
      ]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'a_pos');
    const aUv = gl.getAttribLocation(program, 'a_uv');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

    const uTex = gl.getUniformLocation(program, 'u_tex');
    const uHeightMap = gl.getUniformLocation(program, 'u_heightMap');
    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uTexSize = gl.getUniformLocation(program, 'u_texSize');
    const uSimTexel = gl.getUniformLocation(program, 'u_simTexel');
    const uWaterHorizonY = gl.getUniformLocation(program, 'u_waterHorizonY');

    // Textura 0: Foto real da piscina
    const photoTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, photoTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // Textura 1: Heightfield 2D da equação de onda (192x128 LUMINANCE)
    const heightTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, heightTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const sim = simRef.current;
    sim.texData.fill(128);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE,
      SIM_W,
      SIM_H,
      0,
      gl.LUMINANCE,
      gl.UNSIGNED_BYTE,
      sim.texData
    );

    let destroyed = false;
    let rafId = 0;
    let texW = 1;
    let texH = 1;
    let loaded = false;

    const drawScene = () => {
      if (!loaded || destroyed) return;
      gl.useProgram(program);
      gl.uniform1i(uTex, 0);
      gl.uniform1i(uHeightMap, 1);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uTexSize, texW, texH);
      gl.uniform2f(uSimTexel, 1 / SIM_W, 1 / SIM_H);
      gl.uniform1f(uWaterHorizonY, waterHorizonY);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const resize = () => {
      if (!canvas || !container) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      drawScene();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    const stepSimulation = () => {
      const { bufA, bufB, texData } = sim;
      let maxEnergy = 0;

      for (let y = 1; y < SIM_H - 1; y++) {
        const row = y * SIM_W;
        for (let x = 1; x < SIM_W - 1; x++) {
          const i = row + x;
          const next =
            (((bufA[i - 1] ?? 0) +
              (bufA[i + 1] ?? 0) +
              (bufA[i - SIM_W] ?? 0) +
              (bufA[i + SIM_W] ?? 0)) *
              0.5 -
              (bufB[i] ?? 0)) *
            DAMPING;
          bufB[i] = next;
          const absVal = next < 0 ? -next : next;
          if (absVal > maxEnergy) maxEnergy = absVal;

          // Mapeia [-1, 1] -> [0, 255] com centro em 128
          const byteVal = 128 + next * 127;
          texData[i] = byteVal < 0 ? 0 : byteVal > 255 ? 255 : byteVal;
        }
      }

      // Ping-pong swap
      sim.bufA = bufB;
      sim.bufB = bufA;

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, heightTex);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        SIM_W,
        SIM_H,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        texData
      );

      return maxEnergy;
    };

    const tick = () => {
      if (destroyed) {
        rafId = 0;
        return;
      }
      const energy = stepSimulation();
      drawScene();

      // Pausa automaticamente quando as ondas se dissipam (0% uso de CPU/GPU em repouso!)
      if (energy < 0.0025) {
        sim.active = false;
        sim.bufA.fill(0);
        sim.bufB.fill(0);
        sim.texData.fill(128);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, heightTex);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          SIM_W,
          SIM_H,
          gl.LUMINANCE,
          gl.UNSIGNED_BYTE,
          sim.texData
        );
        drawScene();
        rafId = 0;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    sim.wake = () => {
      if (!rafId && !destroyed && loaded) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (destroyed) return;
      texW = img.naturalWidth || 1;
      texH = img.naturalHeight || 1;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, photoTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      loaded = true;
      setWebglReady(true);
      drawScene();
    };
    img.src = src;

    return () => {
      destroyed = true;
      sim.wake = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteTexture(photoTex);
      gl.deleteTexture(heightTex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src, waterHorizonY, prefersReducedMotion]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);

    const sim = simRef.current;
    if (sim.lastX >= 0 && sim.lastY >= 0) {
      const dx = nx - sim.lastX;
      const dy = ny - sim.lastY;
      const dist = Math.hypot(dx, dy);
      const steps = Math.min(6, Math.max(1, Math.ceil(dist * 32)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        disturbAt(sim.lastX + dx * t, sim.lastY + dy * t, 4, 0.34);
      }
    } else {
      disturbAt(nx, ny, 4, 0.38);
    }
    sim.lastX = nx;
    sim.lastY = ny;
  };

  const handleMouseLeave = () => {
    simRef.current.lastX = -1;
    simRef.current.lastY = -1;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-full w-full overflow-hidden"
    >
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={`h-full w-full object-cover ${className} ${
          webglReady && !prefersReducedMotion ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full ${className} ${
            webglReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

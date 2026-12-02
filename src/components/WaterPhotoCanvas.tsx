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
 * Physical Water Refraction Shader (GLSL) — ZERO overlay pintado por cima da foto.
 *
 * Como funciona:
 * 1. Isola exclusivamente os pixels da água turquesa/azul da piscina (abaixo da linha
 *    do horizonte da borda e filtrando cromaticamente madeira, tronco e folhas).
 * 2. Calcula um campo de altura físico (heightfield de ondas em perspectiva real)
 *    e deriva o vetor normal da superfície via gradiente (dH/dx, dH/dy).
 * 3. Refrata os pixels REAIS da foto (azulejos, sombras e reflexos já existentes)
 *    usando a normal da onda, com leve reflexão especular física de Fresnel.
 * 4. Gera perturbação física real ao passar o mouse sobre a água.
 */
const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D u_tex;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_texSize;
  uniform vec2 u_mouse;
  uniform float u_mouseStrength;
  uniform float u_waterHorizonY;

  varying vec2 v_uv;

  // Mapeia UV respeitando object-fit: cover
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

  // Detecta exclusivamente a água turquesa/azul da piscina (exclui madeira, tronco, folhas e céu)
  float isPoolWater(vec3 c, vec2 uv) {
    float belowHorizon = smoothstep(u_waterHorizonY - 0.018, u_waterHorizonY + 0.025, uv.y);

    // Água da piscina tem dominante azul/ciano clara (B > R e G > R)
    float bMinusR = c.b - c.r;
    float gMinusR = c.g - c.r;
    float chromaWater = smoothstep(0.055, 0.16, bMinusR) * smoothstep(0.02, 0.11, gMinusR);

    // Reflexos brancos solares dentro da própria piscina (alta luminância e não-amarelados)
    float luma = dot(c, vec3(0.299, 0.587, 0.114));
    float brightRefl = smoothstep(0.70, 0.88, luma) * smoothstep(-0.015, 0.04, bMinusR);

    // Exclui áreas muito escuras (tronco da palmeira e sombras sólidas fora d'água)
    float notDark = smoothstep(0.16, 0.30, luma);

    return clamp(max(chromaWater, brightRefl * 0.85) * belowHorizon * notDark, 0.0, 1.0);
  }

  // Campo de altura físico de ondas (multi-frequência + perspectiva real)
  float waveHeight(vec2 uv, float t) {
    // Profundidade em perspectiva: 0 = fundo da piscina, 1 = primeiro plano
    float depth = clamp((uv.y - u_waterHorizonY) / max(1.0 - u_waterHorizonY, 0.01), 0.0, 1.0);
    float perspY = pow(depth, 0.72) * 14.0;
    vec2 p = vec2(uv.x * (10.0 + (1.0 - depth) * 7.0), perspY);

    float h = 0.0;
    // Onda principal suave atravessando a piscina
    h += sin(p.x * 1.45 + p.y * 1.85 - t * 1.65) * 0.42;
    // Onda cruzada (interferência natural de piscina)
    h += sin(p.x * -1.15 + p.y * 2.45 - t * 1.25 + 1.3) * 0.32;
    // Micro-ondulações da brisa
    h += sin(p.x * 3.10 + p.y * 4.20 + t * 2.15) * 0.16;
    h += cos(p.x * 4.60 - p.y * 3.40 - t * 2.60) * 0.10;

    // Perturbação física interativa seguindo o ponteiro na água
    if (u_mouseStrength > 0.005) {
      vec2 d = uv - u_mouse;
      d.x *= (u_resolution.x / max(u_resolution.y, 1.0));
      float dist = length(d);
      float ripple = sin(dist * 58.0 - t * 6.0) * exp(-dist * 9.5);
      h += ripple * 0.95 * u_mouseStrength;
    }

    return h;
  }

  void main() {
    vec2 uv = coverUV(v_uv, u_resolution, u_texSize);
    vec4 baseColor = texture2D(u_tex, uv);

    // Máscara suavizada nas bordas para transição invisível entre água e azulejo/madeira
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

    // Gradiente do campo de altura -> normal física real da superfície d'água
    float eps = 0.0022;
    float hC = waveHeight(uv, u_time);
    float hX = waveHeight(uv + vec2(eps, 0.0), u_time);
    float hY = waveHeight(uv + vec2(0.0, eps), u_time);
    vec2 grad = vec2(hX - hC, hY - hC) / eps;

    // Força de refração proporcional à perspectiva (mais sutil no fundo, mais nítida perto)
    float depth = clamp((uv.y - u_waterHorizonY) / max(1.0 - u_waterHorizonY, 0.01), 0.0, 1.0);
    float refractScale = mix(0.00018, 0.00042, depth) * waterMask;

    vec2 offset = clamp(grad * refractScale, vec2(-0.012), vec2(0.012));
    vec2 refractedUV = clamp(uv + offset, vec2(0.001), vec2(0.999));

    // Proteção de borda: nunca puxa pixels de fora da água (tronco/madeira) para dentro da piscina
    vec4 refractedSample = texture2D(u_tex, refractedUV);
    float targetIsWater = isPoolWater(refractedSample.rgb, refractedUV);
    float safeMix = smoothstep(0.08, 0.45, targetIsWater) * waterMask;

    // Leve dispersão cromática física na refração da água cristalina
    vec2 chromaOff = offset * 0.22;
    float rCh = texture2D(u_tex, clamp(refractedUV + chromaOff, vec2(0.001), vec2(0.999))).r;
    float gCh = refractedSample.g;
    float bCh = texture2D(u_tex, clamp(refractedUV - chromaOff, vec2(0.001), vec2(0.999))).b;
    vec3 refractedRGB = vec3(rCh, gCh, bCh);

    vec3 finalRGB = mix(baseColor.rgb, refractedRGB, safeMix);

    // Reflexo especular físico de Fresnel na crista real da onda (zero overlay!)
    vec3 normal = normalize(vec3(-grad.x * 0.045, -grad.y * 0.045, 1.0));
    vec3 sunDir = normalize(vec3(-0.35, -0.55, 0.76));
    float spec = pow(max(dot(normal, sunDir), 0.0), 42.0);
    finalRGB += vec3(0.92, 0.98, 1.0) * spec * 0.22 * safeMix;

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

  const mouseRef = useRef({ x: 0.5, y: 0.8, strength: 0, target: 0 });
  const inViewRef = useRef(false);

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
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uTexSize = gl.getUniformLocation(program, 'u_texSize');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uMouseStrength = gl.getUniformLocation(program, 'u_mouseStrength');
    const uWaterHorizonY = gl.getUniformLocation(program, 'u_waterHorizonY');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let destroyed = false;
    let rafId = 0;
    let texW = 1;
    let texH = 1;
    let loaded = false;

    const resize = () => {
      if (!canvas || !container) return;
      // Limita DPR a 1.5 para manter 60 FPS constantes no Chrome desktop
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    const startTime = performance.now();

    const renderFrame = (now: number) => {
      if (destroyed || !inViewRef.current) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(renderFrame);
      if (!loaded) return;

      const elapsed = (now - startTime) * 0.001;
      const m = mouseRef.current;
      m.strength += (m.target - m.strength) * 0.08;

      gl.useProgram(program);
      gl.uniform1i(uTex, 0);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uTexSize, texW, texH);
      gl.uniform2f(uMouse, m.x, m.y);
      gl.uniform1f(uMouseStrength, m.strength);
      gl.uniform1f(uWaterHorizonY, waterHorizonY);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const startLoop = () => {
      if (!rafId && !destroyed && inViewRef.current) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        inViewRef.current = visible;
        if (visible) startLoop();
      },
      { rootMargin: '100px' }
    );
    io.observe(container);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (destroyed) return;
      texW = img.naturalWidth || 1;
      texH = img.naturalHeight || 1;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      loaded = true;
      setWebglReady(true);
      startLoop();
    };
    img.src = src;

    return () => {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src, waterHorizonY, prefersReducedMotion]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
    mouseRef.current.y = (e.clientY - rect.top) / Math.max(rect.height, 1);
    mouseRef.current.target = 1;
  };

  const handleMouseLeave = () => {
    mouseRef.current.target = 0;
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

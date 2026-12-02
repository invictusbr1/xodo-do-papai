import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useReducedMotion } from 'framer-motion';

interface WaterPhotoCanvasProps {
  src: string;
  alt: string;
  className?: string;
  objectFit?: 'cover' | 'contain';
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  /** Intensidade da ondulação (1.0 = natural e fluido) */
  intensity?: number;
  /** Altura mínima (0 = topo, 1 = base) onde a água começa a ser detectada */
  waterStartY?: number;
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
 * Fragment Shader realista de água de piscina:
 * - Detecta organicamente os pixels de água (tons ciano/azul/turquesa + máscara vertical suave)
 *   para manter céu, palmeiras, paredes e pisos 100% nítidos e estáticos.
 * - Aplica ondulação física multi-direcional (refração UV) nos pixels reais da piscina.
 * - Gera micro-cáusticas procedurais sutis e ripple interativo ao passar o mouse.
 */
const FRAGMENT_SHADER = `
  precision mediump float;

  uniform sampler2D u_tex;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_texSize;
  uniform float u_fitMode; // 0.0 = cover, 1.0 = contain
  uniform vec2 u_mouse;
  uniform float u_mouseActive;
  uniform float u_intensity;
  uniform float u_waterStartY;

  varying vec2 v_uv;

  // Calcula UV respeitando object-cover ou object-contain
  vec2 computeFittedUV(vec2 uv, vec2 res, vec2 texRes, float fitMode) {
    float canvasAspect = res.x / max(res.y, 1.0);
    float texAspect = texRes.x / max(texRes.y, 1.0);
    vec2 scale = vec2(1.0);

    if (fitMode < 0.5) {
      // cover
      if (canvasAspect > texAspect) {
        scale.y = texAspect / canvasAspect;
      } else {
        scale.x = canvasAspect / texAspect;
      }
    } else {
      // contain
      if (canvasAspect > texAspect) {
        scale.x = canvasAspect / texAspect;
      } else {
        scale.y = texAspect / canvasAspect;
      }
    }
    return (uv - 0.5) * scale + 0.5;
  }

  // Máscara orgânica de água (azul/turquesa/ciano da piscina, excluindo céu no topo)
  float detectWaterMask(vec3 col, vec2 uv) {
    // Máscara vertical: evita afetar o céu azul na parte superior
    float verticalMask = smoothstep(u_waterStartY - 0.08, u_waterStartY + 0.16, uv.y);

    // Detecção cromática de água de piscina (azul/ciano/turquesa e reflexos claros sobre a água)
    float blueOverRed = col.b - col.r;
    float greenOverRed = col.g - col.r;
    float aquaScore = smoothstep(0.03, 0.16, blueOverRed) * smoothstep(-0.02, 0.12, greenOverRed);

    // Reflexos solares claros sobre a piscina (alta luminância com leve dominante fria)
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    float brightWater = smoothstep(0.58, 0.85, luma) * smoothstep(-0.02, 0.06, col.b - col.r);

    // Mistura suave garantindo que apenas a água se mova
    return clamp(max(aquaScore, brightWater * 0.75) * verticalMask, 0.0, 1.0);
  }

  // Padrão procedural sutil de cáusticas (interferência de ondas, sem círculos!)
  float causticPattern(vec2 p, float t) {
    vec2 i = p;
    float c = 0.0;
    float inten = 0.05;
    for (int n = 0; n < 3; n++) {
      float fn = float(n) + 1.0;
      float time = t * (0.45 - 0.08 * fn);
      i = p + vec2(
        cos(time - i.x) + sin(time + i.y),
        sin(time - i.y) + cos(time + i.x)
      );
      c += 1.0 / max(length(vec2(p.x / (sin(i.x + time) / inten), p.y / (cos(i.y + time) / inten))), 0.001);
    }
    c /= 3.0;
    c = 1.17 - pow(c, 1.4);
    return clamp(pow(abs(c), 7.5), 0.0, 1.0);
  }

  void main() {
    vec2 uv = computeFittedUV(v_uv, u_resolution, u_texSize, u_fitMode);

    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      discard;
    }

    vec4 baseSample = texture2D(u_tex, uv);
    float waterMask = detectWaterMask(baseSample.rgb, uv);

    // Amostra vizinha para suavizar a transição na borda da piscina
    float wL = detectWaterMask(texture2D(u_tex, uv + vec2(-0.008, 0.0)).rgb, uv);
    float wR = detectWaterMask(texture2D(u_tex, uv + vec2( 0.008, 0.0)).rgb, uv);
    float wT = detectWaterMask(texture2D(u_tex, uv + vec2(0.0, -0.008)).rgb, uv);
    float wB = detectWaterMask(texture2D(u_tex, uv + vec2(0.0,  0.008)).rgb, uv);
    waterMask = (waterMask * 2.0 + wL + wR + wT + wB) / 6.0;

    if (waterMask < 0.01) {
      gl_FragColor = baseSample;
      return;
    }

    float t = u_time * 1.15;

    // 3 ondas harmônicas multi-direcionais (refração real nos pixels da piscina)
    float w1 = sin(uv.x * 34.0 + uv.y * 14.0 + t * 1.7);
    float w2 = cos(uv.x * 22.0 - uv.y * 42.0 - t * 1.35);
    float w3 = sin((uv.x * 52.0 + uv.y * 58.0) + t * 2.2) * 0.45;

    vec2 disp = vec2(
      (w1 * 0.55 + w2 * 0.35 + w3 * 0.25) * 0.0036,
      (w2 * 0.55 - w1 * 0.30 + w3 * 0.25) * 0.0028
    ) * u_intensity;

    // Ripple concêntrico suave seguindo o cursor sobre a piscina
    if (u_mouseActive > 0.01) {
      vec2 toMouse = uv - u_mouse;
      toMouse.x *= (u_resolution.x / max(u_resolution.y, 1.0));
      float dist = length(toMouse);
      float rippleEnv = exp(-dist * 7.5) * u_mouseActive;
      float rippleWave = sin(dist * 52.0 - u_time * 5.5) * rippleEnv * 0.0055;
      disp += normalize(toMouse + vec2(0.0001)) * rippleWave;
    }

    vec2 displacedUV = clamp(uv + disp * waterMask, vec2(0.001), vec2(0.999));

    // Garante que o deslocamento não puxe pixels de fora da água (ex: borda/parede)
    vec4 displacedSample = texture2D(u_tex, displacedUV);
    float displacedIsWater = detectWaterMask(displacedSample.rgb, displacedUV);
    vec3 waterColor = mix(baseSample.rgb, displacedSample.rgb, smoothstep(0.05, 0.35, displacedIsWater));

    // Cáusticas sutis de luz solar na água
    float caustics = causticPattern(uv * 4.5 + disp * 18.0, t * 0.7);
    float crestLight = max(0.0, (w1 + w2) * 0.5) * 0.045;
    waterColor += vec3(0.78, 0.96, 1.0) * (caustics * 0.14 + crestLight) * waterMask * u_intensity;

    gl_FragColor = vec4(waterColor, baseSample.a);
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
  objectFit = 'cover',
  loading = 'lazy',
  fetchPriority,
  intensity = 1.0,
  waterStartY = 0.28,
}: WaterPhotoCanvasProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  const mouseRef = useRef({ x: 0.5, y: 0.7, active: 0, targetActive: 0 });
  const inViewRef = useRef(true);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
      premultipliedAlpha: false,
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

    // Quad full-screen com UVs (flip Y para coordenada de imagem)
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
    const uFitMode = gl.getUniformLocation(program, 'u_fitMode');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uMouseActive = gl.getUniformLocation(program, 'u_mouseActive');
    const uIntensity = gl.getUniformLocation(program, 'u_intensity');
    const uWaterStartY = gl.getUniformLocation(program, 'u_waterStartY');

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
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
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

    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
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
    };
    img.src = src;

    const startTime = performance.now();

    const render = (now: number) => {
      if (destroyed) return;
      rafId = window.requestAnimationFrame(render);
      if (!loaded || !inViewRef.current) return;

      const elapsed = (now - startTime) * 0.001;
      const m = mouseRef.current;
      m.active += (m.targetActive - m.active) * 0.08;

      gl.useProgram(program);
      gl.uniform1i(uTex, 0);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uTexSize, texW, texH);
      gl.uniform1f(uFitMode, objectFit === 'contain' ? 1.0 : 0.0);
      gl.uniform2f(uMouse, m.x, m.y);
      gl.uniform1f(uMouseActive, m.active);
      gl.uniform1f(uIntensity, intensity);
      gl.uniform1f(uWaterStartY, waterStartY);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src, objectFit, intensity, waterStartY, prefersReducedMotion]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
    mouseRef.current.y = (e.clientY - rect.top) / Math.max(rect.height, 1);
    mouseRef.current.targetActive = 1;
  };

  const handleMouseLeave = () => {
    mouseRef.current.targetActive = 0;
  };

  const fitClass = objectFit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-full w-full overflow-hidden"
    >
      {/* Imagem base para LCP imediato, SEO e fallback sem WebGL / reduced-motion */}
      <img
        src={src}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        className={`h-full w-full ${fitClass} ${className} transition-opacity duration-300 ${
          webglReady && !prefersReducedMotion ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Canvas WebGL com ondulação real nos pixels da piscina */}
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full ${className} transition-opacity duration-300 ${
            webglReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

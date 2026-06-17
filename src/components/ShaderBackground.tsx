import { useEffect, useRef } from 'react';

interface ShaderBackgroundProps {
  opacity?: number;
  className?: string;
  speedMultiplier?: number;
}

export default function ShaderBackground({
  opacity = 0.40,
  className = 'absolute inset-0 w-full h-full pointer-events-none',
  speedMultiplier = 0.2
}: ShaderBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
    } catch (e) {
      console.warn("WebGL not supported by this context", e);
    }

    if (!gl) return;

    // Vertex shader source
    const vsSource = `
      attribute vec2 a_position;
      varying vec2 v_texCoord;
      void main() {
        v_texCoord = a_position * 0.5 + 0.5;
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    // Fragment shader source
    const fsSource = `
      precision highp float;
      uniform float u_time;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;
      varying vec2 v_texCoord;

      void main() {
        vec2 uv = v_texCoord;
        float time = u_time * ${speedMultiplier.toFixed(3)};
        
        // Influence of mouse position
        vec2 relativeMouse = u_mouse / u_resolution;
        float mouseDist = distance(uv, relativeMouse);
        float mouseImpact = smoothstep(0.4, 0.0, mouseDist) * 0.08;
        
        // Create a flowing, wavy motion
        float noise = sin(uv.x * 12.0 + time) * 0.12;
        noise += sin(uv.y * 10.0 - time * 1.3) * 0.08;
        noise += mouseImpact * sin(time * 3.0);
        
        // Cosmic space luxury aesthetic: Deep Space Blue/Black to deep cosmic Indigo
        vec3 colorBottom = vec3(0.015, 0.015, 0.024); // Deep space black-blue
        vec3 colorTop = vec3(0.102, 0.102, 0.180);    // Deep cosmic space indigo
        
        float mask = smoothstep(0.2, 0.8, uv.y + noise);
        
        // Dynamic highlight around the mouse - cyan-blue cosmic glow
        float highlight = smoothstep(0.32, 0.0, mouseDist) * 0.09;
        vec3 baseColor = mix(colorBottom, colorTop, mask);
        vec3 glowColor = vec3(0.23, 0.51, 0.96) * highlight;
        vec3 finalColor = baseColor + glowColor;
        
        // Add a subtle "grain" or "shimmer" (noise)
        float grain = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453);
        finalColor += grain * 0.015;

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    function compileShader(source: string, type: number): WebGLShader | null {
      const shader = gl!.createShader(type);
      if (!shader) return null;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
        console.error('Shader compiler error:', gl!.getShaderInfoLog(shader));
        gl!.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vs = compileShader(vsSource, gl.VERTEX_SHADER);
    const fs = compileShader(fsSource, gl.FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Shader linking error:', gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Buffer layout setup
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionAttributeLocation = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

    const uTimeLocation = gl.getUniformLocation(program, 'u_time');
    const uResolutionLocation = gl.getUniformLocation(program, 'u_resolution');
    const uMouseLocation = gl.getUniformLocation(program, 'u_mouse');

    let mouseCoords = { x: 0, y: 0 };
    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas!.getBoundingClientRect();
      if (rect.width && rect.height) {
        mouseCoords.x = event.clientX - rect.left;
        mouseCoords.y = rect.height - (event.clientY - rect.top);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Resize handling
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        const h = Math.floor(entry.contentRect.height);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl!.viewport(0, 0, w, h);
        }
      }
    });
    resizeObserver.observe(canvas.parentElement || canvas);

    let animationFrameId = 0;
    const render = (time: number) => {
      gl!.clearColor(0.08, 0.08, 0.08, 1.0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);

      gl!.uniform1f(uTimeLocation, time * 0.001);
      gl!.uniform2f(uResolutionLocation, canvas.width, canvas.height);
      gl!.uniform2f(uMouseLocation, mouseCoords.x, mouseCoords.y);

      gl!.drawArrays(gl.TRIANGLES, 0, 6);
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      resizeObserver.disconnect();
      gl!.deleteProgram(program);
      gl!.deleteShader(vs);
      gl!.deleteShader(fs);
      gl!.deleteBuffer(positionBuffer);
    };
  }, [speedMultiplier]);

  return (
    <div className={className} style={{ opacity }}>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

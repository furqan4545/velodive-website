import { useEffect, useRef } from 'react'
import { reducedMotion } from '@/lib/motion'

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`

// A winter sky in VeloDive's palette: sky #72B5EC at the top, ice #94C2DE, then dusk #BDB6D3 at the
// horizon, with soft clouds (fbm noise) that drift slowly sideways. Their undersides take the dusk.
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r;float asp=r.x/r.y;
 vec3 top=vec3(.42,.68,.91);vec3 mid=vec3(.58,.76,.87);vec3 low=vec3(.80,.78,.87);
 float y=uv.y;vec3 sky=mix(low,mid,smoothstep(.0,.55,y));sky=mix(sky,top,smoothstep(.5,1.,y));
 vec2 q=vec2(uv.x*asp,uv.y)*1.6;q.x+=t*.012;
 float d=fbm(q+fbm(q*1.7+vec2(t*.006,0.))*.6);
 float band=smoothstep(.05,.55,1.-abs(uv.y-.32)*1.6)*.55+smoothstep(.55,1.,uv.y)*.25+.2;
 float c=smoothstep(.48,.78,d*band+.22);
 float under=smoothstep(.5,.9,fbm(q*1.3+vec2(.0,-.08)));
 vec3 cloud=mix(vec3(1.),vec3(.83,.84,.93),under*.55);
 vec3 col=mix(sky,cloud,c*.92);
 col+=vec3(.06,.05,.02)*smoothstep(.6,0.,distance(uv,vec2(.82,.95)));
 gl_FragColor=vec4(col,1.);
}`

/** The hero's moving winter sky (the page's one live effect). Half resolution, 30 fps, paused when hidden. */
export function SkyCanvas({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: true, alpha: false })
    if (!gl) {
      canvas.style.display = 'none'
      return
    }
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.style.display = 'none'
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uR = gl.getUniformLocation(prog, 'r')
    const uT = gl.getUniformLocation(prog, 't')

    const scale = 0.5
    const resize = () => {
      const w = Math.max(1, Math.min(900, Math.round(canvas.clientWidth * scale)))
      const h = Math.max(1, Math.round((canvas.clientHeight / canvas.clientWidth) * w))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }
    const t0 = performance.now() - 40000
    const draw = (now: number) => {
      resize()
      gl.uniform2f(uR, canvas.width, canvas.height)
      gl.uniform1f(uT, (now - t0) / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    let raf = 0
    let last = 0
    let visible = true
    const rm = reducedMotion()
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || document.hidden) return
      if (now - last < 33) return
      last = now
      draw(now)
    }
    draw(performance.now())
    if (!rm) raf = requestAnimationFrame(loop)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    const ro = new ResizeObserver(() => draw(performance.now()))
    ro.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [])

  return <canvas ref={ref} className={`block h-full w-full ${className}`} aria-hidden />
}

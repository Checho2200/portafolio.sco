// The static WebP and the normal map come from the same interlaced paths.
// Only the studio lighting changes at runtime. No mesh generation on the phone.
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main(){
  gl_Position=vec4(position,0.,1.);
  uv=position*vec2(.5,-.5)+.5;
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D relief;
uniform float time, pointer, daylight;
float strip(float x, float w){float v=x/w;return exp(-v*v);}
void main(){
  vec4 sampleData=texture2D(relief,uv);
  if(sampleData.a<.01)discard;
  vec2 normal=sampleData.rg*2.-1.;
  float r=dot(normal,normal);
  float n=sqrt(max(0.,1.-r));
  vec3 p=vec3(2.*normal*n,1.-2.*r);
  float shift=.17*sin(time*.83)+pointer*.16;
  float v=p.y-.31*p.x+shift*.68+.14*sin(3.1*p.x+p.z*2.+time*.39);
  float h=p.x+.26*p.y+shift;
  float m=17.+132.*clamp(-v+.07,0.,1.)+65.*strip(v-.48,.17)+123.*strip(v+.42,.275)
      +152.*strip(v+.15,.042)+100.*strip(v-.39,.021)+92.*strip(h+.76,.085)
      +170.*strip(h-.82,.055)+105.*strip(n,.28);
  m*=1.-.68*strip(h+.31,.14)-.37*strip(v-.7,.065);
  m+=121.*strip(v+.96,.1)+105.*strip(v-.9,.072);
  float warm=strip(h-.56,.23)*strip(v-.58,.4), ice=strip(v+.53,.4);
  vec3 color=vec3(m*.97+warm*42.,m+ice*3.+warm*17.,m*1.03+ice*13.+10.-warm*10.);
  color=mix(color, color*vec3(1.025,1.0,.947)+vec3(6.,4.,3.), daylight);
  gl_FragColor=vec4(clamp(color/255.,0.,1.)*sampleData.b,sampleData.a);
}`;

function prepare(gl: WebGLRenderingContext, image: HTMLImageElement) {
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  const t = gl.getUniformLocation(program,"time");
  const x = gl.getUniformLocation(program,"pointer");
  const day = gl.getUniformLocation(program,"daylight");
  return {
    draw(time: number, pointer: number, light: boolean) {
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.uniform1f(t,time);
      gl.uniform1f(x,pointer);
      gl.uniform1f(day,light ? 1 : 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export function animateMetal(canvas: HTMLCanvasElement) {
  const target = canvas.closest("button")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false, requested = false, frame = 0;
  let last = 0, elapsed = 0, destination = 0, pointer = 0;
  let material: ReturnType<typeof prepare>;
  const image = new Image();

  function paint(now: number) {
    const dt = Math.min(65,now-last);
    if (dt >= 1000/30-1) {
      last = now;
      elapsed += dt/1000;
      pointer += (destination-pointer) * .14;
      material?.draw(elapsed,pointer,document.documentElement.classList.contains("light"));
      canvas.dataset.ready = "";
    }
    frame = requestAnimationFrame(paint);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (document.hidden || !visible || reduced.matches || target.getAttribute("aria-pressed") === "true") {
      delete canvas.dataset.ready;
      return;
    }
    if (!requested) {
      requested = true;
      image.src = "/images/sco-normal.webp";
    }
    if (material) frame = requestAnimationFrame(paint);
  }
  function init() {
    const gl = canvas.getContext("webgl", { depth:false, antialias:false, premultipliedAlpha:false, powerPreference:"low-power" });
    if (!gl) return;
    material = prepare(gl,image);
    sync();
  }
  function lost(event: Event) {
    event.preventDefault();
    material = undefined;
    sync();
    delete canvas.dataset.ready;
  }
  function move(e: PointerEvent) {
    const box = target.getBoundingClientRect();
    destination = (e.clientX-box.left)/box.width*2-1;
  }
  function leave() { destination = 0; }
  function resize() {
    const width = Math.min(1120, Math.round(canvas.clientWidth*Math.min(2.4,devicePixelRatio)));
    if (!width) return;
    canvas.width = width;
    canvas.height = Math.round(width * 566 / 896);
  }
  const size = new ResizeObserver(resize);
  const status = new MutationObserver(sync);
  const observer = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; sync();});
  image.onload = init;
  observer.observe(canvas);
  status.observe(target,{attributes:true,attributeFilter:["aria-pressed"]});
  size.observe(canvas);
  document.addEventListener("visibilitychange",sync);
  reduced.addEventListener("change",sync);
  canvas.addEventListener("webglcontextlost",lost);
  canvas.addEventListener("webglcontextrestored",init);
  target.addEventListener("pointermove",move);
  target.addEventListener("pointerleave",leave);
  return () => {
    cancelAnimationFrame(frame);
    image.onload = null;
    observer.disconnect();
    size.disconnect();
    status.disconnect();
    document.removeEventListener("visibilitychange",sync);
    reduced.removeEventListener("change",sync);
    canvas.removeEventListener("webglcontextlost",lost);
    canvas.removeEventListener("webglcontextrestored",init);
    target.removeEventListener("pointermove",move);
    target.removeEventListener("pointerleave",leave);
    material?.dispose();
  };
}

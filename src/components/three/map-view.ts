import * as THREE from "three";
import { animate } from "motion";
import { PERU_CITIES, type PeruCityId } from "@/data/cv";

const bounds = { west: -83, east: -67.5, south: -19.4, north: 0.3 };
const columns = 249,
  rows = 315;
const planeWidth = 5.92,
  planeDepth = 7.63;
// Same units in each axis. Equirectangular extent, corrected at the central latitude.
const heightScale = planeDepth / ((bounds.north - bounds.south) * 111195);

export const routes = [
  {
    cities: ["lima", "chimbote"],
    duration: "6 h 50 min – 8 h 15 min",
    source: "https://www.cruzdelsur.com.pe/pasajes/lima-a-chimbote/",
  },
  {
    cities: ["chimbote", "trujillo"],
    duration: "2 – 3 h",
    source: "https://www.busbud.com/es/autobus-chimbote-trujillo/r/6q2h7f-6nxccd",
  },
  {
    cities: ["lima", "trujillo"],
    duration: "9 – 12 h",
    source: "https://www.cruzdelsur.com.pe/pasajes/lima-a-trujillo/",
  },
] as const;

// Points follow the coastal corridor approximately. The display is not a directions tool.
const coastalWaypoints = [
  [-77.0428, -12.0464],
  [-77.104, -11.87],
  [-77.25, -11.63],
  [-77.45, -11.37],
  [-77.6, -11.13],
  [-77.69, -10.77],
  [-77.83, -10.61],
  [-78.07, -10.34],
  [-78.15, -10.06],
  [-78.3, -9.8],
  [-78.31, -9.48],
  [-78.44, -9.27],
  [-78.5936, -9.0745],
  [-78.66, -8.96],
  [-78.7, -8.81],
  [-78.73, -8.61],
  [-78.8, -8.43],
  [-78.94, -8.29],
  [-79.0287, -8.1116],
] as const;

function coordinates(lng: number, lat: number) {
  return [
    (lng - bounds.west) / (bounds.east - bounds.west),
    (bounds.north - lat) / (bounds.north - bounds.south),
  ];
}


export type View = { x: number; z: number; angle: number; tilt: number; zoom: number };
export const home: View = { x: 0, z: 0, angle: 0, tilt: .3, zoom: 1 };
type Point = {x:number; y:number};
const clamp = THREE.MathUtils.clamp;
const cities = PERU_CITIES.map(city => ({ ...city, ...world(city.lng, city.lat) }));
const lines = [coastalWaypoints.slice(0,13),coastalWaypoints.slice(12)]
  .map(points => points.map(([lng,lat]) => world(lng,lat)));

function world(lng: number, lat: number) {
  const [u,v] = coordinates(lng,lat);
  return { x: (u-.5)*planeWidth, z:(v-.5)*planeDepth };
}

type MapOptions = {
  stage: HTMLDivElement;
  relief: string;
  elevations: string;
  view: View;
  expanded: boolean;
  onReady: (ready: boolean) => void;
  onZoom: (zoomed: boolean) => void;
  onReset: () => void;
};

// The texture fallback, terrain, routes and labels all use the same camera.
export function mountMap({stage, relief, elevations, view, expanded, onReady, onZoom, onReset}: MapOptions) {
  const abort = new AbortController();
  const signal = abort.signal;
  const surface = stage.querySelector("canvas")!;
  const flat = stage.querySelector<HTMLElement>("[data-terrain]")!;
  const overlay = stage.querySelector("svg")!;
  const routePaths = Array.from(overlay.querySelectorAll("polyline"));
  const traveler = overlay.querySelector<SVGGElement>("[data-traveler]")!;
  const readout = stage.querySelector<HTMLElement>("[data-zoom]")!;
  const compass = stage.querySelector<HTMLElement>("[data-north]")!;
  const pins = cities.map(city => ({
    ...city,
    label: stage.querySelector<HTMLButtonElement>('[data-city="'+city.id+'"]')!,
    group: overlay.querySelector<SVGGElement>('[data-pin="'+city.id+'"]')!,
    width: 0,
  }));
  const camera = new THREE.OrthographicCamera(-5,5,5,-5,.1,45);
  const scene = new THREE.Scene();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let renderer: THREE.WebGLRenderer | null = null;
  let free = () => {};
  let width = 0, height = 0, unit = 1, previousZoomed = view.zoom > 1.01;
  let animation: {stop:()=>void} | undefined;
  let journey: {stop:()=>void} | undefined;
  let waiting: IntersectionObserver | undefined;
  let locate: ((p:{x:number;z:number})=>Point) | undefined;
  let location: {x:number;z:number} | undefined;

  // The marker uses the terrain camera projection even when a pinch interrupts the flight.
  function placeMarker() {
    if (!location || !locate) return;
    const p=locate(location);
    traveler.setAttribute("transform",`translate(${p.x} ${p.y})`);
  }
  function stopTravel() {
    waiting?.disconnect();
    journey?.stop();
    location=undefined;
    traveler.setAttribute("opacity","0");
  }
  function travel(from:PeruCityId,to:PeruCityId) {
    stopTravel();
    if (reduced.matches) return;
    const order={lima:0,chimbote:1,trujillo:2};
    const a=order[from], b=order[to];
    const path=lines.slice(Math.min(a,b),Math.max(a,b))
      .flatMap((line,index)=>index ? line.slice(1) : line);
    if (!path.length) return;
    if (a>b) path.reverse();
    const distance=[0];
    for (let i=1;i<path.length;i++) {
      distance.push(distance[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z));
    }
    // The map is below the timeline on small screens. Wait until it can be seen.
    waiting=new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting || entry.intersectionRatio<.22) return;
      waiting?.disconnect();
      if(reduced.matches) return;
      journey=animate(0,1,{
        duration:Math.abs(a-b)===2 ? 1.75 : 1.35, ease:"linear",
        onUpdate:t=>{
          const d=t*distance[distance.length-1];
          const i=Math.max(1,distance.findIndex(value=>value>=d));
          const ratio=(d-distance[i-1])/(distance[i]-distance[i-1]);
          const u=path[i-1], v=path[i];
          location={x:u.x+(v.x-u.x)*ratio,z:u.z+(v.z-u.z)*ratio};
          placeMarker();
          traveler.setAttribute("opacity",String(Math.min(1,t*9,(1-t)*10)));
        },
      });
    },{threshold:[0,.22]});
    waiting.observe(stage);
  }
  reduced.addEventListener("change",stopTravel,{signal});

  function draw() {
    if (!width || !height) return;
    const {x,z,angle,tilt,zoom} = view;
    const scale = unit * zoom;
    const c = Math.cos(angle), s = Math.sin(angle), pitch = Math.cos(tilt);
    function screen(p: {x:number;z:number}) {
      const dx = p.x - x, dz = p.z - z;
      return { x:width/2 + (c*dx - s*dz)*scale, y:height/2 + (s*dx + c*dz)*pitch*scale };
    }
    locate=screen;
    placeMarker();
    if (renderer) {
      camera.top = height / (2*scale);
      camera.bottom = -camera.top;
      camera.left = -width / (2*scale);
      camera.right = -camera.left;
      camera.position.set(x+11*s*Math.sin(tilt),11*pitch,z+11*c*Math.sin(tilt));
      camera.up.set(-s*pitch, Math.sin(tilt), -c*pitch);
      camera.lookAt(x,0,z);
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    } else {
      const p = screen({x:-planeWidth/2,z:-planeDepth/2});
      flat.style.transform = `matrix(${c*scale*planeWidth/500},${s*pitch*scale*planeWidth/500},${-s*scale*planeDepth/640},${c*pitch*scale*planeDepth/640},${p.x},${p.y})`;
    }
    compass.style.transform = `rotate(${Math.atan2(s,c*pitch)}rad)`;
    const label = zoom.toFixed(1)+"×";
    if (readout.textContent !== label) readout.textContent = label;
    if (previousZoomed !== (zoom > 1.01)) {
      previousZoomed = zoom > 1.01;
      onZoom(previousZoomed);
    }
    routePaths.forEach((line,index) => {
      const points = lines[index%2].map(point => {
        const pos = screen(point);
        return pos.x.toFixed(1)+","+pos.y.toFixed(1);
      });
      line.setAttribute("points",points.join(" "));
    });
    // Place touch targets separately from geographic points, even when the coast rotates.
    const sorted = pins.map(pin => ({pin, pos:screen(pin)})).sort((a,b)=>a.pos.y-b.pos.y);
    let lastY = -40;
    sorted.forEach(({pin,pos},index) => {
      const {label,group} = pin;
      const outside = pos.x < -4 || pos.x > width+4 || pos.y < -4 || pos.y > height+4;
      group.style.visibility = label.style.visibility = outside ? "hidden" : "visible";
      if (outside) return;
      const offset = index === 0 ? -16 : index === 2 ? 10 : 0;
      const y = clamp(pos.y+offset, Math.max(26,lastY+45),height-26-(2-index)*45);
      lastY = y;
      const distance = width < 310 ? 11 : width < 410 ? 14 : 27;
      const left = pos.x - pin.width - distance;
      const right = pos.x + distance;
      const labelX = clamp(left < 6 ? right : left,6,width-pin.width-6);
      label.style.left = labelX+"px";
      label.style.top = y+"px";
      group.setAttribute("transform",`translate(${pos.x} ${pos.y})`);
      const link = group.querySelector("line")!;
      link.setAttribute("x2",String(labelX - pos.x + (left >= 6 ? pin.width-3 : 3)));
      link.setAttribute("y2",String(y-pos.y));
    });
  }

  function resize() {
    if (!stage.clientWidth || !stage.clientHeight) return;
    width = stage.clientWidth;
    height = stage.clientHeight;
    unit = Math.min(height/8.05, (width-42)/6.15);
    pins.forEach(pin=> { pin.width=pin.label.offsetWidth; });
    renderer?.setSize(width,height,false);
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  pins.forEach(pin=>observer.observe(pin.label));
  resize();

  async function load() {
    const context = surface.getContext("webgl2",{alpha:true,antialias:true});
    if (!context) {onReady(false);return;}
    const response = await fetch(elevations,{signal});
    if (!response.ok) return;
    const data = await response.arrayBuffer();
    if (signal.aborted || data.byteLength!==columns*rows*2) return;
    const texture = await new THREE.TextureLoader().loadAsync(relief);
    if (signal.aborted) {texture.dispose();return;}
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=4;
    const heights = new DataView(data);
    const geometry = new THREE.PlaneGeometry(planeWidth, planeDepth, columns-1,rows-1);
    geometry.rotateX(-Math.PI/2);
    const vertices = geometry.attributes.position;
    for(let i=0;i<vertices.count;i++) vertices.setY(i,heights.getUint16(2*i,true)*heightScale);
    const material=new THREE.MeshBasicMaterial({map:texture,transparent:true});
    scene.add(new THREE.Mesh(geometry,material));
    const webgl = new THREE.WebGLRenderer({canvas:surface,context,antialias:true,alpha:true});
    webgl.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
    renderer = webgl;
    free = () => {
      geometry.dispose(); material.dispose(); texture.dispose(); webgl.dispose();
    };
    surface.addEventListener("webglcontextlost",() => {
      renderer=null;
      onReady(false);
      draw();
    },{signal});
    resize();
    onReady(true);
  }
  void load().catch(()=> {
    if (!signal.aborted) { renderer=null;onReady(false);draw(); }
  });

  function constrain(next: View) {
    next.zoom = clamp(next.zoom,1,6);
    const range = 1-1/next.zoom;
    next.x = clamp(next.x,-2.85*range,2.85*range);
    next.z = clamp(next.z,-3.65*range,3.65*range);
    next.tilt = clamp(next.tilt,0,1);
    return next;
  }
  function fly(next: View, duration=.52) {
    animation?.stop();
    constrain(next);
    const start = {...view};
    if (reduced.matches) {Object.assign(view,next);draw();return;}
    const angle = next.angle-start.angle;
    next.angle = start.angle + Math.atan2(Math.sin(angle),Math.cos(angle));
    animation = animate(0,1,{
      duration, ease:[.23,1,.32,1],
      onUpdate: t=>{
        for (const k of Object.keys(start) as (keyof View)[]) view[k] = start[k]+(next[k]-start[k])*t;
        draw();
      },
    });
  }
  function center(ids: readonly PeruCityId[]) {
    const selected = cities.filter(city=>ids.includes(city.id));
    if (!selected.length) return;
    const a = selected[0], b = selected.at(-1)!;
    const zoom = ids.length===1 ? 2 : Math.min(4.5,(height*.57)/(unit*Math.max(.2,Math.abs(a.z-b.z))),
      (width*.52)/(unit*Math.max(.2,Math.abs(a.x-b.x))));
    fly({x:(a.x+b.x)/2,z:(a.z+b.z)/2,angle:0,tilt:view.tilt,zoom},.72);
  }

  // Keep the ground point under the finger fixed while pinching or panning.
  function anchored(a:Point,b:Point,zoom:number) {
    const next = {...view,zoom:clamp(zoom,1,6)};
    const c=Math.cos(view.angle), s=Math.sin(view.angle);
    const dx=((a.x-width/2)/view.zoom-(b.x-width/2)/next.zoom)/unit;
    const dz=((a.y-height/2)/view.zoom-(b.y-height/2)/next.zoom)/(unit*Math.cos(view.tilt));
    next.x+=c*dx+s*dz;
    next.z+=-s*dx+c*dz;
    return constrain(next);
  }
  function zoomBy(factor:number, at={x:width/2,y:height/2}) {
    fly(anchored(at,at,view.zoom*factor),.28);
  }
  const pointers = new Map<number,Point>();
  let lastTap: {time:number;point:Point} | undefined;
  let lastMove = 0, velocity=0, distance=0;
  function local(event:MouseEvent) {
    const box=stage.getBoundingClientRect();
    return {x:event.clientX-box.left,y:event.clientY-box.top};
  }
  const separation=(a:Point,b:Point)=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  const midpoint=(a:Point,b:Point)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  surface.addEventListener("pointerdown",e=>{
    if (e.button!==0 || pointers.size>=2) return;
    animation?.stop();
    surface.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,local(e));
    distance=pointers.size===2 ? 12 : 0;
    velocity=0;
    lastMove=e.timeStamp;
  },{signal});
  surface.addEventListener("pointermove",e=>{
    const prev=pointers.get(e.pointerId);
    if (!prev) return;
    const current=local(e);
    pointers.set(e.pointerId,current);
    const dx=current.x-prev.x, dy=current.y-prev.y;
    distance+=Math.hypot(dx,dy);
    const other=Array.from(pointers).find(([key])=>key!==e.pointerId)?.[1];
    if (other) {
      const zoom=view.zoom * separation(current,other)/Math.max(1,separation(prev,other));
      Object.assign(view,anchored(midpoint(prev,other),midpoint(current,other),zoom));
    } else if (view.zoom > 1.01 && !e.shiftKey) {
      Object.assign(view,anchored(prev,current,view.zoom));
    } else {
      const da=dx/Math.max(width,260)*3.5;
      velocity=.5*velocity+.5*da/Math.max(10,e.timeStamp-lastMove);
      view.angle+=da;
      if (view.tilt>0) view.tilt=clamp(view.tilt+dy*.005,.08,1);
    }
    lastMove=e.timeStamp;
    draw();
  },{signal});
  function release(e:PointerEvent) {
    const point=pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (!point || pointers.size || e.type!=="pointerup") return;
    if (distance<7) {
      if (lastTap && e.timeStamp-lastTap.time<320 && separation(point,lastTap.point)<32) {
        zoomBy(view.zoom>=5.8 ? 1/6 : 1.9,point);
        lastTap=undefined;
      } else lastTap={time:e.timeStamp,point};
    } else if (e.timeStamp-lastMove<80 && view.zoom<=1.01 && !reduced.matches && Math.abs(velocity)>.00065) {
      const start=view.angle;
      const v=clamp(velocity*1000,-4,4);
      animation=animate(start,start+v*.09,{
        type:"spring", stiffness:140,damping:24,velocity:v,
        onUpdate: angle=>{view.angle=angle;draw();},
      });
    }
  }
  surface.addEventListener("pointerup",release,{signal});
  surface.addEventListener("pointercancel",release,{signal});
  surface.addEventListener("lostpointercapture",release,{signal});
  surface.addEventListener("wheel",e=>{
    if (!expanded && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    animation?.stop();
    const point=local(e);
    Object.assign(view,anchored(point,point,view.zoom*Math.exp(-clamp(e.deltaY,-160,160)*.003)));
    draw();
  },{passive:false,signal});
  const reset=()=>{stopTravel();fly({...home});};
  stage.addEventListener("keydown",e=>{
    if (e.target!==stage) return;
    const dx=Number(e.key==="ArrowRight")-Number(e.key==="ArrowLeft");
    const dy=Number(e.key==="ArrowDown")-Number(e.key==="ArrowUp");
    if (e.key==="Home" || e.key==="0") {reset();onReset();}
    else if (e.key==="+" || e.key==="=") zoomBy(1.4);
    else if (e.key==="-") zoomBy(1/1.4);
    else if (dx || dy) {
      if (view.zoom>1.01) fly(anchored({x:0,y:0},{x:dx*52,y:dy*52},view.zoom),.24);
      else fly({...view,angle:view.angle+dx*.28,tilt:view.tilt === 0 ? 0 : clamp(view.tilt+dy*.18,.08,1)},.24);
    } else return;
    e.preventDefault();
  },{signal});

  return {
    reset,zoomBy,center,travel,
    overhead:(flat:boolean)=>fly({...view,angle:0,tilt:flat ? 0 : .65}),
    dispose:()=>{abort.abort();stopTravel();animation?.stop();observer.disconnect();free();},
  };
}

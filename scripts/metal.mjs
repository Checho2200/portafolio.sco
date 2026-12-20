// Run from the project root with node scripts/metal.mjs. Bake the SCO tubes once.
// XY normals and contact shadows fit into a single texture for the live reflections.
import sharp from "sharp";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/Brand.tsx", "utf8");
const paths = [...source.matchAll(/const [sco] = "(M[\d C.Z]+)"/g)].map(match => match[1]);
if (paths.length !== 3) throw new Error("Expected the three cubic SCO paths");

const { min, max, sin, sqrt, exp, ceil, PI } = Math;
const light = (a,b) => exp(-((a/b)**2));
const sat = n => min(1, max(0, n));
const scale = 2, width = 896*scale, height = 566*scale;
const radius = 35*scale, count = width*height;
const z = new Float32Array(count).fill(-1000);
const nx = new Float32Array(count), ny = new Float32Array(count);
for (const [i, path] of paths.entries()) {
  const depth = z.slice(), xAxis = nx.slice(), yAxis = ny.slice();
  const reach = new Float32Array(count).fill(-1);
  const coords = path.match(/[\d.]+/g).map(Number);
  const points = [];
  for (let j=0; j<coords.length-2; j+=6) {
    const curve = coords.slice(j,j+8);
    for (let k=0; k<=540; k++) {
      const t=k/540, u=1-t;
      const at = p=>curve[p]*u*u*u+3*curve[p+2]*t*u*u+3*curve[p+4]*t*t*u+curve[p+6]*t*t*t;
      const x=at(0), y=at(1);
      const px=(x-260-(y-185)*.176)*1.55*scale+width/2;
      const py=(y-187)*1.55*scale+height/2;
      const depth=i===0 ? -5+12*sin((j/6+t)/(coords.length-2)*12*PI) :
        i===1 ? 49-96*light(y-134,40)*sat((x-236)/70)-152*light(y-167,46)*sat((236-x)/60) : 1;
      points.push([px,py,depth*scale]);
    }
  }
  for (let k=1; k<points.length; k++) {
    const [ax,ay,az]=points[k-1], [bx,by,bz]=points[k];
    const dx=bx-ax, dy=by-ay, len=dx*dx+dy*dy;
    if(len<.0001) continue;
    for(let y=ceil(min(ay,by)-radius); y<=max(ay,by)+radius; y++) {
      for(let x=ceil(min(ax,bx)-radius); x<=max(ax,bx)+radius; x++) {
        const along=sat(((x-ax)*dx+(y-ay)*dy)/len);
        const X=x-ax-dx*along,Y=y-ay-dy*along;
        const dz=radius*radius-X*X-Y*Y;
        if(dz<0)continue;
        const id=y*width+x, surface=az+(bz-az)*along+sqrt(dz);
        if(dz<=reach[id])continue;
        reach[id]=dz;
        depth[id]=surface;xAxis[id]=X/radius;yAxis[id]=Y/radius;
      }
    }
  }
  for(let j=0;j<count;j++) {
    if (depth[j]<=z[j])continue;
    z[j]=depth[j];nx[j]=xAxis[j];ny[j]=yAxis[j];
  }
}
const map = Buffer.alloc(count*4), poster = Buffer.alloc(count*4);
for (let id=0; id<count; id++) {
  if (z[id] < -999) continue;
  let depth=0;
  for(const d of [-32,32,-32*width,32*width,23*width+23,-23*width+23,23*width-23,-23*width-23]){
    depth+=sat(((z[id+scale*d]??-1000)-z[id]-16*scale)/(40*scale));
  }
  const ao=1-min(.66,depth*.15)-.08*(id%width)/width-.025*id/count;
  const x=nx[id], y=ny[id], r=x*x+y*y, n=sqrt(max(0,1-r));
  const X=2*x*n,Y=2*y*n,Z=1-2*r;
  const v=Y-.31*X+.14*sin(3.1*X+Z*2), h=X+.26*Y;
  let m=17+132*sat(-v+.07)+65*light(v-.48,.17)+123*light(v+.42,.275)
        +152*light(v+.15,.042)+100*light(v-.39,.021)+92*light(h+.76,.085)
        +170*light(h-.82,.055)+105*light(n,.28);
  m*=1-.68*light(h+.31,.14)-.37*light(v-.7,.065);
  m+=121*light(v+.96,.1)+105*light(v-.9,.072);
  const warm=light(h-.56,.23)*light(v-.58,.4), ice=light(v+.53,.4);
  const p=4*id;
  map[p]=Math.round((x+1)*127.5);map[p+1]=Math.round((y+1)*127.5);map[p+2]=Math.round(ao*255);
  poster[p]=ao*max(0,min(255,m*.97+warm*42));
  poster[p+1]=ao*max(0,min(255,m+ice*3+warm*17));
  poster[p+2]=ao*max(0,min(255,m*1.03+ice*13+10-warm*10));
  map[p+3]=poster[p+3]=255;
}
const raw={width,height,channels:4};
await sharp(map,{raw}).resize(1120).webp({lossless:true,effort:6}).toFile("public/images/sco-normal.webp");
await sharp(poster,{raw}).resize(1344).webp({quality:94,alphaQuality:100}).toFile("public/images/sco-metal.webp");

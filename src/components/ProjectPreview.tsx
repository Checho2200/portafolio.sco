import { useRef, type ReactNode, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

type Touch = { id:number; x:number; y:number };

export function ProjectPreview({children, change}: {
  children: ReactNode;
  change?: (direction: 1 | -1) => void;
}) {
  const reduce=useReducedMotion();
  const start=useRef<Touch | null>(null);
  const dragged=useRef(false);
  const x=useMotionValue(0);
  const tiltX=useSpring(0,{stiffness:170,damping:23});
  const tiltY=useSpring(0,{stiffness:170,damping:23});
  function release(){
    start.current=null;
    x.set(0);
    tiltX.set(0);
    tiltY.set(0);
  }
  function press(e:PointerEvent<HTMLDivElement>) {
    dragged.current=!e.isPrimary;
    if (!e.isPrimary) { release(); return; }
    if (!change || e.pointerType==="mouse" || e.clientX<30 || e.clientX>innerWidth-30) return;
    start.current={id:e.pointerId,x:e.clientX,y:e.clientY};
    (e.target as Element).setPointerCapture(e.pointerId);
  }
  function move(e:PointerEvent<HTMLDivElement>) {
    if (reduce) return;
    const t=start.current;
    if (t && e.pointerId===t.id) {
      const dx=e.clientX-t.x;
      if (Math.abs(dx)<Math.abs(e.clientY-t.y)) return;
      x.set(Math.max(-44, Math.min(44,dx*.38)));
      tiltY.set(dx*.035);
    } else if(e.pointerType==="mouse" && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
      const b=e.currentTarget.getBoundingClientRect();
      tiltX.set((.5-(e.clientY-b.top)/b.height)*9);
      tiltY.set(((e.clientX-b.left)/b.width-.5)*12);
    }
  }
  function end(e:PointerEvent<HTMLDivElement>) {
    const t=start.current;
    release();
    if(!t || t.id!==e.pointerId) return;
    const dx=e.clientX-t.x;
    dragged.current=Math.hypot(dx,e.clientY-t.y)>10;
    if(Math.abs(dx)>40 && Math.abs(dx)>1.45*Math.abs(e.clientY-t.y)) change?.(dx<0?1:-1);
  }
  return <div className="project-gesture" data-swipe={!!change}
    onClickCapture={e=>{
      if(dragged.current&&e.detail>0&&e.currentTarget.contains(e.target as Node)){
        e.preventDefault();e.stopPropagation();dragged.current=false;
      }
    }}
    onPointerDown={e=>{if (e.currentTarget.contains(e.target as Node)) press(e);}} onPointerMove={move} onPointerUp={end}
    onPointerCancel={release} onLostPointerCapture={release}
    onPointerLeave={e=>{if (e.pointerType==="mouse") release();}}>
    <motion.div className="project-perspective"
      style={{x,rotateX:tiltX,rotateY:tiltY,transformPerspective:960}}>
      {children}
    </motion.div>
  </div>;
}

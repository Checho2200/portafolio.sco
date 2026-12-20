import { useLayoutEffect, useRef } from "react";

// Use actual line boxes so Spanish and English keep their natural wrapping.
export function TitleLines({text,accent=false}:{text:string;accent?:boolean}) {
  const block=useRef<HTMLSpanElement>(null);
  useLayoutEffect(()=>{
    const target=block.current!;
    const words=Array.from(target.children) as HTMLElement[];
    const measure=()=>{
      if(!target.offsetWidth)return;
      const rows=words.map(word=>word.offsetTop);
      const lines=Array.from(new Set(rows));
      words.forEach((word,i)=>word.style.setProperty("--line",String(lines.indexOf(rows[i]))));
    };
    measure();
    const resize=new ResizeObserver(measure);
    resize.observe(target);
    return ()=>resize.disconnect();
  },[text]);
  const words=text.split(" ");
  return <span ref={block} className="title-lines">{words.map((word,i)=>
    <span key={i}>{accent&&i===words.length-1&&i>0?<em>{word}</em>:word}</span>
  ).flatMap((word,i)=>i?[" ",word]:[word])}</span>;
}

export function SectionHeading({
  index, label, children,
}: {
  index: string;
  label: string;
  children: string;
}) {
  return (
    <div className="section-heading">
      <p><span aria-hidden="true">{index}</span>{label}</p>
      <h2><TitleLines text={children} accent/></h2>
    </div>
  );
}

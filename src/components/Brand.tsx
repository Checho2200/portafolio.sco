"use client";

import { useId } from "react";

// Matching endpoints allow the two intersections to weave over and under.
const s = "M199 94C174 38 55 52 55 115C55 180 205 124 205 201C205 268 76 278 39 217";
const c = "M342 130C283 55 153 78 153 185C153 297 285 319 346 245";
const o = "M391 114C338 114 300 156 300 215C300 274 338 316 391 316C444 316 482 274 482 215C482 156 444 114 391 114Z";
const paths = [s,c,o];

export function Brand({ large = false }: { large?: boolean }) {
  const prefix = "sco" + useId().replace(/[^\w-]/g,"");
  const paint = (name: string) => `url(#${prefix}-${name})`;
  const weight = large ? 43 : 48;
  const colors = [
    ["#ffffff","#e5eaf2","#9ca3b0","#45474c","#f8f5ec"],
    ["#fffdf9","#e9e7e3","#b1ac9e","#575650","#e4dfd6"],
    ["#faffff","#e9edf6","#a5acb9","#494e58","#dce2ed"]
  ];
  const stroke = (n: number) => (
    <g key={n} className={`sco-stroke sco-${n}`}>
      <path d={paths[n]} stroke="var(--sco-cut, #090d19)" strokeWidth={weight + (large ? 10 : 16)} />
      {large && <path d={paths[n]} stroke={paint("base"+n)} strokeWidth={weight+1} transform="translate(0 6)" />}
      <path d={paths[n]} stroke={large ? paint("color"+n) : `var(--sco-${n})`} strokeWidth={weight} />
      {large && <>
        <path d={paths[n]} stroke={paint("shine")} strokeWidth={weight-4} />
        <path d={paths[n]} stroke={paint("line")} strokeWidth={weight-13} />
      </>}
    </g>
  );
  return (
    <svg viewBox={large ? "0 0 524 377" : "0 22 524 333"}
      fill="none" className="sco" aria-hidden="true" focusable="false">
      <defs>
        {large && colors.map((group,n) => (
          <g key={n}>
            <linearGradient id={`${prefix}-color${n}`} x1=".08" y1="0" x2=".7" y2="1">
              {group.map((color,i) => <stop key={i} offset={[0,.23,.48,.79,1][i]} stopColor={color} />)}
            </linearGradient>
            <linearGradient id={`${prefix}-base${n}`} x1="0" y1="0" x2=".93" y2=".2">
              <stop stopColor="#292b30"/><stop offset=".21" stopColor={group[2]}/>
              <stop offset=".52" stopColor="#363a41"/><stop offset=".9" stopColor={group[3]}/>
            </linearGradient>
          </g>
        ))}
        <linearGradient id={prefix+"-shine"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fbfdff" stopOpacity=".6"/><stop offset=".33" stopColor="#f7fbff" stopOpacity=".05"/>
          <stop offset=".5" stopColor="#fafbff" stopOpacity=".26"/>
          <stop offset=".51" stopColor="#343638" stopOpacity=".07"/>
          <stop offset=".74" stopColor="#141415" stopOpacity=".24"/>
          <stop offset="1" stopColor="#defcff" stopOpacity=".54"/>
        </linearGradient>
        <linearGradient id={prefix+"-line"} x1="0" y1="0" x2=".2" y2="1">
          <stop stopColor="#ffffff" stopOpacity=".3"/><stop offset=".5" stopColor="#ffffff" stopOpacity="0"/>
          <stop offset="1" stopColor="#343638" stopOpacity=".18"/>
        </linearGradient>
        <clipPath id={prefix+"-upper"}><path d="M262 18H395V191H264Z" /></clipPath>
        <clipPath id={prefix+"-cross"}><path d="M94 116L236 134V209L95 188Z" /></clipPath>
        {large && <>
          <mask id={prefix+"-metal"} maskUnits="userSpaceOnUse" x="0" y="0" width="524" height="377">
            <g transform="translate(32 0) skewX(-10)" stroke="white" strokeWidth={weight-2} strokeLinecap="round">
              {paths.map(d => <path key={d} d={d} />)}
            </g>
          </mask>
          <linearGradient id={prefix+"-reflection"}>
            <stop stopColor="white" stopOpacity="0"/>
            <stop offset=".52" stopColor="white" stopOpacity=".54"/>
            <stop offset="1" stopColor="white" stopOpacity="0"/>
          </linearGradient>
        </>}
      </defs>
      <g transform="translate(32 0) skewX(-10)" strokeLinecap="round" strokeLinejoin="round">
        {paths.map((_,i)=>stroke(i))}
        <g clipPath={paint("upper")}>{stroke(1)}</g>
        <g clipPath={paint("cross")}>{stroke(0)}</g>
      </g>
      {large && <g mask={paint("metal")}>
        <g transform="skewX(-20)">
          <rect className="sco-sheen" x="-160" y="0" width="145" height="377" fill={paint("reflection")}/>
        </g>
      </g>}
    </svg>
  );
}

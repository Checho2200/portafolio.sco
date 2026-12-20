import { useId } from "react";
import type { SymbolName } from "@/data/work";

export function MetalSymbol({ icon }: { icon:SymbolName }) {
  const id=useId().replace(/[^a-z0-9_-]/gi,"");
  const metal="url(#alloy"+id+")", glass="url(#glass"+id+")";
  const face=<rect x="4" y="10" width="62" height="45" rx="6" fill={glass} stroke={metal} strokeWidth="4"/>;
  return <svg className="metal-symbol" viewBox="0 0 70 74" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id={"alloy"+id} x2="1" y2=".32">
        <stop stopColor="#8a919f"/><stop offset=".16" stopColor="#fafbff"/><stop offset=".3" stopColor="#70788c"/>
        <stop offset=".42" stopColor="#333844"/><stop offset=".6" stopColor="#f6f7fb"/><stop offset=".72" stopColor="#aab2c3"/>
        <stop offset=".9" stopColor="#414858"/><stop offset="1" stopColor="#e5eaf2"/>
      </linearGradient>
      <linearGradient id={"glass"+id} x1="0" y1="1" x2=".72" y2="0">
        <stop stopColor="#181c28"/><stop offset=".57" stopColor="#4a5061"/><stop offset="1" stopColor="#c2c8d3"/>
      </linearGradient>
    </defs>
    <g strokeLinecap="round" strokeLinejoin="round">
      {icon==="database" && [32,18,4].map(y=><g key={y} transform={"translate(0 "+y+")"}>
        <path d="M8 14v11a27 11 0 0 0 54 0V14" fill={metal}/>
        <ellipse cx="35" cy="14" rx="27" ry="11" fill={glass} stroke={metal} strokeWidth="1.7"/>
        <circle cx="21" cy="29" r="1.7" fill="#fff7cf"/>
      </g>)}
      {icon==="screen" && <>
        <path d="M30 48v11l-12 6v3h35v-3L41 59V48" fill={metal}/>{face}
        <path d="M14 23h20M14 32h38M14 41h26" stroke="#e6edff" strokeWidth="3"/>
      </>}
      {icon==="file" && <>
        <path d="M14 6h28l16 17v44H14Z" fill={glass} stroke={metal} strokeWidth="3"/>
        <path d="M42 6v17h16" fill={metal} stroke="#eef0fc"/>
        <path d="M23 32h25M23 39h25M23 46h14" stroke="#fff" strokeWidth="2.2"/>
        <path d="M37 57l5 4 9-11" stroke="#f4e4c9" strokeWidth="3"/>
      </>}
      {icon==="chip" && <>
        <path d="M19 4v66m11-66v66M41 4v66M52 4v66M2 21h66M2 32h66M2 43h66M2 54h66" stroke={metal} strokeWidth="4"/>
        <rect x="10" y="11" width="50" height="52" rx="8" fill={glass} stroke={metal} strokeWidth="3"/>
        <rect x="18" y="20" width="34" height="34" rx="5" fill="#282d3a" stroke="#c6cbd7"/>
        <path d="M24 45l7-18 7 18m-11-7h8m10-11v18" stroke="#f7f7fa" strokeWidth="2.5"/>
      </>}
      {icon==="chat" && <>
        <path d="M6 23Q6 12 17 12H53Q64 12 64 23V43Q64 54 53 54H34L17 66V54Q6 54 6 43Z" fill={glass} stroke={metal} strokeWidth="3"/>
        {[21,35,49].map(x=><circle key={x} cx={x} cy="34" r="3" fill="#fff"/>)}
      </>}
      {icon==="lock" && <>
        <path d="M19 36V22a16 16 0 0 1 32 0v14" stroke={metal} strokeWidth="8"/>
        <rect x="9" y="29" width="52" height="38" rx="7" fill={glass} stroke={metal} strokeWidth="4"/>
        <path d="M35 46v10" stroke="white" strokeWidth="5"/><circle cx="35" cy="45" r="5" fill="white"/>
      </>}
      {icon==="chart" && [32,12,23].map((y,i)=><rect key={y} x={6+i*21} y={y} width="16" height={64-y} rx="4" fill={metal} stroke={glass}/>)}
      {icon==="code" && <path d="M19 21 4 37l15 16m32-32 15 16-15 16M42 11 28 63" stroke={metal} strokeWidth="9"/>}
    </g>
  </svg>;
}

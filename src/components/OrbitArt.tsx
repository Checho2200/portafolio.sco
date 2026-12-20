// A light wireframe echo of the three interlocking shapes of the monogram.
const turns = Array.from({ length: 34 }, (_, i) => i);
export function OrbitArt() {
  return (
    <div className="orbit-crop" aria-hidden="true">
      <svg viewBox="-225 -225 450 450" fill="none" className="orbit-art">
        <defs>
          <linearGradient id="orbit-ink" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--strand-d)"/>
            <stop offset=".45" stopColor="var(--violet)"/>
            <stop offset=".78" stopColor="var(--accent)"/>
            <stop offset="1" stopColor="var(--strand-d)"/>
          </linearGradient>
        </defs>
        <g stroke="url(#orbit-ink)" strokeWidth=".9">
          {turns.map(i=> <ellipse key={i} rx={169-i*1.9} ry={61+i*1.7} cx={23-i*1.3}
            transform={`rotate(${i*4.5-62})`}/>)}
        </g>
        <g className="orbit-spark" fill="var(--accent)">
          <circle r="3.7" cx="-176" cy="22"/>
          <circle r="2.2" cx="175" cy="61"/>
          <circle r="2.6" cx="33" cy="-164"/>
        </g>
      </svg>
    </div>
  );
}

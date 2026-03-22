/**
 * BlogThumbnail — Inline SVG visual for blog cards and hero.
 * No image files. No network request. Animates via CSS + SMIL.
 * Pattern is determined by category; micro-variation by slug hash.
 */

const C = {
  bg:    '#f8f9fa',
  light: '#e8eaed',
  mid:   '#dadce0',
  ink:   '#80868b',
  dark:  '#5f6368',
}

/** FNV-32a hash — deterministic, fast, no deps */
function fnv32(s = '') {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0
  return h
}

const CAT_PATTERN = {
  'Digital Marketing':     'network',
  'Solution Architecture': 'grid',
  'Technology':            'circuit',
  'GEO/AEO Optimization':  'radial',
}

// ─── LINES (default) ────────────────────────────────────────────────────────
// Diagonal parallel lines — clean, scalable, works at any size.

function Lines({ n }) {
  const rot = -14 - (n % 4) * 5          // -14 / -19 / -24 / -29 deg
  const gap = 38 + (n % 5) * 3           // 38..50 px spacing
  const cols = Math.ceil(800 / gap) + 2
  const bold = new Set([n % cols, (n + 6) % cols])

  return (
    <>
      <rect width="480" height="320" fill={C.bg} />

      {/* Diagonal ruled lines */}
      <g transform={`rotate(${rot} 240 160)`}>
        {Array.from({ length: cols }, (_, i) => (
          <line key={i}
            x1={-80 + i * gap} y1="-120" x2={-80 + i * gap} y2="440"
            stroke={bold.has(i) ? C.mid : C.light}
            strokeWidth={bold.has(i) ? 1.5 : 1}
          />
        ))}
      </g>

      {/* Partial circle — top-right corner accent */}
      <circle cx="480" cy="0" r={68 + (n % 4) * 18}
        fill="none" stroke={C.mid} strokeWidth="1.5" />

      {/* Small open square — lower-left region */}
      <rect
        x={16 + (n % 5) * 10} y={198 + (n % 4) * 8}
        width="30" height="30"
        fill="none" stroke={C.ink} strokeWidth="1.5"
      />

      {/* Single accent dot */}
      <circle cx={56 + (n % 5) * 20} cy={52 + (n % 3) * 16} r="4" fill={C.mid} />
    </>
  )
}

// ─── NETWORK (Digital Marketing) ────────────────────────────────────────────
// Scattered nodes connected by edges. Central node pulses.

const BASE_NODES = [
  [80,55],[195,44],[315,68],[415,48],[452,132],
  [392,216],[314,254],[188,246],[70,196],[138,140],
  [242,154],[334,152],[208,98],[352,106],[102,272],
]

function Network({ n }) {
  const nodes = BASE_NODES.map(([x, y], i) => [
    x + ((n * (i + 1)) % 13) - 6,
    y + ((n * (i + 2)) % 9)  - 4,
  ])

  const edges = []
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i][0] - nodes[j][0]
      const dy = nodes[i][1] - nodes[j][1]
      if (dx * dx + dy * dy < 150 * 150) edges.push([i, j])
    }
  }

  const hub = 10
  const [hx, hy] = nodes[hub]

  return (
    <>
      <rect width="480" height="320" fill={C.bg} />

      {/* Edges */}
      {edges.map(([a, b], i) => (
        <line key={i}
          x1={nodes[a][0]} y1={nodes[a][1]}
          x2={nodes[b][0]} y2={nodes[b][1]}
          stroke={C.light} strokeWidth="1"
        />
      ))}

      {/* Nodes */}
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y}
          r={i === hub ? 5 : i % 4 === 1 ? 3.5 : 2.5}
          fill={i === hub ? C.ink : i % 3 === 0 ? C.mid : C.light}
          stroke={C.bg} strokeWidth={i === hub ? 2 : 1.5}
        />
      ))}

      {/* SMIL pulse ring on hub node */}
      <circle cx={hx} cy={hy} r="5" fill="none" stroke={C.ink} strokeWidth="1">
        <animate attributeName="r"       from="5"   to="28"  dur="2.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" from="0.7" to="0"   dur="2.8s" repeatCount="indefinite" />
      </circle>
    </>
  )
}

// ─── GRID (Solution Architecture) ───────────────────────────────────────────
// Orthogonal grid with bold accent lines and corner L-brackets.
// One cell blinks slowly.

function Grid({ n }) {
  const S  = 48
  const xs = Array.from({ length: 11 }, (_, i) => i * S)
  const ys = Array.from({ length: 8  }, (_, i) => i * S)

  const boldX = S * (2 + n % 6)
  const boldY = S * (1 + n % 5)
  const cellX = S * (1 + n % 8)
  const cellY = S * (1 + n % 5)

  return (
    <>
      <rect width="480" height="320" fill={C.bg} />

      {/* Animated highlight cell — rendered behind grid lines */}
      <rect x={cellX} y={cellY} width={S} height={S} fill={C.light}>
        <animate attributeName="opacity" values="0;0.9;0" dur="3.5s" repeatCount="indefinite" />
      </rect>

      {/* Vertical grid lines */}
      {xs.map(x => (
        <line key={x} x1={x} y1="0" x2={x} y2="320"
          stroke={x === boldX ? C.mid : C.light}
          strokeWidth={x === boldX ? 1.5 : 1}
        />
      ))}

      {/* Horizontal grid lines */}
      {ys.map(y => (
        <line key={y} x1="0" y1={y} x2="480" y2={y}
          stroke={y === boldY ? C.mid : C.light}
          strokeWidth={y === boldY ? 1.5 : 1}
        />
      ))}

      {/* Corner L-brackets */}
      {[[20,20,1,1],[460,20,-1,1],[20,300,1,-1],[460,300,-1,-1]].map(([x,y,sx,sy],i) => (
        <g key={i} stroke={C.ink} strokeWidth="1.5" fill="none">
          <line x1={x}      y1={y}      x2={x+sx*16} y2={y}      />
          <line x1={x}      y1={y}      x2={x}       y2={y+sy*16}/>
        </g>
      ))}
    </>
  )
}

// ─── CIRCUIT (Technology) ────────────────────────────────────────────────────
// L-shaped conductor paths. One path animates a draw effect via stroke-dashoffset.

const CIRCUIT_PATHS = [
  'M 40 80  L 180 80  L 180 200 L 320 200 L 320 120 L 440 120',
  'M 440 60  L 360 60  L 360 240 L 200 240',
  'M 40 260 L 120 260 L 120 140 L 280 140 L 280 40  L 420 40',
  'M 240 280 L 240 200 L 400 200 L 400 280',
  'M 40 160 L 160 160 L 160 280',
]

// Junction points — all vertices across all paths
const CIRCUIT_JUNCTIONS = [
  [40,80],[180,80],[180,200],[320,200],[320,120],[440,120],
  [440,60],[360,60],[360,240],[200,240],
  [40,260],[120,260],[120,140],[280,140],[280,40],[420,40],
  [240,280],[240,200],[400,200],[400,280],
  [40,160],[160,160],[160,280],
]

function Circuit({ n }) {
  const animIdx = n % CIRCUIT_PATHS.length

  return (
    <>
      {/* CSS keyframe injected once into the SVG */}
      <style>{`
        @keyframes thumb-circuit {
          0%   { stroke-dashoffset: 620; }
          55%  { stroke-dashoffset: 0;   }
          100% { stroke-dashoffset: 0;   }
        }
      `}</style>

      <rect width="480" height="320" fill={C.bg} />

      {/* Background paths */}
      {CIRCUIT_PATHS.map((d, i) => (
        <path key={i} d={d} fill="none"
          stroke={i === animIdx ? C.mid : C.light}
          strokeWidth={i === animIdx ? 1.5 : 1}
          strokeLinecap="round" strokeLinejoin="round"
        />
      ))}

      {/* Animated draw path — same path, inked on top */}
      <path
        d={CIRCUIT_PATHS[animIdx]}
        fill="none"
        stroke={C.ink}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="620"
        style={{ animation: 'thumb-circuit 4s ease-in-out infinite alternate' }}
      />

      {/* Junction dots */}
      {CIRCUIT_JUNCTIONS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3"
          fill={C.bg} stroke={C.mid} strokeWidth="1.5"
        />
      ))}
    </>
  )
}

// ─── RADIAL (GEO/AEO Optimization) ──────────────────────────────────────────
// Concentric rings with crosshair. A sector arc rotates like a radar sweep.

function Radial({ n }) {
  const cx = 240, cy = 160
  const radii   = [36, 70, 106, 144, 182]
  const outerR  = radii[4]
  const dur     = `${6 + (n % 4)}s`

  // Quarter-sector path (0° to 90° in SVG coords = rightward from top)
  const sector = `M ${cx} ${cy} L ${cx} ${cy - outerR} A ${outerR} ${outerR} 0 0 1 ${cx + outerR} ${cy} Z`

  return (
    <>
      <rect width="480" height="320" fill={C.bg} />

      {/* Concentric rings */}
      {radii.map(r => (
        <circle key={r} cx={cx} cy={cy} r={r}
          fill="none" stroke={C.light} strokeWidth="1"
        />
      ))}

      {/* Crosshair */}
      <line x1={cx} y1="0"   x2={cx}   y2="320" stroke={C.light} strokeWidth="1" />
      <line x1="0"  y1={cy}  x2="480"  y2={cy}  stroke={C.light} strokeWidth="1" />

      {/* Tick marks on outer ring */}
      {Array.from({ length: 12 }, (_, i) => {
        const a  = (i / 12) * Math.PI * 2
        const ri = outerR - 6
        const ro = outerR + 3
        return (
          <line key={i}
            x1={cx + ri * Math.cos(a)} y1={cy + ri * Math.sin(a)}
            x2={cx + ro * Math.cos(a)} y2={cy + ro * Math.sin(a)}
            stroke={C.mid} strokeWidth="1"
          />
        )
      })}

      {/* Center target */}
      <circle cx={cx} cy={cy} r="9"   fill="none" stroke={C.mid} strokeWidth="1" />
      <circle cx={cx} cy={cy} r="3.5" fill={C.ink} />

      {/* SMIL rotating sweep */}
      <path d={sector} fill={C.mid} opacity="0.18">
        <animateTransform attributeName="transform" type="rotate"
          from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`}
          dur={dur} repeatCount="indefinite" />
      </path>
      <line x1={cx} y1={cy} x2={cx} y2={cy - outerR}
        stroke={C.ink} strokeWidth="1.5" opacity="0.5">
        <animateTransform attributeName="transform" type="rotate"
          from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`}
          dur={dur} repeatCount="indefinite" />
      </line>
    </>
  )
}

// ─── Main export ─────────────────────────────────────────────────────────────

export default function BlogThumbnail({ category = '', slug = '', className = '', style = {} }) {
  const n       = fnv32(slug + category)
  const pattern = CAT_PATTERN[category] || 'lines'

  return (
    <svg
      viewBox="0 0 480 320"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', ...style }}
    >
      {pattern === 'network' && <Network n={n} />}
      {pattern === 'grid'    && <Grid    n={n} />}
      {pattern === 'circuit' && <Circuit n={n} />}
      {pattern === 'radial'  && <Radial  n={n} />}
      {pattern === 'lines'   && <Lines   n={n} />}
    </svg>
  )
}

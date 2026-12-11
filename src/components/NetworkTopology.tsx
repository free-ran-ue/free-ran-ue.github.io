import { useI18n } from '@/i18n'
/**
 * Animated hero illustration: UEs attach over the air to a master and a secondary
 * gNB (NR-DC), gNBs talk over Xn and reach the 5G core over N2 / N3.
 * Pure SVG + SMIL / CSS animation, no runtime JS.
 */

const UES = [
  { id: 'ue1', x: 70, y: 96, label: 'UE-01' },
  { id: 'ue2', x: 70, y: 212, label: 'UE-02' },
  { id: 'ue3', x: 70, y: 328, label: 'UE-03' },
]
const GNB = [
  { id: 'm', x: 262, y: 128, label: 'gNB', role: 'MASTER' },
  { id: 's', x: 262, y: 300, label: 'gNB', role: 'SECONDARY' },
]
const CORE = { x: 410, y: 112, w: 150, h: 208 }

const radio = [
  { d: 'M92 96 C 160 96, 190 128, 240 128', dur: 2.4, begin: 0 },
  { d: 'M92 212 C 160 212, 190 140, 240 132', dur: 2.8, begin: 0.6 },
  { d: 'M92 212 C 160 212, 190 290, 240 296', dur: 2.6, begin: 1.2 },
  { d: 'M92 328 C 160 328, 190 300, 240 300', dur: 2.2, begin: 0.3 },
]
const backhaul = [
  { d: 'M284 124 C 336 124, 362 168, 410 168', dur: 2, begin: 0.2, label: 'N2 · N3', lx: 318, ly: 116 },
  { d: 'M284 304 C 336 304, 362 264, 410 264', dur: 2.3, begin: 0.9, label: 'N3', lx: 324, ly: 322 },
]

export function NetworkTopology() {
  const { t } = useI18n()
  return (
    <svg className="topology" viewBox="0 52 600 332" role="img" aria-label={t.home.topologyLabel}>
      <defs>
        <linearGradient id="tp-core" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--accent-2)" stopOpacity="0.12" />
        </linearGradient>
        <radialGradient id="tp-glow">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
        <filter id="tp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* links */}
      {radio.map((r, i) => (
        <path key={`r${i}`} d={r.d} className="tp-link tp-radio" />
      ))}
      {backhaul.map((b, i) => (
        <g key={`b${i}`}>
          <path d={b.d} className="tp-link tp-wire" />
          <text x={b.lx} y={b.ly} className="tp-tag">
            {b.label}
          </text>
        </g>
      ))}
      <path d="M262 192 L262 272" className="tp-link tp-xn" />
      <rect x="244" y="222" width="36" height="20" rx="6" className="tp-chip" />
      <text x="262" y="236" textAnchor="middle" className="tp-chip-text">
        Xn
      </text>
      <path d="M560 216 L596 216" className="tp-link tp-wire" />

      {/* packets */}
      {[...radio, ...backhaul].map((r, i) => (
        <g key={`p${i}`}>
          <circle r="7" fill="url(#tp-glow)">
            <animateMotion dur={`${r.dur}s`} begin={`${r.begin}s`} repeatCount="indefinite" path={r.d} />
          </circle>
          <circle r="2.6" className="tp-packet">
            <animateMotion dur={`${r.dur}s`} begin={`${r.begin}s`} repeatCount="indefinite" path={r.d} />
          </circle>
        </g>
      ))}

      {/* UEs */}
      {UES.map((u) => (
        <g key={u.id} transform={`translate(${u.x} ${u.y})`} className="tp-ue">
          <rect x="-16" y="-24" width="32" height="48" rx="7" className="tp-node" />
          <rect x="-10" y="-16" width="20" height="28" rx="3" className="tp-screen" />
          <circle cx="0" cy="18" r="1.8" className="tp-dot" />
          <text y="42" textAnchor="middle" className="tp-label">
            {u.label}
          </text>
        </g>
      ))}

      {/* gNBs */}
      {GNB.map((g, i) => (
        <g key={g.id} transform={`translate(${g.x} ${g.y})`}>
          <circle r="22" className="tp-wave" style={{ animationDelay: `${i * 0.8}s` }} />
          <circle r="22" className="tp-wave" style={{ animationDelay: `${i * 0.8 + 1.2}s` }} />
          <circle r="24" className="tp-node tp-gnb" />
          <path d="M0 -12 L-8 12 M0 -12 L8 12 M-5 4 L5 4 M-3 -3 L3 -3" className="tp-tower" />
          <circle cy="-13" r="2.5" className="tp-dot" />
          <text y="44" textAnchor="middle" className="tp-label">
            {g.label}
          </text>
          <text y="57" textAnchor="middle" className="tp-sub">
            {g.role}
          </text>
        </g>
      ))}

      {/* 5G core */}
      <g transform={`translate(${CORE.x} ${CORE.y})`}>
        <rect width={CORE.w} height={CORE.h} rx="16" fill="url(#tp-core)" className="tp-core" />
        <text x="16" y="28" className="tp-core-title">
          5G CORE
        </text>
        <text x={CORE.w - 16} y="28" textAnchor="end" className="tp-sub">
          free5GC
        </text>
        {['AMF', 'SMF', 'UPF'].map((nf, i) => (
          <g key={nf} transform={`translate(16 ${48 + i * 50})`}>
            <rect width={CORE.w - 32} height="38" rx="9" className="tp-nf" />
            <circle cx="16" cy="19" r="4" className="tp-led" style={{ animationDelay: `${i * 0.5}s` }} />
            <text x="32" y="24" className="tp-nf-text">
              {nf}
            </text>
          </g>
        ))}
      </g>
      <text x="594" y="206" textAnchor="end" className="tp-sub">
        DN
      </text>
    </svg>
  )
}

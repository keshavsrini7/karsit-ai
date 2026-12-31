import type { CapabilityKey } from '../content'

// Simple architecture illustrations for the capability cards. They show a
// sample flow, not a real client system.

const shared = {
  className: 'h-full w-full',
  viewBox: '0 0 480 220',
  role: 'img' as const,
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
}

function Box({
  x,
  y,
  w = 88,
  h = 44,
  label,
  sub,
  accent = false,
}: {
  x: number
  y: number
  w?: number
  h?: number
  label: string
  sub?: string
  accent?: boolean
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill={accent ? 'rgb(22 99 199 / 0.12)' : '#ffffff'}
        stroke={accent ? 'rgb(22 99 199 / 0.55)' : 'rgb(13 38 68 / 0.18)'}
      />
      <text x={x + w / 2} y={sub ? y + 19 : y + 26} textAnchor="middle" fontSize="10.5" fontWeight="600" fill={accent ? '#1663c7' : '#0a1a2f'}>
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + 33} textAnchor="middle" fontSize="8.5" fill="#6b7d94">
          {sub}
        </text>
      )}
    </g>
  )
}

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1663c7" strokeWidth="1.4" strokeDasharray="4 4" className="cover-dash" />
      <path d={`M${x2 - 6} ${y2 - 4} L${x2} ${y2} L${x2 - 6} ${y2 + 4}`} stroke="#1663c7" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

function SecurityDiagram() {
  return (
    <svg {...shared} aria-label="Sample flow: scanner findings, normalisation, AI triage, prioritised report">
      <Box x={18} y={88} label="Scanner findings" sub="raw output" />
      <Box x={136} y={88} label="Normalise" sub="group duplicates" />
      <Box x={254} y={88} label="AI triage" sub="severity + context" accent />
      <Box x={372} y={88} label="Report" sub="next steps" w={90} />
      <Arrow x1={106} y1={110} x2={134} y2={110} />
      <Arrow x1={224} y1={110} x2={252} y2={110} />
      <Arrow x1={342} y1={110} x2={370} y2={110} />
    </svg>
  )
}

function OfflineDiagram() {
  return (
    <svg {...shared} aria-label="Sample flow inside a private network: documents, retrieval, local model, answer">
      <rect x="14" y="24" width="452" height="172" rx="16" fill="rgb(13 38 68 / 0.03)" stroke="rgb(13 38 68 / 0.18)" strokeDasharray="5 5" />
      <text x="30" y="46" fontSize="9" fontWeight="600" fill="#6b7d94">
        PRIVATE NETWORK BOUNDARY
      </text>
      <Box x={34} y={94} label="Your documents" sub="local storage" />
      <Box x={152} y={94} label="Retrieval index" sub="embeddings" />
      <Box x={270} y={94} label="Local model" sub="open weights" accent />
      <Box x={388} y={94} label="Answer" sub="with sources" w={68} />
      <Arrow x1={122} y1={116} x2={150} y2={116} />
      <Arrow x1={240} y1={116} x2={268} y2={116} />
      <Arrow x1={358} y1={116} x2={386} y2={116} />
    </svg>
  )
}

function DocumentsDiagram() {
  return (
    <svg {...shared} aria-label="Sample flow: PDFs and scans, OCR and parsing, index, answers with citations">
      <Box x={18} y={88} label="PDFs & scans" sub="forms, reports" />
      <Box x={136} y={88} label="OCR + parsing" sub="text & tables" />
      <Box x={254} y={88} label="Search index" sub="chunks + sources" accent />
      <Box x={372} y={88} label="Answer" sub="cited pages" w={90} />
      <Arrow x1={106} y1={110} x2={134} y2={110} />
      <Arrow x1={224} y1={110} x2={252} y2={110} />
      <Arrow x1={342} y1={110} x2={370} y2={110} />
    </svg>
  )
}

function VisionDiagram() {
  return (
    <svg {...shared} aria-label="Sample flow: camera or image input, preprocessing, vision model, result">
      <Box x={18} y={88} label="Image input" sub="camera or batch" />
      <Box x={136} y={88} label="Preprocess" sub="resize, enhance" />
      <Box x={254} y={88} label="Vision model" sub="classify / detect" accent />
      <Box x={372} y={88} label="Result" sub="label + confidence" w={90} />
      <Arrow x1={106} y1={110} x2={134} y2={110} />
      <Arrow x1={224} y1={110} x2={252} y2={110} />
      <Arrow x1={342} y1={110} x2={370} y2={110} />
    </svg>
  )
}

export function CapabilityDiagram({ kind }: { kind: CapabilityKey }) {
  switch (kind) {
    case 'security':
      return <SecurityDiagram />
    case 'offline':
      return <OfflineDiagram />
    case 'documents':
      return <DocumentsDiagram />
    case 'vision':
      return <VisionDiagram />
  }
}

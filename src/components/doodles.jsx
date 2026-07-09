// Reusable cartoon doodle SVGs for wisenup's playful surfaces (background,
// login, empty states). Each uses `currentColor` so the parent controls color
// via CSS `color`, and stroke doodles share a consistent chunky, rounded look.

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function svgProps(size) {
  return { width: size, height: size, viewBox: '0 0 100 100', 'aria-hidden': true }
}

export function Blob({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <path
        fill="currentColor"
        d="M56 9c17 3 31 13 35 30 4 17-4 33-18 43-14 10-35 13-49 3S6 52 12 34 39 6 56 9Z"
      />
    </svg>
  )
}

export function Sparkle({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <path
        fill="currentColor"
        d="M50 4c4 27 15 38 42 46-27 8-38 19-42 46-4-27-15-38-42-46 27-8 38-19 42-46Z"
      />
    </svg>
  )
}

export function Ring({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <circle cx="50" cy="50" r="40" {...stroke} strokeWidth="10" />
    </svg>
  )
}

export function Squiggle({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <path {...stroke} d="M6 55C18 25 30 25 42 50s24 25 36 0 16-25 16-25" />
    </svg>
  )
}

export function Zigzag({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <path {...stroke} d="M6 68 30 32 54 68 78 32 96 60" />
    </svg>
  )
}

export function Cloud({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <path
        fill="currentColor"
        d="M28 74a22 22 0 0 1 3-43 28 28 0 0 1 53 7 19 19 0 0 1-4 36Z"
      />
    </svg>
  )
}

export function Chevrons({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <path {...stroke} strokeWidth="9" d="M22 46 50 24 78 46" />
      <path {...stroke} strokeWidth="9" d="M22 72 50 50 78 72" />
    </svg>
  )
}

export function Dots({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <g fill="currentColor">
        <circle cx="22" cy="22" r="8" />
        <circle cx="50" cy="22" r="8" />
        <circle cx="78" cy="22" r="8" />
        <circle cx="22" cy="50" r="8" />
        <circle cx="50" cy="50" r="8" />
        <circle cx="78" cy="50" r="8" />
        <circle cx="22" cy="78" r="8" />
        <circle cx="50" cy="78" r="8" />
        <circle cx="78" cy="78" r="8" />
      </g>
    </svg>
  )
}

export function Star({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <path
        fill="currentColor"
        d="M50 6 61 38 95 38 67 58 78 90 50 70 22 90 33 58 5 38 39 38Z"
      />
    </svg>
  )
}

export function Pencil({ size = 100, ...p }) {
  return (
    <svg {...svgProps(size)} {...p}>
      <path {...stroke} d="M70 18 82 30 40 72 24 76 28 60Z" />
      <path {...stroke} d="M62 26 74 38" />
    </svg>
  )
}

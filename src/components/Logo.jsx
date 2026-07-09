// wisenup brand logo.
// Uses the custom app icon (public/app-icon.png). If that file isn't present
// yet, it gracefully falls back to a gradient "ascend" chevron mark so the UI
// never shows a broken image.
import { useState } from 'react'
import './Logo.css'

export default function Logo({ size = 28, withWordmark = true }) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <span className="logo">
      {imgFailed ? (
        <svg
          className="logo-mark logo-mark-fallback"
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wisenup-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#818cf8" />
              <stop offset="1" stopColor="#4f46e5" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" rx="8" fill="url(#wisenup-grad)" />
          <path d="M9 15L16 10L23 15" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 21L16 16L23 21" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
        </svg>
      ) : (
        <img
          className="logo-mark"
          src="/app-icon.png"
          width={size}
          height={size}
          alt="wisenup"
          onError={() => setImgFailed(true)}
        />
      )}
      {withWordmark && (
        <span className="logo-text">
          wisen<span className="logo-text-accent">up</span>
        </span>
      )}
    </span>
  )
}

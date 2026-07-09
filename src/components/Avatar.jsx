// Circular avatar with a graceful fallback to the user's initial.
import './Avatar.css'

export default function Avatar({ src, name = '', size = 36, className = '' }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase()
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) }

  return (
    <span className={`avatar ${className}`} style={style} aria-label={name}>
      {src ? (
        <img src={src} alt={name} referrerPolicy="no-referrer" />
      ) : (
        <span className="avatar-fallback">{initial}</span>
      )}
    </span>
  )
}

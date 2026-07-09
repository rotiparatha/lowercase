// A tag rendered as a clickable pill. Links to the search page filtered by tag,
// unless `onClick` is provided (used as a toggle in the search UI).
import { Link } from 'react-router-dom'

export default function TagPill({ tag, active = false, onClick }) {
  const className = `pill ${active ? 'active' : ''}`

  if (onClick) {
    return (
      <button type="button" className={className} onClick={() => onClick(tag)}>
        {tag}
      </button>
    )
  }

  return (
    <Link className={className} to={`/search?tag=${encodeURIComponent(tag)}`}>
      {tag}
    </Link>
  )
}

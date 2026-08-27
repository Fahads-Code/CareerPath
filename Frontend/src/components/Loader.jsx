import './Loader.css'

export function Spinner({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <span className={`spinner ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 50 50" fill="none" style={{ color }}>
        <circle className="spinner-track" cx="25" cy="25" r="20" strokeWidth="5" />
        <circle className="spinner-head" cx="25" cy="25" r="20" strokeWidth="5" />
      </svg>
    </span>
  )
}

export function PageLoader({ text = 'Loading\u2026' }) {
  return (
    <div className="page-loader">
      <div className="page-loader-inner">
        <Spinner size={36} />
        <span className="page-loader-text">{text}</span>
      </div>
    </div>
  )
}

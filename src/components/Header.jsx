import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useTheme } from '../context/ThemeContext'
import { getProducts } from '../utils/products'
import { fmt } from '../utils/pricing'
import logoSvg from '../assets/logo.svg'
import logoDarkSvg from '../assets/logo-dark.svg'

export default function Header({ onCartOpen }) {
  const { totalQty } = useCart()
  const { theme, toggle } = useTheme()
  const [query, setQuery]       = useState('')
  const [results, setResults]   = useState([])
  const [showDrop, setShowDrop] = useState(false)
  const navigate   = useNavigate()
  const location   = useLocation()
  const searchRef  = useRef(null)

  useEffect(() => {
    if (!query.trim()) { setResults([]); setShowDrop(false); return }
    const q = query.toLowerCase()
    const hits = getProducts()
      .filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.sku.includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      )
      .slice(0, 6)
    setResults(hits)
    setShowDrop(hits.length > 0)
  }, [query])

  useEffect(() => {
    const close = (e) => { if (!searchRef.current?.contains(e.target)) setShowDrop(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`)
    setShowDrop(false)
    setQuery('')
  }

  const navLinks = [
    { to: '/shop?cat=Chain %26 Lifting Fittings', label: 'Lifting' },
    { to: '/shop?cat=Wire Rope',                  label: 'Wire Rope' },
    { to: '/shop?cat=Height Safety',              label: 'Height Safety' },
    { to: '/shop?cat=Load Restraint',             label: 'Load Restraint' },
  ]

  return (
    <>
      {/* Announcement bar */}
      <div style={{
        background: 'linear-gradient(135deg, #0D1A00 0%, #0A1200 100%)',
        borderBottom: '1px solid rgba(94,177,77,0.25)',
        padding: '9px 0',
      }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'center', gap: 40, flexWrap: 'wrap' }}>
          {[
            ['🚚', 'Free Shipping over $250'],
            ['🛡️', 'AS/NZS Certified Products'],
            ['⚡', 'Same-Day Dispatch — Sydney'],
            ['📞', '1300 RKA IND'],
          ].map(([icon, text]) => (
            <span key={text} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>
              <span style={{ color: 'var(--rka-green)' }}>{icon}</span> {text}
            </span>
          ))}
        </div>
      </div>

      {/* Main header — always dark */}
      <header className="site-header">
        <div className="container nav-inner">

          {/* Logo */}
          <Link to="/" className="logo">
            <img src={logoSvg} alt="RKA Industrial Solutions" style={{ height: 34, width: 'auto' }} />
          </Link>

          {/* Nav links — desktop */}
          <nav className="nav-links" style={{ display: 'flex' }}>
            {navLinks.map(n => (
              <Link key={n.to} to={n.to}
                className={`nav-link${location.pathname === '/shop' ? ' active' : ''}`}>
                {n.label}
              </Link>
            ))}
          </nav>

          {/* Search */}
          <div ref={searchRef} className="search-bar" style={{ flex: 1, maxWidth: 460 }}>
            <form onSubmit={handleSearch}>
              <input
                className="search-input"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onFocus={() => results.length && setShowDrop(true)}
                placeholder="Search 2,000+ products…"
              />
              <span className="search-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
              </span>
            </form>

            {showDrop && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 8,
                background: 'var(--bg-card)', border: '1px solid var(--border-mid)',
                borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-modal)',
                overflow: 'hidden', zIndex: 200,
              }}>
                {results.map(p => (
                  <Link key={p.sku} to={`/product/${p.sku}`}
                    onClick={() => { setShowDrop(false); setQuery('') }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                      borderBottom: '1px solid var(--border-subtle)',
                      transition: 'background var(--transition-fast)',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-raised)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{
                      width: 42, height: 42, flexShrink: 0, borderRadius: 8,
                      background: 'var(--bg-raised)', overflow: 'hidden',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {p.image
                        ? <img src={p.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 4 }} />
                        : <span style={{ fontSize: 20 }}>{p.category_icon || '📦'}</span>
                      }
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>SKU: {p.sku}</div>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--rka-green)', flexShrink: 0 }}>{fmt(p.retail_price)}</div>
                  </Link>
                ))}
                <Link to={`/shop?q=${encodeURIComponent(query)}`} onClick={() => setShowDrop(false)}
                  style={{ display: 'block', padding: '10px 14px', fontSize: 13, color: 'var(--rka-green)', fontWeight: 600, textAlign: 'center' }}>
                  See all results for "{query}" →
                </Link>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="nav-actions">
            <button className="theme-toggle" onClick={toggle} title="Toggle theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button className="btn-icon" onClick={onCartOpen} style={{ position: 'relative' }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
              {totalQty > 0 && (
                <span style={{
                  position: 'absolute', top: -6, right: -6,
                  background: 'var(--rka-green)', color: '#fff',
                  fontSize: 10, fontWeight: 800, width: 18, height: 18,
                  borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>{totalQty}</span>
              )}
            </button>
            <a href="tel:1300123456" className="btn btn-primary btn-sm">
              📞 Call Us
            </a>
          </div>

        </div>
      </header>
    </>
  )
}

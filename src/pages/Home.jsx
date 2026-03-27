import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { getProducts, getCategories } from '../utils/products'
import { fmt } from '../utils/pricing'

export default function Home() {
  const [products, setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    const data = getProducts()
    setProducts(data)
    setCategories(getCategories())
  }, [])

  const featured = products.filter(p => p.in_stock).slice(0, 8)
  const wireRope = products.filter(p => p.category === 'Wire Rope').slice(0, 4)

  return (
    <main>
      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section style={{
        background: 'linear-gradient(135deg, #0a0a0a 0%, #111 60%, rgba(178,255,0,0.04) 100%)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '80px 0',
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 20,
            background: 'var(--rka-green-dim)', border: '1px solid rgba(178,255,0,0.3)',
            borderRadius: 99, padding: '6px 16px',
          }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--rka-green)', letterSpacing: '0.1em' }}>
              🇦🇺 TRUSTED BY AUSTRALIAN INDUSTRY
            </span>
          </div>
          <h1 style={{
            fontSize: 'clamp(32px, 6vw, 64px)', fontWeight: 900,
            letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 20,
            color: 'var(--text-primary)',
          }}>
            Australia's Premium<br />
            <span style={{ color: 'var(--rka-green)' }}>Lifting & Rigging</span><br />
            Solutions
          </h1>
          <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 36, maxWidth: 520, margin: '0 auto 36px' }}>
            Over 2,000 certified products. AS/NZS compliant. Free shipping over $250.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/shop" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 32px' }}>
              Browse Products →
            </Link>
            <a href="tel:1300123456" className="btn btn-secondary" style={{ fontSize: 16, padding: '14px 32px' }}>
              📞 Get a Quote
            </a>
          </div>
          {/* Trust badges */}
          <div style={{ display: 'flex', gap: 32, justifyContent: 'center', marginTop: 48, flexWrap: 'wrap' }}>
            {[
              ['🛡️', 'AS/NZS Certified'],
              ['🚚', 'Free Shipping $250+'],
              ['📄', 'CoC Available'],
              ['⚡', 'Same-Day Sydney'],
            ].map(([icon, label]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                <span>{icon}</span><span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Category Strip ───────────────────────────────────────────────────── */}
      <section style={{ padding: '32px 0', borderBottom: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 12, padding: '0 20px', overflowX: 'auto', scrollbarWidth: 'none' }}>
          {categories.map(cat => (
            <Link key={cat.name} to={`/shop?cat=${encodeURIComponent(cat.name)}`}
              style={{
                flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                padding: '16px 20px', minWidth: 100, borderRadius: 'var(--radius-lg)',
                background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
                transition: 'all var(--transition)',
                textAlign: 'center',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--rka-green)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.transform = 'none'; }}
            >
              <span style={{ fontSize: 28 }}>{cat.icon}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{cat.name}</span>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{cat.count} items</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured Products ─────────────────────────────────────────────────── */}
      <section style={{ padding: '60px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--rka-green)', marginBottom: 6 }}>FEATURED PRODUCTS</div>
              <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>Top Sellers</h2>
            </div>
            <Link to="/shop" className="btn btn-ghost">View all →</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {featured.length > 0
              ? featured.map(p => <ProductCard key={p.sku} product={p} />)
              : Array.from({length: 8}).map((_, i) => (
                  <div key={i} className="skeleton" style={{ height: 340, borderRadius: 14 }} />
                ))
            }
          </div>
        </div>
      </section>

      {/* ── Wire Rope Spotlight ───────────────────────────────────────────────── */}
      {wireRope.length > 0 && (
        <section style={{ padding: '60px 0', background: 'var(--bg-card)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--rka-green)', marginBottom: 6 }}>CATEGORY SPOTLIGHT</div>
                <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>Wire Rope</h2>
              </div>
              <Link to="/shop?cat=Wire Rope" className="btn btn-ghost">Shop Wire Rope →</Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {wireRope.map(p => <ProductCard key={p.sku} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Banner ───────────────────────────────────────────────────────── */}
      <section style={{ padding: '80px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 16, letterSpacing: '-0.02em' }}>
            Need a custom quote?
          </h2>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 32, maxWidth: 440, margin: '0 auto 32px' }}>
            Project pricing, volume orders, height safety surveys, or technical support — our team is ready.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="tel:1300123456" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 32px' }}>
              📞 1300 RKA IND
            </a>
            <a href="mailto:sales@rkaindustrial.com.au" className="btn btn-secondary" style={{ fontSize: 16, padding: '14px 32px' }}>
              ✉️ Email Sales
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}

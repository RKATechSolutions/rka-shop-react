import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { getProducts, getCategories } from '../utils/products'
import { fmt } from '../utils/pricing'

function ProductSection({ eyebrow, title, subtitle, accentColor, icon, products, shopLink, shopLabel, emptyMessage, alt }) {
  return (
    <section style={{
      padding: '64px 0',
      background: alt ? 'var(--bg-base)' : 'var(--bg-card)',
      borderTop: '1px solid var(--border-subtle)',
    }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32, gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 18,
                background: typeof accentColor === 'string' && accentColor.startsWith('#')
                  ? accentColor + '22' : 'var(--rka-green-faint)',
                border: `1px solid ${typeof accentColor === 'string' && accentColor.startsWith('#') ? accentColor + '44' : 'var(--rka-green-glow)'}`,
              }}>{icon}</div>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: accentColor, textTransform: 'uppercase' }}>{eyebrow}</span>
            </div>
            <h2 style={{ fontSize: 'clamp(22px, 3vw, 32px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 6 }}>{title}</h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>{subtitle}</p>
          </div>
          <Link to={shopLink} className="btn btn-ghost" style={{ flexShrink: 0 }}>{shopLabel}</Link>
        </div>

        {/* Divider with label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
            {products.length > 0 ? `${products.length} products shown` : 'No products yet'}
          </span>
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
        </div>

        {/* Grid */}
        {products.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {products.map(p => <ProductCard key={p.sku} product={p} />)}
          </div>
        ) : (
          <div style={{
            textAlign: 'center', padding: '60px 20px',
            background: 'var(--bg-raised)', borderRadius: 'var(--radius-lg)',
            border: '1px dashed var(--border-mid)',
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>{title}</div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{emptyMessage}</p>
          </div>
        )}
      </div>
    </section>
  )
}

export default function Home() {
  const [products, setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    const data = getProducts()
    setProducts(data)
    setCategories(getCategories())
  }, [])

  // Above the Hook = Pacific Hoists products (overhead lifting equipment)
  // Below the Hook = Austlift products (rigging, slings, hardware attached to the load)
  const aboveHook = products.filter(p => p.supplier === 'pacific_hoists').slice(0, 8)
  const belowHook = products.filter(p => p.supplier !== 'pacific_hoists' && p.in_stock).slice(0, 8)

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

      {/* ── Above the Hook ───────────────────────────────────────────────────── */}
      <ProductSection
        eyebrow="PACIFIC HOISTS"
        title="Above the Hook"
        subtitle="Hoists, cranes & overhead lifting — powered by Pacific Hoists"
        accentColor="#1a3a5c"
        icon="🏗️"
        products={aboveHook}
        shopLink="/shop?supplier=pacific_hoists"
        shopLabel="All Above the Hook →"
        emptyMessage="Pacific Hoists products will appear here once scraped."
      />

      {/* ── Below the Hook ───────────────────────────────────────────────────── */}
      <ProductSection
        eyebrow="AUSTLIFT"
        title="Below the Hook"
        subtitle="Rigging, slings, chain & hardware — sourced from Austlift"
        accentColor="var(--rka-green)"
        icon="⛓️"
        products={belowHook}
        shopLink="/shop?supplier=austlift"
        shopLabel="All Below the Hook →"
        emptyMessage="Run the Austlift scraper to load products."
        alt
      />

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

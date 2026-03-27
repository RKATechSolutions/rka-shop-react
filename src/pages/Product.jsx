import { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { getProductBySku, getProducts, getRelated } from '../utils/products'
import { priceForQty, fmt } from '../utils/pricing'
import ProductCard from '../components/ProductCard'

const BRANCHES = ['Sydney', 'Melbourne', 'Brisbane']
const BRANCH_ICONS = { Sydney: '🏙️', Melbourne: '🌆', Brisbane: '🌴' }

export default function Product() {
  const { sku } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()

  const [product, setProduct]     = useState(null)
  const [qty, setQty]             = useState(1)
  const [selectedSku, setSelectedSku] = useState(sku)
  const [activeTab, setActiveTab] = useState('specs')
  const [imgIdx, setImgIdx]       = useState(0)
  const [toast, setToast]         = useState('')
  const [related, setRelated]     = useState([])

  useEffect(() => {
    const p = getProductBySku(selectedSku)
    if (!p) return
    setProduct(p)
    setRelated(getRelated(p, 6))
    setQty(1)
    setImgIdx(0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [selectedSku])

  useEffect(() => { setSelectedSku(sku) }, [sku])

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }, [])

  const handleAddToCart = () => {
    if (!product) return
    const { unitPrice } = priceForQty(product.retail_price, qty)
    addItem(product.sku, product.name, unitPrice, qty)
    showToast(`${product.name.slice(0, 28)}… added!`)
  }

  const handleVariant = (sibling) => {
    navigate(`/product/${sibling.sku}`, { replace: true })
    setSelectedSku(sibling.sku)
  }

  if (!product) return (
    <div className="container" style={{ padding: '60px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
      {[360, 500, 300, 200].map((h, i) => <div key={i} className="skeleton" style={{ height: h, borderRadius: 14 }} />)}
    </div>
  )

  const { unitPrice, savings, tier, tiers } = priceForQty(product.retail_price, qty, product.is_aggressive)
  const siblings = product.variant_siblings || []
  const isRange  = siblings.length > 1 && siblings.some(s => s.retail_price !== product.retail_price)
  const prices   = siblings.map(s => s.retail_price)
  const minP     = Math.min(...prices)
  const maxP     = Math.max(...prices)

  const images = [product.image].filter(Boolean)

  const specKeys = Object.entries(product.attributes || {})
    .filter(([k]) => !k.startsWith('feature_') && k !== 'out_of_stock_variants')

  const features = Object.entries(product.attributes || {})
    .filter(([k]) => k.startsWith('feature_'))
    .map(([, v]) => v)

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 24, fontSize: 13, color: 'var(--text-muted)' }}>
        <Link to="/" style={{ color: 'var(--text-muted)' }}>Home</Link>
        <span>/</span>
        <Link to="/shop" style={{ color: 'var(--text-muted)' }}>Shop</Link>
        {product.category && <>
          <span>/</span>
          <Link to={`/shop?cat=${encodeURIComponent(product.category)}`} style={{ color: 'var(--text-muted)' }}>{product.category}</Link>
        </>}
        <span>/</span>
        <span style={{ color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</span>
      </div>

      {/* ── Product layout ─────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }}>

        {/* Left: Gallery */}
        <div>
          <div style={{
            background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-subtle)', overflow: 'hidden',
            aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative', marginBottom: 12,
          }}>
            {images[imgIdx]
              ? <img src={images[imgIdx]} alt={product.name} style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
              : <span style={{ fontSize: 80 }}>{product.category_icon || '📦'}</span>
            }
            {!product.in_stock && (
              <div style={{
                position: 'absolute', top: 16, left: 16,
                background: 'rgba(248,113,113,0.9)', color: '#fff',
                padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 700,
              }}>Out of Stock</div>
            )}
          </div>
          {/* Trust badges */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              ['🛡️', 'AS/NZS Compliant', 'Australian standard tested & certified'],
              ['📄', 'CoC Available',    'Certificate of Conformance on request'],
              ['🚚', 'Same-Day Dispatch','Order before 2pm (SYD warehouse)'],
            ].map(([icon, title, sub]) => (
              <div key={title} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 10,
              }}>
                <span style={{ fontSize: 20 }}>{icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Category + Name */}
          <div>
            {product.category && (
              <Link to={`/shop?cat=${encodeURIComponent(product.category)}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <span className="badge badge-green">{product.category_icon} {product.category}</span>
              </Link>
            )}
            <h1 style={{ fontSize: 'clamp(20px, 3vw, 28px)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              {product.name}
            </h1>
            <div style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--text-muted)', marginTop: 6 }}>SKU: {product.sku}</div>
          </div>

          {/* Variants */}
          {siblings.length > 1 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Variant — {product.variant_label || product.sku}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {siblings.map(s => (
                  <button key={s.sku} onClick={() => handleVariant(s)}
                    style={{
                      padding: '7px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                      border: s.sku === selectedSku ? '2px solid var(--rka-green)' : '1.5px solid var(--border-mid)',
                      background: s.sku === selectedSku ? 'var(--rka-green-dim)' : 'var(--bg-raised)',
                      color: s.sku === selectedSku ? 'var(--rka-green)' : 'var(--text-secondary)',
                      opacity: s.in_stock ? 1 : 0.5, position: 'relative',
                    }}
                  >
                    {s.label}
                    {!s.in_stock && (
                      <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'rgba(0,0,0,0.4)', fontSize: 10, color: '#fff', fontWeight: 700 }}>Out</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Price block */}
          <div style={{ background: 'var(--bg-raised)', borderRadius: 'var(--radius-lg)', padding: 20, border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 4 }}>
              <span style={{ fontSize: 36, fontWeight: 900, color: 'var(--rka-green)' }}>{fmt(unitPrice)}</span>
              <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>ex-GST / unit</span>
            </div>
            {isRange && qty === 1 && (
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>
                Range: {fmt(minP)} – {fmt(maxP)} across variants
              </div>
            )}
            {savings > 0 && (
              <div style={{ fontSize: 13, color: 'var(--success)', fontWeight: 600, marginBottom: 4 }}>
                ✓ Saving {fmt(savings)} on this order ({tier.label} pricing)
              </div>
            )}
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Total: <strong style={{ color: 'var(--text-primary)' }}>{fmt(unitPrice * qty)}</strong> ex-GST
            </div>
          </div>

          {/* Bulk pricing table */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border-subtle)', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              🏷️ Volume Pricing
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-raised)' }}>
                  {['Qty', 'Unit Price', 'Discount'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textAlign: 'left', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(product.tiers || tiers).map((t, i) => {
                  const isActive = qty >= t.minQty && (t.maxQty === null || qty <= t.maxQty)
                  return (
                    <tr key={i} style={{ background: isActive ? 'var(--rka-green-dim)' : 'transparent', borderTop: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '8px 12px', fontSize: 13, color: isActive ? 'var(--rka-green)' : 'var(--text-secondary)', fontWeight: isActive ? 700 : 400 }}>
                        {t.minQty}{t.maxQty ? `–${t.maxQty}` : '+'}
                      </td>
                      <td style={{ padding: '8px 12px', fontSize: 13, fontWeight: 700, color: isActive ? 'var(--rka-green)' : 'var(--text-primary)' }}>
                        {fmt(t.price || t.unitPrice || priceForQty(product.retail_price, t.minQty).unitPrice)}
                      </td>
                      <td style={{ padding: '8px 12px', fontSize: 13, color: 'var(--text-muted)' }}>
                        {t.discount > 0 ? `-${(t.discount * 100).toFixed(0)}%` : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Qty + Add to cart */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border-mid)', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: 'var(--bg-input)' }}>
              <button onClick={() => setQty(q => Math.max(1, q - 1))}
                style={{ width: 42, height: 52, background: 'none', border: 'none', fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>−</button>
              <input type="number" value={qty} min={1} max={999}
                onChange={e => setQty(Math.max(1, Math.min(999, parseInt(e.target.value) || 1)))}
                style={{ width: 52, textAlign: 'center', background: 'none', border: 'none', outline: 'none', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', borderLeft: '1px solid var(--border-subtle)', borderRight: '1px solid var(--border-subtle)' }}
              />
              <button onClick={() => setQty(q => Math.min(999, q + 1))}
                style={{ width: 42, height: 52, background: 'none', border: 'none', fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>+</button>
            </div>
            <button className="btn-add-cart btn" onClick={handleAddToCart}
              disabled={!product.in_stock} style={{ flex: 1, fontSize: 15 }}>
              {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
            </button>
          </div>

          {/* Branch availability */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 8, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Branch Availability</div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              {BRANCHES.map((branch, i) => {
                const count = product.branch_stock?.[branch] ?? 0
                const status = count > 10 ? 'In Stock' : count > 0 ? 'Low Stock' : 'Order In'
                const color  = count > 10 ? 'var(--success)' : count > 0 ? 'var(--warning)' : 'var(--text-muted)'
                return (
                  <div key={branch} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 14px', borderTop: i > 0 ? '1px solid var(--border-subtle)' : 'none',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span>{BRANCH_ICONS[branch]}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{branch}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Hub Warehouse</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color }}>{status}</div>
                      {count > 0 && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{count} units</div>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Below fold ────────────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32, marginTop: 48 }}>
        {/* Tabs */}
        <div>
          <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border-subtle)', marginBottom: 24 }}>
            {[['specs','Tech Specs'],['desc','Description'],['pricing','Volume Pricing'],['shipping','Shipping']].map(([id, label]) => (
              <button key={id} onClick={() => setActiveTab(id)}
                style={{
                  padding: '10px 20px', background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 14, fontWeight: activeTab === id ? 700 : 500,
                  color: activeTab === id ? 'var(--rka-green)' : 'var(--text-muted)',
                  borderBottom: activeTab === id ? '2px solid var(--rka-green)' : '2px solid transparent',
                  marginBottom: -1,
                }}>
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'specs' && (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div style={{ padding: '12px 20px', background: 'var(--bg-raised)', borderBottom: '1px solid var(--border-subtle)', fontSize: 13, fontWeight: 700 }}>⚙️ Technical Specifications</div>
              {[
                ['Product Code', product.sku],
                ['Category', product.category],
                ...(product.subcategory ? [['Subcategory', product.subcategory]] : []),
                ...specKeys,
              ].map(([k, v], i) => (
                <div key={k} style={{ display: 'flex', borderTop: i > 0 ? '1px solid var(--border-subtle)' : 'none' }}>
                  <div style={{ width: '40%', padding: '10px 16px', fontSize: 13, color: 'var(--text-muted)', fontWeight: 600, background: 'var(--bg-raised)' }}>{k}</div>
                  <div style={{ flex: 1, padding: '10px 16px', fontSize: 13, color: 'var(--text-primary)' }}>{String(v)}</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'desc' && (
            <div style={{ lineHeight: 1.8, color: 'var(--text-secondary)', fontSize: 14 }}>
              {product.description
                ? <div dangerouslySetInnerHTML={{ __html: product.description }} />
                : <p>No description available.</p>
              }
              {features.length > 0 && (
                <ul style={{ marginTop: 16, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              )}
            </div>
          )}

          {activeTab === 'pricing' && (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div style={{ padding: '12px 20px', background: 'var(--bg-raised)', borderBottom: '1px solid var(--border-subtle)', fontSize: 13, fontWeight: 700 }}>🏷️ Volume Pricing — Auto-applied at checkout</div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-raised)' }}>
                    {['Qty','Unit Price','Discount','You Save'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', textAlign: 'left' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(product.tiers || tiers).map((t, i) => (
                    <tr key={i} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '10px 16px', fontSize: 13 }}>{t.minQty || t.min_qty}{(t.maxQty || t.max_qty) ? `–${t.maxQty || t.max_qty}` : '+'}</td>
                      <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 700, color: 'var(--rka-green)' }}>{fmt(t.price || product.retail_price)}</td>
                      <td style={{ padding: '10px 16px', fontSize: 13 }}>{t.discount > 0 ? `-${(t.discount*100).toFixed(0)}%` : '—'}</td>
                      <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--success)' }}>
                        {t.savings > 0 ? fmt(t.savings) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div style={{ padding: '12px 20px', background: 'var(--bg-raised)', borderBottom: '1px solid var(--border-subtle)', fontSize: 13, fontWeight: 700 }}>🚚 Shipping & Delivery</div>
              {[
                ['Standard', '2–5 business days Australia-wide'],
                ['Express', 'Next business day (metro areas)'],
                ['Free Freight', 'Orders over $250 (ex-GST)'],
                ['Same-Day', 'Sydney metro — order before 2pm'],
                ['Regional', 'Custom quote required — call us'],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ width: '35%', padding: '10px 16px', fontSize: 13, color: 'var(--text-muted)', fontWeight: 600, background: 'var(--bg-raised)' }}>{label}</div>
                  <div style={{ flex: 1, padding: '10px 16px', fontSize: 13 }}>{val}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Bundle */}
          {related.slice(0,3).length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 10, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Frequently Bought With</div>
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                {related.slice(0,3).map((r, i) => (
                  <div key={r.sku} style={{
                    display: 'flex', gap: 12, padding: 12, cursor: 'pointer',
                    borderTop: i > 0 ? '1px solid var(--border-subtle)' : 'none',
                    transition: 'background var(--transition)',
                  }}
                    onClick={() => navigate(`/product/${r.sku}`)}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-raised)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ width: 44, height: 44, flexShrink: 0, background: 'var(--bg-raised)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      {r.image ? <img src={r.image} alt="" style={{ width: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: 20 }}>📦</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                        <span style={{ fontSize: 12, color: 'var(--rka-green)', fontWeight: 700 }}>{fmt(r.retail_price)}</span>
                        <button onClick={e => { e.stopPropagation(); addItem(r.sku, r.name, r.retail_price, 1); showToast(`${r.name.slice(0,20)}… added!`) }}
                          style={{ fontSize: 11, padding: '2px 8px', background: 'var(--rka-green)', color: '#000', border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer' }}>
                          + Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quote CTA */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 20, textAlign: 'center' }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>💬</div>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>Need a custom quote?</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>Project pricing, volume orders, or tech enquiries.</div>
            <a href="tel:1300123456" className="btn btn-primary" style={{ width: '100%', marginBottom: 8 }}>Call 1300 RKA IND</a>
            <a href="mailto:sales@rkaindustrial.com.au" className="btn btn-secondary" style={{ width: '100%', fontSize: 13 }}>Email Sales</a>
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div style={{ marginTop: 60 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--rka-green)', marginBottom: 4 }}>MORE LIKE THIS</div>
              <h2 style={{ fontSize: 22, fontWeight: 800 }}>Related Products</h2>
            </div>
            <Link to={`/shop?cat=${encodeURIComponent(product.category)}`} className="btn btn-ghost">See all →</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
            {related.map(r => <ProductCard key={r.sku} product={r} />)}
          </div>
        </div>
      )}

      {/* Toast */}
      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>

      {/* Mobile sticky bar */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: 'var(--bg-card)', borderTop: '1px solid var(--border-subtle)',
        padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12,
        zIndex: 900, backdropFilter: 'blur(12px)',
        '@media (min-width: 768px)': { display: 'none' },
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--rka-green)' }}>{fmt(unitPrice)}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</div>
        </div>
        <button className="btn-add-cart btn" onClick={handleAddToCart} style={{ minWidth: 140, padding: '12px 20px' }}>
          Add to Cart
        </button>
      </div>
    </div>
  )
}

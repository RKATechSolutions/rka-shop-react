import { useEffect, useState, useMemo } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { getProducts, getCategories } from '../utils/products'

const SORT_OPTIONS = [
  { value: 'name',       label: 'Name A–Z' },
  { value: 'price_asc',  label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'category',   label: 'Category' },
]

const PAGE_SIZE = 32

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [allProducts, setAllProducts] = useState([])
  const [categories, setCategories]   = useState([])
  const [page, setPage]               = useState(1)

  const q        = searchParams.get('q')        || ''
  const cat      = searchParams.get('cat')      || ''
  const supplier = searchParams.get('supplier') || ''
  const sort     = searchParams.get('sort')     || 'name'
  const inStockOnly = searchParams.get('instock') === '1'

  useEffect(() => {
    setAllProducts(getProducts())
    setCategories(getCategories())
  }, [])

  const setParam = (key, val) => {
    const next = new URLSearchParams(searchParams)
    if (val) next.set(key, val); else next.delete(key)
    next.delete('page')
    setSearchParams(next)
    setPage(1)
  }

  const filtered = useMemo(() => {
    let list = allProducts
    if (q)        list = list.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.includes(q) || (p.category||'').toLowerCase().includes(q.toLowerCase()))
    if (cat)      list = list.filter(p => p.category === cat)
    if (supplier) list = list.filter(p => (p.supplier || 'austlift') === supplier)
    if (inStockOnly) list = list.filter(p => p.in_stock)
    list = [...list].sort((a, b) => {
      if (sort === 'price_asc')  return a.retail_price - b.retail_price
      if (sort === 'price_desc') return b.retail_price - a.retail_price
      if (sort === 'category')   return (a.category||'').localeCompare(b.category||'')
      return a.name.localeCompare(b.name)
    })
    return list
  }, [allProducts, q, cat, supplier, sort, inStockOnly])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const visible    = filtered.slice(0, page * PAGE_SIZE)

  return (
    <div className="container" style={{ padding: '24px 20px', display: 'flex', gap: 24, alignItems: 'flex-start' }}>

      {/* ── Sidebar ──────────────────────────────────────────────────────────── */}
      <aside style={{
        width: 220, flexShrink: 0, position: 'sticky', top: 80,
        display: 'flex', flexDirection: 'column', gap: 20,
      }}>
        {/* Search */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', marginBottom: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Search</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-raised)', borderRadius: 8, padding: '8px 12px', border: '1px solid var(--border-mid)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input
              value={q}
              onChange={e => setParam('q', e.target.value)}
              placeholder="Search…"
              style={{ background: 'none', border: 'none', outline: 'none', flex: 1, fontSize: 13, color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        {/* Categories */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', marginBottom: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Category</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <button onClick={() => setParam('cat', '')}
              style={{
                background: !cat ? 'var(--rka-green-dim)' : 'none',
                border: 'none', borderRadius: 6, padding: '7px 10px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                fontSize: 13, color: !cat ? 'var(--rka-green)' : 'var(--text-secondary)',
                fontWeight: !cat ? 700 : 400, cursor: 'pointer', textAlign: 'left', width: '100%',
              }}>
              All Products
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{allProducts.length}</span>
            </button>
            {categories.map(c => (
              <button key={c.name} onClick={() => setParam('cat', c.name)}
                style={{
                  background: cat === c.name ? 'var(--rka-green-dim)' : 'none',
                  border: 'none', borderRadius: 6, padding: '7px 10px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  fontSize: 13, color: cat === c.name ? 'var(--rka-green)' : 'var(--text-secondary)',
                  fontWeight: cat === c.name ? 700 : 400, cursor: 'pointer', textAlign: 'left', width: '100%',
                }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140 }}>
                  {c.icon} {c.name}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>{c.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', marginBottom: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Filters</div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <input type="checkbox" checked={inStockOnly}
              onChange={e => setParam('instock', e.target.checked ? '1' : '')}
              style={{ accentColor: 'var(--rka-green)' }}
            />
            In stock only
          </label>
        </div>
      </aside>

      {/* ── Main Grid ────────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>{filtered.length.toLocaleString()}</strong> products
            {supplier === 'pacific_hoists' && <> — <strong style={{ color: 'var(--rka-green)' }}>Above the Hook</strong></>}
            {supplier === 'austlift' && <> — <strong style={{ color: 'var(--rka-green)' }}>Below the Hook</strong></>}
            {cat && <> in <strong style={{ color: 'var(--rka-green)' }}>{cat}</strong></>}
            {q && <> matching "<strong style={{ color: 'var(--rka-green)' }}>{q}</strong>"</>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sort:</span>
            <select value={sort} onChange={e => setParam('sort', e.target.value)}
              style={{
                background: 'var(--bg-raised)', border: '1px solid var(--border-mid)',
                borderRadius: 8, padding: '6px 10px', fontSize: 13, color: 'var(--text-primary)',
              }}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* Active filters */}
        {(q || cat || supplier) && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            {supplier && (
              <span className="badge badge-green" style={{ cursor: 'pointer' }} onClick={() => setParam('supplier', '')}>
                {supplier === 'pacific_hoists' ? '🏗️ Above the Hook' : '⛓️ Below the Hook'} ✕
              </span>
            )}
            {q && (
              <span className="badge badge-green" style={{ cursor: 'pointer' }} onClick={() => setParam('q', '')}>
                🔍 "{q}" ✕
              </span>
            )}
            {cat && (
              <span className="badge badge-green" style={{ cursor: 'pointer' }} onClick={() => setParam('cat', '')}>
                {cat} ✕
              </span>
            )}
          </div>
        )}

        {/* Grid */}
        {allProducts.length === 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {Array.from({length: 12}).map((_, i) => <div key={i} className="skeleton" style={{ height: 340, borderRadius: 14 }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>No products found</div>
            <button onClick={() => setSearchParams(new URLSearchParams())} className="btn btn-secondary" style={{ marginTop: 16 }}>
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {visible.map(p => <ProductCard key={p.sku} product={p} />)}
            </div>
            {page < totalPages && (
              <div style={{ textAlign: 'center', marginTop: 40 }}>
                <button onClick={() => setPage(p => p + 1)} className="btn btn-secondary" style={{ minWidth: 180 }}>
                  Load more ({filtered.length - visible.length} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

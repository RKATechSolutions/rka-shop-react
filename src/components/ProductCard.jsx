import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { fmt } from '../utils/pricing'

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addItem } = useCart()

  const siblings  = product.variant_siblings || []
  const hasVariants = siblings.length > 1
  const prices    = hasVariants ? siblings.map(s => s.retail_price) : [product.retail_price]
  const minPrice  = Math.min(...prices)
  const maxPrice  = Math.max(...prices)
  const isRange   = hasVariants && minPrice !== maxPrice

  const handleAddToCart = (e) => {
    e.stopPropagation()
    addItem(product.sku, product.name, product.retail_price, 1)
  }

  return (
    <div className="card product-card" onClick={() => navigate(`/product/${product.sku}`)}>

      {/* Image */}
      <div className="product-card-image">
        {product.image
          ? <img src={product.image} alt={product.name} loading="lazy" />
          : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 40 }}>
              {product.category_icon || '📦'}
            </div>
        }
        {/* Badges */}
        <div style={{ position: 'absolute', top: 8, left: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {!product.in_stock && (
            <span className="badge" style={{ background: 'rgba(220,38,38,0.12)', color: 'var(--danger)', border: '1px solid rgba(220,38,38,0.2)', fontSize: 10 }}>
              Out of Stock
            </span>
          )}
          {product.is_aggressive && (
            <span className="badge badge-green" style={{ fontSize: 10 }}>🔥 Best Price</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="product-card-body">
        <div className="product-card-category">{product.category_icon} {product.category}</div>
        <div className="product-card-name">{product.name}</div>

        {/* Variant chips preview */}
        {hasVariants && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 2 }}>
            {siblings.slice(0, 4).map(s => (
              <span key={s.sku} style={{
                fontSize: 10, padding: '2px 8px', borderRadius: 'var(--radius-pill)',
                fontWeight: 600,
                background: s.sku === product.sku ? 'var(--rka-green-light)' : 'var(--bg-raised)',
                color:      s.sku === product.sku ? 'var(--text-green)'      : 'var(--text-muted)',
                border: `1px solid ${s.sku === product.sku ? 'var(--rka-green-glow)' : 'transparent'}`,
              }}>{s.label}</span>
            ))}
            {siblings.length > 4 && (
              <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 'var(--radius-pill)', background: 'var(--bg-raised)', color: 'var(--text-muted)', fontWeight: 600 }}>
                +{siblings.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Pricing */}
        <div className="product-card-pricing" style={{ marginTop: 'auto', paddingTop: 8 }}>
          {isRange ? (
            <>
              <span className="price-retail">{fmt(minPrice)}</span>
              <span className="price-was"> – {fmt(maxPrice)}</span>
            </>
          ) : (
            <span className="price-retail">{fmt(product.retail_price)}</span>
          )}
        </div>

        <div className="product-card-sku">SKU: {product.sku}</div>
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 14px 14px', borderTop: '1px solid var(--border-subtle)' }}>
        <button
          className="btn btn-add-cart"
          onClick={handleAddToCart}
          disabled={!product.in_stock}
          style={!product.in_stock ? { background: 'var(--bg-raised)', color: 'var(--text-muted)', boxShadow: 'none', transform: 'none' } : {}}
        >
          {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>

    </div>
  )
}

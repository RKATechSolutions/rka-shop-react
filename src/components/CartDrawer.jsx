import { useEffect, useRef } from 'react'
import { useCart } from '../context/CartContext'
import { calcShipping } from '../utils/shipping'
import { fmt } from '../utils/pricing'

export default function CartDrawer({ open, onClose }) {
  const { items, changeQty, removeItem, clearCart, subtotal } = useCart()
  const drawerRef = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const ship = calcShipping(subtotal, null)
  const gst  = (subtotal + ship.cost) * 0.10
  const total = subtotal + ship.cost + gst
  const toFree = Math.max(0, 250 - subtotal)
  const freePct = Math.min(100, (subtotal / 250) * 100)

  const buildEmail = () => {
    const lines = items.map(i => `  - ${i.name} (SKU: ${i.sku}) x${i.qty} @ ${fmt(i.price)} = ${fmt(i.price * i.qty)}`).join('\n')
    return `Hello RKA Team,\n\nPlease provide a quote for:\n\n${lines}\n\nSubtotal (ex-GST): ${fmt(subtotal)}\nTotal (inc-GST): ${fmt(total)}\n\nKind regards`
  }

  return (
    <>
      {/* Overlay */}
      <div onClick={onClose} style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
        zIndex: 1500, opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none',
        backdropFilter: open ? 'blur(4px)' : 'none',
        transition: 'opacity 0.25s',
      }} />

      {/* Drawer */}
      <div ref={drawerRef} style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 420, maxWidth: '100vw',
        background: 'var(--bg-card)', borderLeft: '1px solid var(--border-subtle)',
        zIndex: 1600, display: 'flex', flexDirection: 'column',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s ease',
        boxShadow: '-12px 0 40px rgba(0,0,0,0.2)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-raised)', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--rka-green)" strokeWidth="2">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            <span style={{ fontSize: 16, fontWeight: 800 }}>Your Cart</span>
            {items.length > 0 && (
              <span style={{
                background: 'var(--rka-green)', color: '#000', fontSize: 11, fontWeight: 700,
                padding: '2px 8px', borderRadius: 99, minWidth: 20, textAlign: 'center',
              }}>{items.reduce((s, i) => s + i.qty, 0)}</span>
            )}
          </div>
          <button onClick={onClose} style={{
            width: 32, height: 32, border: '1px solid var(--border-mid)',
            borderRadius: 6, background: 'var(--bg-card)', color: 'var(--text-secondary)',
            fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>✕</button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🛒</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Cart is empty</div>
              <p style={{ fontSize: 13 }}>Add products from the shop to get started.</p>
            </div>
          ) : items.map(item => (
            <div key={item.sku} style={{
              display: 'flex', gap: 12, padding: 14,
              background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
              borderRadius: 10,
            }}>
              <div style={{
                width: 56, height: 56, flexShrink: 0, borderRadius: 8,
                background: 'var(--bg-raised)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 22,
              }}>📦</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 13, fontWeight: 600, marginBottom: 3,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>{item.name}</div>
                <div style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--text-muted)', marginBottom: 8 }}>SKU: {item.sku}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {/* Qty control */}
                  <div style={{
                    display: 'flex', alignItems: 'center',
                    border: '1px solid var(--border-mid)', borderRadius: 8, overflow: 'hidden',
                  }}>
                    {[[-1,'−'],[1,'+']].map(([d, label], i) => i === 0 ? (
                      <button key={d} onClick={() => changeQty(item.sku, d)} style={{
                        width: 30, height: 30, background: 'none', border: 'none',
                        fontSize: 16, fontWeight: 700, color: 'var(--text-primary)',
                        borderRight: '1px solid var(--border-subtle)',
                      }}>{label}</button>
                    ) : null)}
                    <span style={{
                      width: 36, textAlign: 'center', fontSize: 14, fontWeight: 700,
                      color: 'var(--text-primary)', lineHeight: '30px',
                    }}>{item.qty}</span>
                    <button onClick={() => changeQty(item.sku, 1)} style={{
                      width: 30, height: 30, background: 'none', border: 'none',
                      fontSize: 16, fontWeight: 700, color: 'var(--text-primary)',
                      borderLeft: '1px solid var(--border-subtle)',
                    }}>+</button>
                  </div>
                  <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--rka-green)' }}>{fmt(item.price * item.qty)}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{fmt(item.price)}/ea</span>
                  <button onClick={() => removeItem(item.sku)} style={{
                    marginLeft: 'auto', background: 'none', border: 'none',
                    color: 'var(--text-muted)', fontSize: 18, lineHeight: 1,
                  }}>×</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{
            flexShrink: 0, borderTop: '1px solid var(--border-subtle)',
            padding: '16px 20px', background: 'var(--bg-raised)',
            display: 'flex', flexDirection: 'column', gap: 10,
          }}>
            {/* Free shipping progress */}
            {!ship.isFree ? (
              <>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>
                  Add <strong style={{ color: 'var(--rka-green)' }}>{fmt(toFree)}</strong> more for free shipping 🚚
                </div>
                <div style={{ height: 5, background: 'var(--bg-card)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${freePct}%`, background: 'var(--rka-green)', borderRadius: 99, transition: 'width 0.3s' }} />
                </div>
              </>
            ) : (
              <div style={{ fontSize: 12, color: 'var(--success)', textAlign: 'center', fontWeight: 600 }}>✓ Free shipping unlocked 🚚</div>
            )}

            {/* Totals */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 0', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
              {[
                ['Subtotal (ex-GST)', fmt(subtotal)],
                ['Shipping', ship.isFree ? 'FREE' : fmt(ship.cost)],
                ['GST (10%)', fmt(gst)],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)' }}>
                  <span>{label}</span><span>{val}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 800, marginTop: 4 }}>
                <span>Total</span>
                <span style={{ color: 'var(--rka-green)' }}>{fmt(total)}</span>
              </div>
            </div>

            <a href={`mailto:sales@rkaindustrial.com.au?subject=Quote Request&body=${encodeURIComponent(buildEmail())}`}
              className="btn btn-primary" style={{ width: '100%', fontSize: 15, padding: 14 }}>
              📋 Request Quote
            </a>
            <a href="tel:1300123456" className="btn btn-secondary" style={{ width: '100%', fontSize: 14, padding: 12 }}>
              📞 Call to Order
            </a>
            <button onClick={clearCart} style={{
              background: 'none', border: 'none', fontSize: 12, color: 'var(--text-muted)',
              textAlign: 'center', textDecoration: 'underline',
            }}>Clear cart</button>
          </div>
        )}
      </div>
    </>
  )
}

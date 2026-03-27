import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const CartContext = createContext(null)
const STORAGE_KEY = 'rka_cart'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = useCallback((sku, name, price, qty = 1) => {
    setItems(prev => {
      const idx = prev.findIndex(i => i.sku === sku)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: next[idx].qty + qty }
        return next
      }
      return [...prev, { sku, name, price: Number(price), qty }]
    })
  }, [])

  const changeQty = useCallback((sku, delta) => {
    setItems(prev => prev.map(i =>
      i.sku === sku ? { ...i, qty: Math.max(1, i.qty + delta) } : i
    ))
  }, [])

  const removeItem = useCallback((sku) => {
    setItems(prev => prev.filter(i => i.sku !== sku))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const totalQty      = items.reduce((s, i) => s + i.qty, 0)
  const subtotal      = items.reduce((s, i) => s + i.price * i.qty, 0)

  return (
    <CartContext.Provider value={{ items, addItem, changeQty, removeItem, clearCart, totalQty, subtotal }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)

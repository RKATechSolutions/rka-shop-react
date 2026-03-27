import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { ThemeProvider } from './context/ThemeContext'
import Header from './components/Header'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'

// Load products data — sets window.PRODUCTS_DATA
import './products-data.js'

function App() {
  const [cartOpen, setCartOpen] = useState(false)

  return (
    <ThemeProvider>
      <CartProvider>
        <Header onCartOpen={() => setCartOpen(true)} />
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
        <Routes>
          <Route path="/"              element={<Home />} />
          <Route path="/shop"          element={<Shop />} />
          <Route path="/product/:sku"  element={<Product />} />
          <Route path="*"              element={<Home />} />
        </Routes>
      </CartProvider>
    </ThemeProvider>
  )
}

export default App

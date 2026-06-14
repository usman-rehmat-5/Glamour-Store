import { createSlice } from '@reduxjs/toolkit'
import { toast } from 'react-toastify'

const saved = JSON.parse(localStorage.getItem('cart') || '[]')
const saveCart = (items) => localStorage.setItem('cart', JSON.stringify(items))

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: saved },
  reducers: {
    addToCart: (state, { payload }) => {
      const { product, quantity = 1, size, color } = payload
      const idx = state.items.findIndex(i => i.product._id === product._id && i.size === size && i.color === color)
      if (idx >= 0) {
        state.items[idx].quantity += quantity
        toast.success('Cart updated')
      } else {
        state.items.push({ product, quantity, size, color })
        toast.success('Added to cart!')
      }
      saveCart(state.items)
    },
    removeFromCart: (state, { payload }) => {
      state.items = state.items.filter((_, i) => i !== payload)
      saveCart(state.items)
      toast.info('Item removed from cart')
    },
    updateQuantity: (state, { payload: { index, quantity } }) => {
      if (quantity < 1) return
      state.items[index].quantity = quantity
      saveCart(state.items)
    },
    clearCart: (state) => {
      state.items = []
      localStorage.removeItem('cart')
    },
  },
})

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions
export const selectCartTotal = (state) => state.cart.items.reduce((sum, i) => sum + (i.product.salePrice || i.product.price) * i.quantity, 0)
export const selectCartCount = (state) => state.cart.items.reduce((sum, i) => sum + i.quantity, 0)
export default cartSlice.reducer

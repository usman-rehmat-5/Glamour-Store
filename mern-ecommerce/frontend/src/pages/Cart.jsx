import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { removeFromCart, updateQuantity, selectCartTotal } from '../redux/slices/cartSlice'
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi'

const Cart = () => {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { items } = useSelector((s) => s.cart)
  const { user }  = useSelector((s) => s.auth)
  const total     = useSelector(selectCartTotal)
  const shipping  = total >= 2000 ? 0 : 200
  const grandTotal = total + shipping

  if (items.length === 0) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <FiShoppingBag size={64} className="text-gray-200 mb-4" />
      <h2 className="font-heading text-2xl font-bold text-accent mb-2">Your cart is empty!</h2>
      <p className="text-gray-500 mb-6">Add some products to get started</p>
      <Link to="/products" className="btn-primary">Start Shopping</Link>
    </div>
  )

  const handleCheckout = () => {
    if (!user) { navigate('/login'); return }
    navigate('/checkout')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-heading text-3xl font-bold text-accent mb-8">My Cart ({items.length})</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, idx) => (
            <div key={idx} className="card p-4 flex gap-4">
              <Link to={`/products/${item.product._id}`} className="w-20 h-20 rounded-xl overflow-hidden bg-secondary shrink-0">
                <img src={item.product.images?.[0]?.url || '/placeholder.jpg'} alt={item.product.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.product._id}`} className="font-semibold text-accent text-sm line-clamp-2 hover:text-primary">
                  {item.product.name}
                </Link>
                <div className="flex gap-2 mt-1">
                  {item.size  && <span className="text-xs bg-secondary px-2 py-0.5 rounded-full">Size: {item.size}</span>}
                  {item.color && <span className="text-xs bg-secondary px-2 py-0.5 rounded-full">{item.color}</span>}
                </div>
                <p className="text-primary font-bold mt-1">Rs. {(item.product.salePrice || item.product.price).toLocaleString()}</p>
              </div>
              <div className="flex flex-col items-end justify-between shrink-0">
                <button onClick={() => dispatch(removeFromCart(idx))} className="text-red-400 hover:text-red-600">
                  <FiTrash2 size={16} />
                </button>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button onClick={() => dispatch(updateQuantity({ index: idx, quantity: item.quantity - 1 }))} className="px-2 py-1 hover:bg-gray-100"><FiMinus size={12} /></button>
                  <span className="px-3 text-sm font-bold">{item.quantity}</span>
                  <button onClick={() => dispatch(updateQuantity({ index: idx, quantity: item.quantity + 1 }))} className="px-2 py-1 hover:bg-gray-100"><FiPlus size={12} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div>
          <div className="card p-6 sticky top-24">
            <h2 className="font-heading text-xl font-bold text-accent mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({items.length} items)</span>
                <span>Rs. {total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-500 font-medium' : ''}>
                  {shipping === 0 ? 'Free!' : `Rs. ${shipping}`}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-orange-500 bg-orange-50 p-2 rounded-lg">
                  Add Rs. {(2000 - total).toLocaleString()} more for free delivery!
                </p>
              )}
              <div className="border-t pt-3 flex justify-between font-bold text-accent text-base">
                <span>Total</span>
                <span className="text-primary">Rs. {grandTotal.toLocaleString()}</span>
              </div>
            </div>
            <button onClick={handleCheckout} className="btn-primary w-full mt-6 flex items-center justify-center gap-2">
              Proceed to Checkout <FiArrowRight />
            </button>
            <Link to="/products" className="block text-center text-sm text-primary mt-3 hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useSearchParams } from 'react-router-dom'
import { updateProfile, fetchWishlist, toggleWishlist } from '../redux/slices/authSlice'
import { fetchMyOrders } from '../redux/slices/orderSlice'
import { Loader, StarRating } from '../components/ProductCard'

const STATUS_COLORS = {
  pending:    'bg-yellow-100 text-yellow-700',
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
}

export const Profile = () => {
  const dispatch = useDispatch()
  const { user, loading } = useSelector((s) => s.auth)
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab]     = useState(searchParams.get('tab') || 'profile')
  const [form, setForm]   = useState({ name: user?.name||'', phone: user?.phone||'', password: '' })

  useEffect(() => {
    if (tab === 'wishlist') dispatch(fetchWishlist())
  }, [tab, dispatch])

  const handleSave = (e) => {
    e.preventDefault()
    const data = { name: form.name, phone: form.phone }
    if (form.password) data.password = form.password
    dispatch(updateProfile(data))
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-heading text-3xl font-bold text-accent mb-6">My Account</h1>

      <div className="flex gap-2 mb-6 border-b border-gray-100 overflow-x-auto">
        {['profile','orders','wishlist'].map(t => (
          <button key={t} onClick={() => { setTab(t); setSearchParams(t === 'profile' ? {} : { tab: t }) }}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize whitespace-nowrap
              ${tab===t ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-accent'}`}>
            {t === 'profile' ? 'Profile' : t === 'orders' ? 'My Orders' : 'Wishlist'}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleSave} className="card p-6 max-w-lg">
          <h2 className="font-semibold text-accent mb-5">Update Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1 block">Full Name</label>
              <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1 block">Email (cannot be changed)</label>
              <input value={user?.email} disabled className="input-field bg-gray-50 cursor-not-allowed" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1 block">Phone</label>
              <input value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} className="input-field" placeholder="03xx-xxxxxxx" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1 block">New Password (optional)</label>
              <input type="password" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} className="input-field" placeholder="Leave blank to keep current password" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary mt-6 disabled:opacity-60">
            {loading ? <Loader size="sm" /> : 'Save Changes'}
          </button>
        </form>
      )}

      {tab === 'orders' && <OrderHistory />}
      {tab === 'wishlist' && <Wishlist />}
    </div>
  )
}

export const Wishlist = () => {
  const dispatch = useDispatch()
  const { wishlist } = useSelector((s) => s.auth)

  const handleRemove = (id) => {
    dispatch(toggleWishlist(id))
  }

  if (wishlist.length === 0) return (
    <div className="text-center py-12 text-gray-400">
      <p className="text-4xl mb-3">🤍</p>
      <p className="text-lg font-medium">Your wishlist is empty</p>
      <Link to="/products" className="btn-primary mt-4 inline-flex">Browse Products</Link>
    </div>
  )

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {wishlist.map(p => (
        <div key={p._id} className="card group overflow-hidden">
          <Link to={`/products/${p._id}`} className="relative block overflow-hidden aspect-square bg-secondary">
            <img src={p.images?.[0]?.url || '/placeholder.jpg'} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          </Link>
          <div className="p-3">
            <Link to={`/products/${p._id}`}>
              <h3 className="font-semibold text-accent text-sm line-clamp-1 hover:text-primary">{p.name}</h3>
            </Link>
            <p className="font-bold text-primary text-sm mt-1">
              Rs. {(p.salePrice || p.price).toLocaleString()}
            </p>
            <button onClick={() => handleRemove(p._id)}
              className="text-xs text-red-400 hover:text-red-600 mt-2">Remove</button>
          </div>
        </div>
      ))}
    </div>
  )
}

export const OrderHistory = () => {
  const dispatch = useDispatch()
  const { orders } = useSelector((s) => s.order)

  useEffect(() => { dispatch(fetchMyOrders()) }, [dispatch])

  if (orders.length === 0) return (
    <div className="text-center py-12 text-gray-400">
      <p className="text-4xl mb-3">📦</p>
      <p className="text-lg font-medium">No orders yet</p>
      <Link to="/products" className="btn-primary mt-4 inline-flex">Start Shopping</Link>
    </div>
  )

  return (
    <div className="space-y-4">
      {orders.map(order => (
        <div key={order._id} className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs text-gray-400">Order ID</p>
              <p className="font-mono text-xs text-accent">{order._id}</p>
            </div>
            <div className="text-right">
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_COLORS[order.orderStatus]}`}>
                {order.orderStatus.toUpperCase()}
              </span>
              <p className="text-xs text-gray-400 mt-1">{new Date(order.createdAt).toLocaleDateString('en-PK')}</p>
            </div>
          </div>

          <div className="flex gap-2 mb-3 flex-wrap">
            {order.orderItems.slice(0,3).map((item, i) => (
              <img key={i} src={item.image || '/placeholder.jpg'} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
            ))}
            {order.orderItems.length > 3 && (
              <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center text-xs text-gray-500">
                +{order.orderItems.length - 3}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total: <span className="font-bold text-primary">Rs. {order.totalPrice.toLocaleString()}</span></p>
              <p className="text-xs text-gray-400">{order.paymentMethod} — {order.paymentStatus}</p>
            </div>
            <Link to={`/orders/${order._id}`} className="text-sm text-primary font-medium hover:underline">
              Details →
            </Link>
          </div>
        </div>
      ))}
    </div>
  )
}

export default Profile

import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/axiosInstance'
import { toast } from 'react-toastify'
import { Loader } from '../components/ProductCard'
import { FiUsers, FiShoppingBag, FiPackage, FiDollarSign, FiPlus, FiEdit2, FiTrash2, FiCheck, FiX } from 'react-icons/fi'

const STATUS_COLORS = {
  pending:'bg-yellow-100 text-yellow-700', confirmed:'bg-blue-100 text-blue-700',
  processing:'bg-purple-100 text-purple-700', shipped:'bg-indigo-100 text-indigo-700',
  delivered:'bg-green-100 text-green-700', cancelled:'bg-red-100 text-red-700',
}

const AdminDashboard = () => {
  const { user }  = useSelector((s) => s.auth)
  const navigate  = useNavigate()
  const [tab, setTab]       = useState('dashboard')
  const [stats, setStats]   = useState(null)
  const [products, setProducts] = useState([])
  const [orders, setOrders]     = useState([])
  const [users, setUsers]       = useState([])
  const [contacts, setContacts] = useState([])
  const [reviews, setReviews]   = useState([])
  const [loading, setLoading]   = useState(false)
  const [productForm, setProductForm] = useState({
    name:'', description:'', price:'', salePrice:'', category:'clothing',
    stock:'', brand:'Glamour Store', sizes:'', colors:'', featured: false,
    images: [],
  })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return }
    loadData(tab)
  }, [tab])

  useEffect(() => {
    if (editingId) {
      document.querySelector('.product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [editingId])

  const loadData = async (t) => {
    setLoading(true)
    try {
      if (t === 'dashboard') { const r = await api.get('/admin/dashboard'); setStats(r.data) }
      if (t === 'products')  { const r = await api.get('/products?limit=100'); setProducts(r.data.products) }
      if (t === 'orders')    { const r = await api.get('/admin/orders'); setOrders(r.data.orders) }
      if (t === 'users')     { const r = await api.get('/admin/users'); setUsers(r.data.users) }
      if (t === 'contacts')  { const r = await api.get('/admin/contacts'); setContacts(r.data.contacts) }
      if (t === 'reviews')   { const r = await api.get('/reviews/admin/all'); setReviews(r.data.reviews) }
    } catch (e) { toast.error('Failed to load data') }
    setLoading(false)
  }

  const deleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete?')) return
    await api.delete(`/admin/products/${id}`)
    toast.success('Product deleted successfully')
    loadData('products')
  }

  const saveProduct = async () => {
    try {
      // Validate required fields
      if (!productForm.name.trim() || !productForm.description.trim() || !productForm.price) {
        toast.error('Please fill in all required fields');
        return;
      }

      const data = {
        name: productForm.name,
        description: productForm.description,
        price: parseFloat(productForm.price),
        salePrice: productForm.salePrice ? parseFloat(productForm.salePrice) : 0,
        category: productForm.category,
        stock: parseFloat(productForm.stock),
        brand: productForm.brand,
        sizes:  productForm.sizes.split(',').map(s => s.trim()).filter(Boolean),
        colors: productForm.colors.split(',').map(c => c.trim()).filter(Boolean),
        featured: productForm.featured,
      }

      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (Array.isArray(data[key])) {
          formData.append(key, JSON.stringify(data[key]));
        } else if (typeof data[key] === 'boolean') {
          formData.append(key, data[key].toString());
        } else {
          formData.append(key, data[key]);
        }
      });
      
      // Only add images if new ones are selected
      if (productForm.images && productForm.images.length > 0) {
        productForm.images.forEach(file => formData.append('images', file));
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editingId) { 
        await api.put(`/admin/products/${editingId}`, formData, config);
        toast.success('Product updated successfully!');
      } else {
        await api.post('/admin/products', formData, config);
        toast.success('Product added successfully!');
      }
      setProductForm({ name:'', description:'', price:'', salePrice:'', category:'clothing', stock:'', brand:'Glamour Store', sizes:'', colors:'', featured:false, images:[] })
      setEditingId(null)
      loadData('products')
    } catch (e) { 
      console.error('Error:', e);
      toast.error(e.response?.data?.message || 'Something went wrong') 
    }
  }

  const updateOrderStatus = async (id, orderStatus) => {
    await api.put(`/admin/orders/${id}/status`, { orderStatus })
    toast.success('Status updated successfully')
    loadData('orders')
  }

  const updatePayment = async (id, paymentStatus) => {
    await api.put(`/admin/orders/${id}/payment`, { paymentStatus })
    toast.success('Payment status updated successfully')
    loadData('orders')
  }

  const TABS = [
    { id:'dashboard', label:'Dashboard' },
    { id:'products',  label:'Products' },
    { id:'orders',    label:'Orders' },
    { id:'users',     label:'Users' },
    { id:'reviews',   label:'Reviews' },
    { id:'contacts',  label:'Messages' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-3xl font-bold text-accent">Admin Panel</h1>
        <Link to="/" className="text-sm text-gray-500 hover:text-primary">← Back to Store</Link>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 mb-6 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors
              ${tab===t.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading && <Loader size="lg" />}

      {/* Dashboard */}
      {!loading && tab === 'dashboard' && stats && (
        <div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label:'Total Users',    val: stats.stats.totalUsers,    icon:<FiUsers />,      color:'bg-blue-50 text-blue-600' },
              { label:'Total Products', val: stats.stats.totalProducts, icon:<FiPackage />,    color:'bg-purple-50 text-purple-600' },
              { label:'Total Orders',   val: stats.stats.totalOrders,   icon:<FiShoppingBag />,color:'bg-orange-50 text-orange-600' },
              { label:'Revenue (Rs.)',  val: stats.stats.totalRevenue.toLocaleString(), icon:<FiDollarSign />, color:'bg-green-50 text-green-600' },
            ].map(s => (
              <div key={s.label} className="card p-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg mb-3 ${s.color}`}>{s.icon}</div>
                <p className="text-2xl font-bold text-accent">{s.val}</p>
                <p className="text-xs text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {stats.lowStock?.length > 0 && (
            <div className="card p-5 mb-6">
              <h3 className="font-semibold text-red-600 mb-3">⚠️ Low Stock Products</h3>
              <div className="space-y-2">
                {stats.lowStock.map(p => (
                  <div key={p._id} className="flex justify-between text-sm">
                    <span className="text-accent">{p.name}</span>
                    <span className="text-red-500 font-bold">{p.stock} left</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card p-5">
            <h3 className="font-semibold text-accent mb-4">Recent Orders</h3>
            <div className="space-y-3">
              {stats.recentOrders?.map(o => (
                <div key={o._id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 font-mono text-xs">{o._id.slice(-8)}</span>
                  <span className="text-gray-600">{o.user?.name}</span>
                  <span className="font-bold text-accent">Rs. {o.totalPrice.toLocaleString()}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[o.orderStatus]}`}>{o.orderStatus}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Products */}
      {!loading && tab === 'products' && (
        <div>
          {/* Add/Edit Form */}
          <div className="card p-6 mb-6 product-form">
            <h3 className="font-semibold text-accent mb-4">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                ['name','Name *','text'],['price','Price (Rs.) *','number'],['salePrice','Sale Price','number'],
                ['stock','Stock *','number'],['brand','Brand','text'],
              ].map(([k,l,t]) => (
                <div key={k}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">{l}</label>
                  <input type={t} value={productForm[k]} onChange={e => setProductForm(f => ({...f, [k]: e.target.value}))} className="input-field text-sm py-2" />
                </div>
              ))}
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Category</label>
                <select value={productForm.category} onChange={e => setProductForm(f => ({...f, category: e.target.value}))} className="input-field text-sm py-2">
                  {['clothing','beauty','hair-care','skin-care','accessories','other'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Sizes (comma separated)</label>
                <input value={productForm.sizes} onChange={e => setProductForm(f => ({...f, sizes: e.target.value}))} className="input-field text-sm py-2" placeholder="S, M, L, XL" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Colors (comma separated)</label>
                <input value={productForm.colors} onChange={e => setProductForm(f => ({...f, colors: e.target.value}))} className="input-field text-sm py-2" placeholder="Red, Blue, Black" />
              </div>
              <div className="flex items-center gap-2 mt-4">
                <input type="checkbox" id="featured" checked={productForm.featured} onChange={e => setProductForm(f => ({...f, featured: e.target.checked}))} />
                <label htmlFor="featured" className="text-sm font-medium text-gray-600">Featured Product</label>
              </div>
            </div>
            <div className="mt-4">
              <label className="text-xs font-medium text-gray-500 mb-1 block">Description *</label>
              <textarea rows={3} value={productForm.description} onChange={e => setProductForm(f => ({...f, description: e.target.value}))} className="input-field text-sm resize-none" />
            </div>
            <div className="mt-4">
              <label className="text-xs font-medium text-gray-500 mb-1 block">Product Images (up to 5)</label>
              {editingId && products.find(p => p._id === editingId)?.images?.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-medium text-gray-500 mb-1">Current Images:</p>
                  <div className="flex gap-2 flex-wrap">
                    {products.find(p => p._id === editingId)?.images?.map((img, i) => (
                      <img key={i} src={img.url} alt="" className="w-16 h-16 rounded-lg object-cover border border-gray-200" />
                    ))}
                  </div>
                </div>
              )}
              <input type="file" multiple accept="image/*" onChange={e => setProductForm(f => ({...f, images: Array.from(e.target.files)}))} className="input-field text-sm" />
              {productForm.images.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1 mt-2">New Images to Upload:</p>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {productForm.images.map((file, i) => (
                      <img key={i} src={URL.createObjectURL(file)} alt="" className="w-16 h-16 rounded-lg object-cover border border-primary" />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={saveProduct} className="btn-primary flex items-center gap-2 text-sm">
                <FiPlus size={14} /> {editingId ? 'Update Product' : 'Add Product'}
              </button>
              {editingId && (
                <button onClick={() => { setEditingId(null); setProductForm({ name:'', description:'', price:'', salePrice:'', category:'clothing', stock:'', brand:'Glamour Store', sizes:'', colors:'', featured:false, images:[] }) }}
                  className="btn-outline text-sm">Cancel</button>
              )}
            </div>
          </div>

          {/* Products table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary">
                  <tr>
                    {['Product','Category','Price','Stock','Featured','Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {products.map(p => (
                    <tr key={p._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.images?.[0]?.url||'/placeholder.jpg'} className="w-10 h-10 rounded-lg object-cover" alt="" />
                          <span className="font-medium text-accent line-clamp-1">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 capitalize">{p.category}</td>
                      <td className="px-4 py-3 font-medium text-primary">Rs. {p.price.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`font-bold ${p.stock <= 5 ? 'text-red-500' : 'text-green-600'}`}>{p.stock}</span>
                      </td>
                      <td className="px-4 py-3">{p.featured ? <FiCheck className="text-green-500" /> : <FiX className="text-gray-300" />}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingId(p._id); setProductForm({ name:p.name, description:p.description, price:p.price, salePrice:p.salePrice||'', category:p.category, stock:p.stock, brand:p.brand||'', sizes:(p.sizes||[]).join(', '), colors:(p.colors||[]).join(', '), featured:p.featured, images:[] }) }}
                            className="text-blue-500 hover:text-blue-700"><FiEdit2 size={15} /></button>
                          <button onClick={() => deleteProduct(p._id)} className="text-red-400 hover:text-red-600"><FiTrash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Orders */}
      {!loading && tab === 'orders' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary">
                <tr>
                  {['Order ID','Customer','Total','Payment','Status','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map(o => (
                  <tr key={o._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{o._id.slice(-8)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-accent">{o.user?.name}</p>
                      <p className="text-xs text-gray-400">{o.user?.phone}</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-primary">Rs. {o.totalPrice.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs">{o.paymentMethod}</p>
                      <select value={o.paymentStatus} onChange={e => updatePayment(o._id, e.target.value)}
                        className="text-xs border rounded px-1 py-0.5 mt-1">
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="failed">Failed</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select value={o.orderStatus} onChange={e => updateOrderStatus(o._id, e.target.value)}
                        className={`text-xs font-semibold px-2 py-1 rounded-full border-0 ${STATUS_COLORS[o.orderStatus]}`}>
                        {['pending','confirmed','processing','shipped','delivered','cancelled'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</p>
                      {o.paymentDetails?.transactionId && (
                        <p className="text-xs text-blue-500 mt-1">TX: {o.paymentDetails.transactionId}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users */}
      {!loading && tab === 'users' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary">
                <tr>{['Name','Email','Phone','Role','Joined','Actions'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-accent">{u.name}</td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3 text-gray-500">{u.phone||'—'}</td>
                    <td className="px-4 py-3">
                      <select value={u.role} onChange={async (e) => {
                        await api.put(`/admin/users/${u._id}/role`, { role: e.target.value })
                        toast.success('User role updated')
                        loadData('users')
                      }} className={`text-xs font-bold px-2 py-1 rounded-full border-0 ${u.role==='admin' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-600'}`}>
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <button onClick={async () => {
                        if (!window.confirm(`Delete user ${u.name}? This cannot be undone.`)) return
                        await api.delete(`/admin/users/${u._id}`)
                        toast.success('User deleted')
                        loadData('users')
                      }} className="text-red-400 hover:text-red-600"><FiTrash2 size={15} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reviews */}
      {!loading && tab === 'reviews' && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-center text-gray-400 py-8">No reviews yet.</p>
          ) : reviews.map(r => (
            <div key={r._id} className="card p-5">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-accent">
                    {r.user?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-accent text-sm">{r.user?.name} <span className="text-xs text-gray-400">({r.user?.email})</span></p>
                    <div className="flex items-center gap-1 mt-0.5">
                      {[1,2,3,4,5].map(s => (
                        <span key={s} className={`text-xs ${s <= r.rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
                      ))}
                    </div>
                  </div>
                </div>
                <button onClick={async () => {
                  if (!window.confirm('Delete this review?')) return
                  await api.delete(`/reviews/${r._id}`)
                  toast.success('Review deleted')
                  loadData('reviews')
                }} className="text-red-400 hover:text-red-600"><FiTrash2 size={15} /></button>
              </div>
              <p className="font-medium text-sm text-accent">{r.title}</p>
              <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
              <div className="flex items-center gap-2 mt-2">
                {r.product && (
                  <div className="flex items-center gap-2 bg-secondary rounded-lg px-2 py-1">
                    <img src={r.product.images?.[0]?.url || '/placeholder.jpg'} className="w-6 h-6 rounded object-cover" alt="" />
                    <span className="text-xs text-gray-500 truncate max-w-[200px]">{r.product.name}</span>
                  </div>
                )}
                <span className="text-xs text-gray-400 ml-auto">{new Date(r.createdAt).toLocaleDateString('en-PK')}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Contacts */}
      {!loading && tab === 'contacts' && (
        <div className="space-y-4">
          {contacts.map(c => (
            <div key={c._id} className="card p-5">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold text-accent">{c.name} <span className="text-xs text-gray-400 ml-1">— {c.email}</span></p>
                  <p className="text-sm font-medium text-primary mt-0.5">{c.subject}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${c.status==='replied'?'bg-green-100 text-green-600':c.status==='read'?'bg-blue-100 text-blue-600':'bg-yellow-100 text-yellow-600'}`}>{c.status}</span>
              </div>
              <p className="text-sm text-gray-600">{c.message}</p>
              {c.reply && (
                <div className="mt-3 rounded-xl bg-green-50 border border-green-100 p-3">
                  <p className="text-xs font-semibold text-green-700 uppercase mb-1">Reply Sent</p>
                  <p className="text-sm text-green-800">{c.reply}</p>
                  {c.replyEmailSent === false && (
                    <p className="text-xs text-amber-700 mt-2">
                      Reply is saved, but email was not delivered. Please check SMTP settings.
                    </p>
                  )}
                </div>
              )}
              {c.status !== 'replied' && (
                <button onClick={async () => {
                  const reply = window.prompt('Write your reply:')
                  if (reply) {
                    const res = await api.put(`/admin/contacts/${c._id}`, { reply })
                    if (res.data?.emailSent) toast.success('Reply sent successfully')
                    else toast.warning('Reply saved, but email delivery failed')
                    loadData('contacts')
                  }
                }} className="mt-3 text-sm text-primary hover:underline">
                  Send Reply →
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminDashboard

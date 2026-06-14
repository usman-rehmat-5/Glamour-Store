import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { createOrder, clearOrderSuccess } from '../redux/slices/orderSlice'
import { clearCart, selectCartTotal } from '../redux/slices/cartSlice'
import { Loader } from '../components/ProductCard'

const PAYMENT_METHODS = [
  { id: 'jazzcash',  label: 'JazzCash',  icon: '📱', num: '03714320584', instructions: 'Open JazzCash app → Send Money → Enter this number' },
  { id: 'easypaisa', label: 'EasyPaisa', icon: '💚', num: '03714320584', instructions: 'Open EasyPaisa app → Send Money → Enter this number' },
  { id: 'bank_transfer', label: 'Bank Transfer',    icon: '🏦', num: 'PK36MEZN0001234567890100', instructions: 'Meezan Bank — Account Title: Glamour Store' },
  { id: 'cod',           label: 'Cash on Delivery', icon: '💵', num: null,                    instructions: 'Pay cash on delivery. Rs. 50 extra COD charges apply.' },
]

const provinces = ['Punjab', 'Sindh', 'KPK', 'Balochistan', 'Islamabad', 'AJK', 'Gilgit Baltistan']

const Checkout = () => {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { items } = useSelector((s) => s.cart)
  const { user }  = useSelector((s) => s.auth)
  const { loading, success, order } = useSelector((s) => s.order)
  const subtotal  = useSelector(selectCartTotal)

  const [step, setStep]           = useState(1)
  const [payMethod, setPayMethod] = useState('jazzcash')
  const [txId, setTxId]           = useState('')
  const [screenshot, setScreenshot] = useState('')
  const [screenshotPreview, setScreenshotPreview] = useState('')
  const [address, setAddress]     = useState({
    name: user?.name || '', phone: user?.phone || '',
    street: '', city: '', province: 'Punjab', zipCode: '',
  })

  const selectedMethod = PAYMENT_METHODS.find(m => m.id === payMethod)
  const shipping       = subtotal >= 2000 ? 0 : (payMethod === 'cod' ? 250 : 200)
  const total          = subtotal + shipping

  useEffect(() => {
    if (success && order) {
      dispatch(clearCart())
      navigate(`/orders/${order._id}`)
      dispatch(clearOrderSuccess())
    }
  }, [success, order, dispatch, navigate])

  const handleOrder = () => {
    const orderItems = items.map(i => ({
      product:  i.product._id,
      name:     i.product.name,
      image:    i.product.images?.[0]?.url,
      price:    i.product.salePrice || i.product.price,
      quantity: i.quantity,
      size:     i.size,
      color:    i.color,
    }))
    dispatch(createOrder({
      orderItems,
      shippingAddress: address,
      paymentMethod: payMethod,
      paymentDetails: { transactionId: txId, screenshot },
      itemsPrice: subtotal,
      shippingPrice: shipping,
      totalPrice: total,
    }))
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-heading text-3xl font-bold text-accent mb-6">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8">
        {['Delivery Address', 'Payment', 'Confirm Order'].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
              ${step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>
              {step > i + 1 ? '✓' : i + 1}
            </div>
            <span className={`text-sm font-medium hidden sm:block ${step === i + 1 ? 'text-primary' : 'text-gray-400'}`}>{s}</span>
            {i < 2 && <div className="w-8 h-0.5 bg-gray-200 mx-1" />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">

          {/* Step 1 — Delivery Address */}
          {step === 1 && (
            <div className="card p-6">
              <h2 className="font-semibold text-accent text-lg mb-5">Delivery Address</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-1 block">Full Name *</label>
                  <input value={address.name} onChange={e => setAddress(a => ({...a, name: e.target.value}))} className="input-field" placeholder="Your full name" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-1 block">Phone Number *</label>
                  <input value={address.phone} onChange={e => setAddress(a => ({...a, phone: e.target.value}))} className="input-field" placeholder="03xx-xxxxxxx" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-600 mb-1 block">Street Address *</label>
                  <input value={address.street} onChange={e => setAddress(a => ({...a, street: e.target.value}))} className="input-field" placeholder="House/Flat no., Street, Area..." />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-1 block">City *</label>
                  <input value={address.city} onChange={e => setAddress(a => ({...a, city: e.target.value}))} className="input-field" placeholder="Lahore, Karachi, Islamabad..." />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-1 block">Province *</label>
                  <select value={address.province} onChange={e => setAddress(a => ({...a, province: e.target.value}))} className="input-field">
                    {provinces.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-1 block">Zip Code</label>
                  <input value={address.zipCode} onChange={e => setAddress(a => ({...a, zipCode: e.target.value}))} className="input-field" placeholder="Optional" />
                </div>
              </div>
              <button
                onClick={() => setStep(2)}
                disabled={!address.name || !address.phone || !address.street || !address.city}
                className="btn-primary mt-6 disabled:opacity-40"
              >
                Continue to Payment →
              </button>
            </div>
          )}

          {/* Step 2 — Payment */}
          {step === 2 && (
            <div className="card p-6">
              <h2 className="font-semibold text-accent text-lg mb-5">Select Payment Method</h2>
              <div className="space-y-3 mb-6">
                {PAYMENT_METHODS.map(m => (
                  <label key={m.id} className={`flex items-start gap-4 p-4 border-2 rounded-xl cursor-pointer transition-colors
                    ${payMethod === m.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="payment" value={m.id} checked={payMethod === m.id} onChange={() => setPayMethod(m.id)} className="mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{m.icon}</span>
                        <span className="font-semibold text-accent">{m.label}</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{m.instructions}</p>
                      {m.num && payMethod === m.id && (
                        <div className="mt-2 bg-secondary rounded-xl p-3">
                          <p className="text-xs text-gray-500 mb-1">Account Number / IBAN:</p>
                          <p className="font-bold text-accent text-sm font-mono">{m.num}</p>
                          <p className="text-xs text-primary mt-1">Amount to send: Rs. {total.toLocaleString()}</p>
                        </div>
                      )}
                    </div>
                  </label>
                ))}
              </div>

              {payMethod !== 'cod' && (
                <div className="mb-4 space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">Transaction ID (after payment)</label>
                    <input value={txId} onChange={e => setTxId(e.target.value)} className="input-field" placeholder="e.g. TXN123456789" />
                    <p className="text-xs text-gray-400 mt-1">Complete the payment first, then enter the transaction ID here</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">Payment Screenshot (optional)</label>
                    <input type="file" accept="image/*" onChange={e => {
                      const file = e.target.files[0]
                      if (file) {
                        setScreenshotPreview(URL.createObjectURL(file))
                        const reader = new FileReader()
                        reader.onload = () => setScreenshot(reader.result)
                        reader.readAsDataURL(file)
                      }
                    }} className="input-field text-sm" />
                    {screenshotPreview && (
                      <img src={screenshotPreview} alt="Payment screenshot" className="mt-2 w-32 h-32 object-cover rounded-xl border" />
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-outline">← Back</button>
                <button onClick={() => setStep(3)} className="btn-primary">Review Order →</button>
              </div>
            </div>
          )}

          {/* Step 3 — Confirm */}
          {step === 3 && (
            <div className="card p-6">
              <h2 className="font-semibold text-accent text-lg mb-5">Confirm Your Order</h2>

              <div className="bg-secondary rounded-2xl p-4 mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Delivery Address</p>
                <p className="text-sm text-accent font-medium">{address.name} — {address.phone}</p>
                <p className="text-sm text-gray-600">{address.street}, {address.city}, {address.province}</p>
              </div>

              <div className="bg-secondary rounded-2xl p-4 mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Payment Method</p>
                <p className="text-sm text-accent font-medium">{selectedMethod?.label}</p>
                {txId && <p className="text-xs text-gray-500 mt-1">Transaction ID: {txId}</p>}
                {screenshotPreview && <img src={screenshotPreview} alt="Screenshot" className="mt-2 w-20 h-20 object-cover rounded-lg border" />}
              </div>

              <div className="space-y-2 mb-6">
                {items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <img src={item.product.images?.[0]?.url || '/placeholder.jpg'} className="w-10 h-10 rounded-lg object-cover" alt="" />
                    <span className="flex-1 text-gray-700 line-clamp-1">{item.product.name}</span>
                    <span className="text-gray-500">×{item.quantity}</span>
                    <span className="font-semibold text-accent">Rs. {((item.product.salePrice || item.product.price) * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-outline">← Back</button>
                <button onClick={handleOrder} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
                  {loading ? <Loader size="sm" /> : '✓ Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <div>
          <div className="card p-5 sticky top-24">
            <h3 className="font-semibold text-accent mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm mb-4">
              {items.map((item, i) => (
                <div key={i} className="flex justify-between text-gray-600">
                  <span className="line-clamp-1 flex-1 mr-2">{item.product.name} ×{item.quantity}</span>
                  <span>Rs. {((item.product.salePrice || item.product.price) * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span><span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-500' : ''}>{shipping === 0 ? 'Free!' : `Rs. ${shipping}`}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-accent border-t pt-2 mt-2">
                <span>Total</span>
                <span className="text-primary">Rs. {total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout

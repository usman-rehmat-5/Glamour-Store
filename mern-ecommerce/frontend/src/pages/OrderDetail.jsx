import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchOrder, submitPaymentProof } from '../redux/slices/orderSlice'
import { Loader } from '../components/ProductCard'

const STATUS_COLORS = {
  pending:    'bg-yellow-100 text-yellow-700',
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
}

const OrderDetail = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { order, loading } = useSelector((s) => s.order)

  useEffect(() => {
    dispatch(fetchOrder(id))
  }, [id, dispatch])

  if (loading) return <Loader size="lg" />
  if (!order) return <div className="text-center py-20 text-gray-400">Order not found</div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-primary mb-6 flex items-center gap-1">
        ← Back
      </button>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-accent mb-1">Order Details</h1>
          <p className="font-mono text-xs text-gray-400">ID: {order._id}</p>
        </div>
        <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${STATUS_COLORS[order.orderStatus]}`}>
          {order.orderStatus.toUpperCase()}
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card p-5">
          <h3 className="font-semibold text-accent text-sm mb-3">Shipping Address</h3>
          <p className="text-sm text-gray-700 font-medium">{order.shippingAddress?.name}</p>
          <p className="text-sm text-gray-500">{order.shippingAddress?.phone}</p>
          <p className="text-sm text-gray-500">{order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.province}</p>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-accent text-sm mb-3">Payment Info</h3>
          <p className="text-sm text-gray-700">{order.paymentMethod}</p>
          <p className="text-sm text-gray-500">Status: <span className="font-medium">{order.paymentStatus}</span></p>
          {order.paymentDetails?.transactionId && (
            <p className="text-xs text-gray-400 mt-1">TX: {order.paymentDetails.transactionId}</p>
          )}
        </div>
      </div>

      <div className="card p-5 mb-8">
        <h3 className="font-semibold text-accent text-sm mb-4">Items ({order.orderItems?.length})</h3>
        <div className="space-y-3">
          {order.orderItems?.map((item, i) => (
            <div key={i} className="flex items-center gap-4 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
              <img src={item.image || '/placeholder.jpg'} alt={item.name} className="w-16 h-16 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-accent text-sm truncate">{item.name}</p>
                <p className="text-xs text-gray-400">
                  Qty: {item.quantity} {item.size && `| Size: ${item.size}`} {item.color && `| Color: ${item.color}`}
                </p>
              </div>
              <p className="font-bold text-primary text-sm">Rs. {(item.price * item.quantity).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5 mb-8">
        <h3 className="font-semibold text-accent text-sm mb-3">Order Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600"><span>Items Total</span><span>Rs. {order.itemsPrice?.toLocaleString()}</span></div>
          <div className="flex justify-between text-gray-600"><span>Shipping</span><span className={order.shippingPrice === 0 ? 'text-green-500' : ''}>{order.shippingPrice === 0 ? 'Free' : `Rs. ${order.shippingPrice}`}</span></div>
          <div className="flex justify-between font-bold text-accent border-t pt-2 mt-2"><span>Total</span><span className="text-primary">Rs. {order.totalPrice?.toLocaleString()}</span></div>
        </div>
      </div>

      {(order.orderStatus === 'pending' || order.orderStatus === 'confirmed') && order.paymentMethod !== 'cod' && (
        <div className="card p-5 border-2 border-primary/20">
          <h3 className="font-semibold text-accent text-sm mb-3">Submit Payment Proof</h3>
          <p className="text-xs text-gray-500 mb-3">If you haven&apos;t paid yet, send payment to the account shown during checkout and enter the details below.</p>
          <PaymentProofForm orderId={order._id} />
        </div>
      )}

      {order.orderStatus === 'delivered' && (
        <div className="text-center py-4 text-green-600 bg-green-50 rounded-2xl">
          <p className="font-semibold">Delivered on {new Date(order.deliveredAt).toLocaleDateString('en-PK')}</p>
        </div>
      )}

      <div className="mt-6">
        <Link to="/profile" className="text-sm text-primary hover:underline">← Back to My Orders</Link>
      </div>
    </div>
  )
}

const PaymentProofForm = ({ orderId }) => {
  const dispatch = useDispatch()
  const [txId, setTxId] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!txId.trim()) return
    dispatch(submitPaymentProof({ id: orderId, data: { transactionId: txId } }))
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <input value={txId} onChange={e => setTxId(e.target.value)} className="input-field flex-1 text-sm" placeholder="Transaction ID" required />
      <button type="submit" className="btn-primary text-sm">Submit</button>
    </form>
  )
}

export default OrderDetail

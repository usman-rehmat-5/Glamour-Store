import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProduct } from '../redux/slices/productSlice'
import { addToCart } from '../redux/slices/cartSlice'
import { Loader, StarRating } from '../components/ProductCard'
import { FiShoppingBag, FiHeart, FiArrowLeft, FiMinus, FiPlus } from 'react-icons/fi'
import api from '../utils/axiosInstance'
import { toast } from 'react-toastify'
import { toggleWishlist } from '../redux/slices/authSlice'

const ProductDetail = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { product, loading } = useSelector((s) => s.product)
  const { user, wishlist } = useSelector((s) => s.auth)

  const [mainImg, setMainImg]   = useState(0)
  const [qty, setQty]           = useState(1)
  const [size, setSize]         = useState('')
  const [color, setColor]       = useState('')
  const [reviews, setReviews]   = useState([])
  const [review, setReview]     = useState({ rating: 5, title: '', comment: '' })
  const isWishlisted = wishlist?.some(w => w === id || w?._id === id)

  useEffect(() => {
    dispatch(fetchProduct(id))
    api.get(`/reviews/${id}`).then(r => setReviews(r.data.reviews))
  }, [id, dispatch])

  if (loading) return <Loader size="lg" />
  if (!product) return <div className="text-center py-20">Product not found</div>

  const price = product.salePrice > 0 ? product.salePrice : product.price

  const handleAddToCart = () => {
    if (product.sizes?.length && !size) { toast.error('Please select a size'); return }
    dispatch(addToCart({ product, quantity: qty, size, color }))
  }

  const handleToggleWishlist = () => {
    if (!user) { toast.error('Please login to add to wishlist'); return }
    dispatch(toggleWishlist(id))
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Please login to write a review'); return }
    try {
      await api.post(`/reviews/${id}`, review)
      toast.success('Review submitted successfully!')
      const r = await api.get(`/reviews/${id}`)
      setReviews(r.data.reviews)
      dispatch(fetchProduct(id))
    } catch (err) { toast.error(err.response?.data?.message) }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-primary mb-6 text-sm">
        <FiArrowLeft /> Go Back
      </button>

      <div className="grid md:grid-cols-2 gap-10 mb-16">
        {/* Images */}
        <div>
          <div className="aspect-square bg-secondary rounded-2xl overflow-hidden mb-3">
            <img src={product.images?.[mainImg]?.url || '/placeholder.jpg'} alt={product.name} className="w-full h-full object-cover" />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setMainImg(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 ${mainImg===i ? 'border-primary' : 'border-transparent'}`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-primary text-sm font-medium uppercase tracking-wide mb-2">{product.brand}</p>
          <h1 className="font-heading text-3xl font-bold text-accent mb-3">{product.name}</h1>

          <div className="flex items-center gap-3 mb-4">
            <StarRating rating={product.ratings} />
            <span className="text-sm text-gray-500">({product.numReviews} reviews)</span>
          </div>

          <div className="mb-4">
            {product.salePrice > 0 ? (
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-primary">Rs. {product.salePrice.toLocaleString()}</span>
                <span className="text-xl text-gray-400 line-through">Rs. {product.price.toLocaleString()}</span>
                <span className="bg-primary/10 text-primary text-sm font-bold px-2 py-0.5 rounded-full">
                  {Math.round((1 - product.salePrice/product.price)*100)}% Off
                </span>
              </div>
            ) : (
              <span className="text-3xl font-bold text-accent">Rs. {product.price.toLocaleString()}</span>
            )}
          </div>

          <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div className="mb-4">
              <p className="font-semibold text-accent text-sm mb-2">Size:</p>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map(s => (
                  <button key={s} onClick={() => setSize(s)}
                    className={`px-4 py-2 rounded-xl border-2 text-sm font-medium transition-colors ${size===s ? 'border-primary bg-primary text-white' : 'border-gray-200 hover:border-primary'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div className="mb-4">
              <p className="font-semibold text-accent text-sm mb-2">Color: <span className="text-primary">{color}</span></p>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map(c => (
                  <button key={c} onClick={() => setColor(c)}
                    className={`px-4 py-2 rounded-xl border-2 text-sm font-medium transition-colors ${color===c ? 'border-primary bg-primary text-white' : 'border-gray-200 hover:border-primary'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <p className="font-semibold text-accent text-sm">Quantity:</p>
            <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setQty(q => Math.max(1, q-1))} className="px-3 py-2 hover:bg-gray-100"><FiMinus size={14} /></button>
              <span className="px-4 py-2 font-bold">{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock, q+1))} className="px-3 py-2 hover:bg-gray-100"><FiPlus size={14} /></button>
            </div>
            <span className="text-sm text-gray-500">({product.stock} available)</span>
          </div>

          <div className="flex gap-3">
            <button onClick={handleAddToCart} disabled={product.stock===0}
              className="btn-primary flex items-center gap-2 flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed">
              <FiShoppingBag /> Add to Cart
            </button>
            <button onClick={handleToggleWishlist} className={`btn-outline w-12 flex items-center justify-center ${isWishlisted ? 'text-red-500 border-red-300' : ''}`}><FiHeart fill={isWishlisted ? 'currentColor' : 'none'} /></button>
          </div>

          <div className="mt-6 p-4 bg-secondary rounded-2xl text-sm text-gray-600 space-y-1">
            <p>✅ Free delivery on orders above Rs. 2000</p>
            <p>🔄 7 day easy returns</p>
            <p>🛡️ 100% genuine product</p>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="border-t border-gray-100 pt-10">
        <h2 className="font-heading text-2xl font-bold text-accent mb-6">Customer Reviews</h2>

        {user && (
          <form onSubmit={handleReview} className="card p-6 mb-8">
            <h3 className="font-semibold text-accent mb-4">Write a Review</h3>
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm font-medium text-gray-600 mb-1 block">Rating</label>
                <select value={review.rating} onChange={e => setReview(r => ({...r, rating: Number(e.target.value)}))} className="input-field">
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{'⭐'.repeat(n)} ({n})</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 mb-1 block">Title</label>
                <input value={review.title} onChange={e => setReview(r => ({...r, title: e.target.value}))} required placeholder="Short title..." className="input-field" />
              </div>
            </div>
            <textarea value={review.comment} onChange={e => setReview(r => ({...r, comment: e.target.value}))} required rows={3} placeholder="Share your experience..." className="input-field mb-4" />
            <button type="submit" className="btn-primary">Submit Review</button>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map(r => (
              <div key={r._id} className="card p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-accent">{r.user?.name}</p>
                    <StarRating rating={r.rating} size={14} />
                  </div>
                  <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString('en-PK')}</span>
                </div>
                <p className="font-medium text-sm text-accent mt-2">{r.title}</p>
                <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductDetail

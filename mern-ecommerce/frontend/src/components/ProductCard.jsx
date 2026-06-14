// ProductCard.jsx
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { addToCart } from '../redux/slices/cartSlice'
import { FiShoppingBag, FiStar } from 'react-icons/fi'

export const ProductCard = ({ product }) => {
  const dispatch = useDispatch()
  const discount = product.salePrice > 0
    ? Math.round((1 - product.salePrice / product.price) * 100)
    : 0

  return (
    <div className="card group overflow-hidden">
      <Link to={`/products/${product._id}`} className="relative block overflow-hidden aspect-square bg-secondary">
        <img
          src={product.images?.[0]?.url || '/placeholder.jpg'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded-full">
            -{discount}%
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">Out of Stock</span>
          </div>
        )}
      </Link>

      <div className="p-4">
        <p className="text-xs text-primary font-medium uppercase tracking-wide mb-1">{product.category}</p>
        <Link to={`/products/${product._id}`}>
          <h3 className="font-semibold text-accent text-sm line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1 mt-1">
          <FiStar className="text-yellow-400 fill-yellow-400" size={12} />
          <span className="text-xs text-gray-500">{product.ratings} ({product.numReviews})</span>
        </div>

        <div className="flex items-center justify-between mt-3">
          <div>
            {product.salePrice > 0 ? (
              <div>
                <span className="font-bold text-primary">Rs. {product.salePrice.toLocaleString()}</span>
                <span className="text-xs text-gray-400 line-through ml-2">Rs. {product.price.toLocaleString()}</span>
              </div>
            ) : (
              <span className="font-bold text-accent">Rs. {product.price.toLocaleString()}</span>
            )}
          </div>
          <button
            disabled={product.stock === 0}
            onClick={() => dispatch(addToCart({ product, quantity: 1 }))}
            className="w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FiShoppingBag size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

// Loader.jsx
export const Loader = ({ size = 'md' }) => {
  const s = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-16 h-16' : 'w-10 h-10'
  return (
    <div className="flex justify-center items-center py-8">
      <div className={`${s} border-4 border-secondary border-t-primary rounded-full animate-spin`} />
    </div>
  )
}

// StarRating.jsx
export const StarRating = ({ rating, size = 16 }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(s => (
      <FiStar
        key={s}
        size={size}
        className={s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
      />
    ))}
  </div>
)

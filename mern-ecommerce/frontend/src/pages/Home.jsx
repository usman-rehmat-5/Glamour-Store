import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchFeatured } from '../redux/slices/productSlice'
import { ProductCard } from '../components/ProductCard'
import { Loader } from '../components/ProductCard'
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw, FiPhone } from 'react-icons/fi'

const categories = [
  { name: 'Clothing',    icon: '👗', path: 'clothing',    bg: 'bg-rose-50' },
  { name: 'Skin Care',   icon: '✨', path: 'skin-care',   bg: 'bg-amber-50' },
  { name: 'Hair Care',   icon: '💆', path: 'hair-care',   bg: 'bg-emerald-50' },
  { name: 'Beauty',      icon: '💄', path: 'beauty',      bg: 'bg-pink-50' },
  { name: 'Accessories', icon: '👜', path: 'accessories', bg: 'bg-purple-50' },
  { name: 'Other',       icon: '🛍️', path: 'other',       bg: 'bg-blue-50' },
]

const features = [
  { icon: <FiTruck />,     title: 'Fast Delivery',     desc: 'Nationwide delivery' },
  { icon: <FiShield />,    title: 'Genuine Products',  desc: '100% authentic items' },
  { icon: <FiRefreshCw />, title: 'Easy Returns',      desc: '7 day return policy' },
  { icon: <FiPhone />,     title: '24/7 Support',      desc: 'Always here to help' },
]

const Home = () => {
  const dispatch = useDispatch()
  const { featured, loading } = useSelector((s) => s.product)

  useEffect(() => { dispatch(fetchFeatured()) }, [dispatch])

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-secondary overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-32 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-primary font-medium uppercase tracking-widest text-sm mb-3">New Collection 2024</p>
            <h1 className="font-heading text-5xl md:text-6xl font-bold text-accent leading-tight mb-6">
              Beauty &<br />
              <span className="text-primary">Fashion</span><br />
              Redefined
            </h1>
            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
              Pakistan's best cream, hair oil, clothing and accessories — all in one place.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary flex items-center gap-2">
                Shop Now <FiArrowRight />
              </Link>
              <Link to="/category/beauty" className="btn-outline">Explore Beauty</Link>
            </div>
          </div>
          <div className="hidden md:flex justify-center">
            <div className="relative w-80 h-80 bg-primary/10 rounded-full flex items-center justify-center">
              <div className="text-9xl">💐</div>
              <div className="absolute top-4 right-4 bg-primary text-white rounded-2xl px-4 py-2 text-sm font-bold shadow-lg">New Arrivals!</div>
              <div className="absolute bottom-8 left-4 bg-white rounded-2xl px-4 py-2 text-sm font-medium shadow-lg text-accent">⭐ 4.9 Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features bar */}
      <section className="bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((f) => (
            <div key={f.title} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary text-lg">{f.icon}</div>
              <div>
                <p className="font-semibold text-accent text-sm">{f.title}</p>
                <p className="text-xs text-gray-500">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-3xl font-bold text-accent">Shop by Category</h2>
          <Link to="/products" className="text-primary text-sm font-medium hover:underline flex items-center gap-1">View all <FiArrowRight size={14} /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((c) => (
            <Link key={c.name} to={`/category/${c.path}`}
              className={`${c.bg} rounded-2xl p-6 text-center hover:scale-105 transition-transform duration-300 group`}>
              <div className="text-4xl mb-3">{c.icon}</div>
              <p className="font-semibold text-accent text-sm group-hover:text-primary transition-colors">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 py-6 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-3xl font-bold text-accent">Featured Products</h2>
          <Link to="/products" className="text-primary text-sm font-medium hover:underline flex items-center gap-1">View all <FiArrowRight size={14} /></Link>
        </div>
        {loading ? <Loader size="lg" /> : featured.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🛍️</p>
            <p>No featured products available</p>
            <Link to="/products" className="btn-primary mt-4 inline-flex">Browse Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featured.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      {/* Banner */}
      <section className="bg-primary text-white py-16 text-center">
        <h2 className="font-heading text-4xl font-bold mb-4">Special Offer!</h2>
        <p className="text-white/80 text-lg mb-8">Get free delivery on orders above Rs. 2000!</p>
        <Link to="/products" className="bg-white text-primary font-bold px-8 py-3 rounded-full hover:bg-secondary transition-colors">
          Shop Now
        </Link>
      </section>
    </div>
  )
}

export default Home

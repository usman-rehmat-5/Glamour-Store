// CategoryPage.jsx
import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchByCategory } from '../redux/slices/productSlice'
import { ProductCard } from '../components/ProductCard'
import { Loader } from '../components/ProductCard'

const CATEGORY_LABELS = {
  'clothing':'Clothing','beauty':'Beauty','hair-care':'Hair Care',
  'skin-care':'Skin Care','accessories':'Accessories','other':'Other Products',
}

export const CategoryPage = () => {
  const { category } = useParams()
  const dispatch = useDispatch()
  const { products, loading } = useSelector((s) => s.product)

  useEffect(() => { dispatch(fetchByCategory(category)) }, [dispatch, category])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-heading text-3xl font-bold text-accent mb-2">{CATEGORY_LABELS[category] || category}</h1>
      <p className="text-gray-500 mb-8">{products.length} products</p>
      {loading ? <Loader size="lg" /> : products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">🛍️</p>
          <p>No products are available in this category yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  )
}

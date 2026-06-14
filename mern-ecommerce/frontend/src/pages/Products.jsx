import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { fetchProducts } from '../redux/slices/productSlice'
import { ProductCard } from '../components/ProductCard'
import { Loader } from '../components/ProductCard'
import { FiFilter, FiX } from 'react-icons/fi'

const CATEGORIES = ['clothing','beauty','hair-care','skin-care','accessories','other']

const Products = () => {
  const dispatch = useDispatch()
  const { products, total, loading } = useSelector((s) => s.product)
  const [params, setParams] = useSearchParams()
  const [showFilter, setShowFilter] = useState(false)
  const [filters, setFilters] = useState({
    keyword:  params.get('keyword') || '',
    category: params.get('category') || '',
    sort:     params.get('sort') || '-createdAt',
    minPrice: '',
    maxPrice: '',
    page:     1,
  })

  useEffect(() => {
    const query = {}
    if (filters.keyword)  query.keyword  = filters.keyword
    if (filters.category) query.category = filters.category
    if (filters.sort)     query.sort     = filters.sort
    if (filters.minPrice) query['price[gte]'] = filters.minPrice
    if (filters.maxPrice) query['price[lte]'] = filters.maxPrice
    query.page = filters.page
    dispatch(fetchProducts(query))
  }, [dispatch, filters])

  const resetFilters = () => setFilters({ keyword:'', category:'', sort:'-createdAt', minPrice:'', maxPrice:'', page:1 })

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-accent">All Products</h1>
          <p className="text-gray-500 text-sm mt-1">{total} products found</p>
        </div>
        <button onClick={() => setShowFilter(!showFilter)} className="flex items-center gap-2 btn-outline text-sm py-2">
          <FiFilter size={16} /> Filters
        </button>
      </div>

      {/* Filters panel */}
      {showFilter && (
        <div className="bg-secondary rounded-2xl p-6 mb-6 grid grid-cols-2 md:grid-cols-5 gap-4">
          <div>
            <label className="text-xs font-semibold text-accent uppercase tracking-wide mb-1 block">Category</label>
            <select value={filters.category} onChange={e => setFilters(f => ({...f, category: e.target.value, page:1}))} className="input-field text-sm py-2">
              <option value="">All</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-accent uppercase tracking-wide mb-1 block">Sort By</label>
            <select value={filters.sort} onChange={e => setFilters(f => ({...f, sort: e.target.value}))} className="input-field text-sm py-2">
              <option value="-createdAt">Newest</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-ratings">Top Rated</option>
              <option value="-sold">Best Selling</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-accent uppercase tracking-wide mb-1 block">Min Price (Rs.)</label>
            <input type="number" value={filters.minPrice} onChange={e => setFilters(f => ({...f, minPrice: e.target.value, page:1}))} placeholder="0" className="input-field text-sm py-2" />
          </div>
          <div>
            <label className="text-xs font-semibold text-accent uppercase tracking-wide mb-1 block">Max Price (Rs.)</label>
            <input type="number" value={filters.maxPrice} onChange={e => setFilters(f => ({...f, maxPrice: e.target.value, page:1}))} placeholder="99999" className="input-field text-sm py-2" />
          </div>
          <div className="flex items-end">
            <button onClick={resetFilters} className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700">
              <FiX size={14} /> Reset
            </button>
          </div>
        </div>
      )}

      {/* Search bar */}
      <div className="mb-6">
        <input
          value={filters.keyword}
          onChange={e => setFilters(f => ({...f, keyword: e.target.value, page:1}))}
          placeholder="Search cream, hair oil, dress..."
          className="input-field max-w-md"
        />
      </div>

      {loading ? <Loader size="lg" /> : products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🔍</p>
          <p className="text-lg">No products found</p>
          <button onClick={resetFilters} className="btn-primary mt-4">Clear Filters</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
          {/* Pagination */}
          <div className="flex justify-center gap-2 mt-10">
            {filters.page > 1 && (
              <button onClick={() => setFilters(f => ({...f, page: f.page-1}))} className="btn-outline py-2 px-4 text-sm">← Previous</button>
            )}
            <span className="py-2 px-4 text-sm text-gray-500">Page {filters.page}</span>
            {products.length === 12 && (
              <button onClick={() => setFilters(f => ({...f, page: f.page+1}))} className="btn-outline py-2 px-4 text-sm">Next →</button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default Products

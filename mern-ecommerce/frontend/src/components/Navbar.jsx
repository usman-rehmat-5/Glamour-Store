import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../redux/slices/authSlice'
import { selectCartCount } from '../redux/slices/cartSlice'
import { FiShoppingBag, FiUser, FiMenu, FiX, FiSearch, FiHeart, FiLogOut } from 'react-icons/fi'

const Navbar = () => {
  const [open, setOpen]     = useState(false)
  const [search, setSearch] = useState('')
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { user }  = useSelector((s) => s.auth)
  const cartCount = useSelector(selectCartCount)

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) { navigate(`/products?keyword=${search}`); setSearch('') }
  }

  const categories = [
    { label: 'Clothing',    path: '/category/clothing' },
    { label: 'Skin Care',   path: '/category/skin-care' },
    { label: 'Hair Care',   path: '/category/hair-care' },
    { label: 'Beauty',      path: '/category/beauty' },
    { label: 'Sale',        path: '/products?salePrice[gt]=0' },
  ]

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-secondary">
      <div className="bg-primary text-white text-center text-xs py-1.5 tracking-wider">
        Free delivery on orders above Rs. 2000 | Nationwide delivery
      </div>

      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="font-heading text-2xl font-bold text-primary shrink-0">
          Glamour<span className="text-accent">Store</span>
        </Link>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cream, hair oil, dress..."
            className="input-field pr-12 text-sm"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary">
            <FiSearch size={18} />
          </button>
        </form>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="hidden md:flex items-center gap-3">
              <Link to="/profile" className="flex items-center gap-1 text-sm font-medium text-accent hover:text-primary transition-colors">
                <FiUser size={18} /> {user.name.split(' ')[0]}
              </Link>
              <Link to="/profile?tab=wishlist" className="text-gray-500 hover:text-primary transition-colors">
                <FiHeart size={18} />
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-xs bg-primary text-white px-3 py-1 rounded-full hover:bg-primary-dark transition-colors">
                  Admin
                </Link>
              )}
              <button onClick={() => dispatch(logout())} className="text-gray-500 hover:text-primary">
                <FiLogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="hidden md:flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors">
              <FiUser size={18} /> Login
            </Link>
          )}

          <Link to="/cart" className="relative text-accent hover:text-primary transition-colors">
            <FiShoppingBag size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </Link>

          <button onClick={() => setOpen(!open)} className="md:hidden text-accent">
            {open ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      <nav className="hidden md:flex border-t border-secondary">
        <div className="max-w-7xl mx-auto px-4 flex gap-8">
          {categories.map((c) => (
            <Link key={c.label} to={c.path}
              className="py-2.5 text-sm font-medium text-accent hover:text-primary border-b-2 border-transparent hover:border-primary transition-all">
              {c.label}
            </Link>
          ))}
          <Link to="/products" className="py-2.5 text-sm font-medium text-accent hover:text-primary border-b-2 border-transparent hover:border-primary transition-all">
            All Products
          </Link>
        </div>
      </nav>

      {open && (
        <div className="md:hidden bg-white border-t border-secondary px-4 pb-4 space-y-3">
          <form onSubmit={handleSearch} className="flex mt-3 relative">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input-field pr-10 text-sm" />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary"><FiSearch size={18} /></button>
          </form>
          {categories.map((c) => (
            <Link key={c.label} to={c.path} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-accent hover:text-primary">
              {c.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/profile" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium">My Profile</Link>
              <Link to="/profile?tab=wishlist" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium">Wishlist</Link>
              {user.role === 'admin' && <Link to="/admin" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-primary">Admin Panel</Link>}
              <button onClick={() => { dispatch(logout()); setOpen(false) }} className="block py-2 text-sm text-red-500">Logout</button>
            </>
          ) : (
            <Link to="/login" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium">Login / Register</Link>
          )}
        </div>
      )}
    </header>
  )
}

export default Navbar

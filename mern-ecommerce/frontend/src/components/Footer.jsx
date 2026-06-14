import { Link } from 'react-router-dom'
import { FiInstagram, FiFacebook, FiTwitter, FiPhone, FiMail, FiMapPin } from 'react-icons/fi'

const Footer = () => (
  <footer className="bg-accent text-white mt-16">
    <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
      <div>
        <h3 className="font-heading text-2xl font-bold text-secondary mb-3">GlamourStore</h3>
        <p className="text-gray-400 text-sm leading-relaxed">
          Pakistan's best fashion and beauty store. Genuine products, fast nationwide delivery.
        </p>
        <div className="flex gap-3 mt-4">
          <a href="#" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><FiInstagram size={16} /></a>
          <a href="#" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><FiFacebook size={16} /></a>
          <a href="#" className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><FiTwitter size={16} /></a>
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-secondary mb-4">Quick Links</h4>
        <ul className="space-y-2 text-sm text-gray-400">
          {[['Home', '/'], ['Products', '/products'], ['Contact', '/contact']].map(([l, p]) => (
            <li key={l}><Link to={p} className="hover:text-secondary transition-colors">{l}</Link></li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="font-semibold text-secondary mb-4">Categories</h4>
        <ul className="space-y-2 text-sm text-gray-400">
          {[['Clothing', 'clothing'], ['Skin Care', 'skin-care'], ['Hair Care', 'hair-care'], ['Beauty', 'beauty'], ['Accessories', 'accessories']].map(([l, c]) => (
            <li key={l}><Link to={`/category/${c}`} className="hover:text-secondary transition-colors">{l}</Link></li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="font-semibold text-secondary mb-4">Contact Us</h4>
        <ul className="space-y-3 text-sm text-gray-400">
          <li className="flex items-center gap-2"><FiPhone size={14} /> 03714320584</li>
          <li className="flex items-center gap-2"><FiMail size={14} /> info@glamourstore.pk</li>
          <li className="flex items-start gap-2"><FiMapPin size={14} className="mt-0.5 shrink-0" /> Lahore, Punjab, Pakistan</li>
        </ul>
        <div className="mt-4">
          <p className="text-xs text-gray-500 mb-2">Payment Methods:</p>
          <div className="flex gap-2 flex-wrap">
            {['JazzCash', 'EasyPaisa', 'NayaPay', 'Bank', 'COD'].map(m => (
              <span key={m} className="text-xs bg-white/10 px-2 py-1 rounded">{m}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
    <div className="border-t border-white/10 text-center py-4 text-xs text-gray-500">
      © 2024 Glamour Store. All rights reserved. Made with ❤️ in Pakistan
    </div>
  </footer>
)

export default Footer

import { useState } from 'react'
import api from '../utils/axiosInstance'
import { toast } from 'react-toastify'
import { FiPhone, FiMail, FiMapPin, FiSend } from 'react-icons/fi'

const Contact = () => {
  const [form, setForm]       = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/contact', form)
      toast.success('Message sent successfully! We will get back to you soon.')
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch {
      toast.error('Failed to send message. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="font-heading text-4xl font-bold text-accent">Contact Us</h1>
        <p className="text-gray-500 mt-3">Have a question? We are here to help!</p>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Info */}
        <div>
          <h2 className="font-heading text-2xl font-bold text-accent mb-6">Get in Touch</h2>
          <div className="space-y-5">
            {[
              { icon: <FiPhone />, title: 'Phone / WhatsApp', val: '03714320584' },
              { icon: <FiMail />,  title: 'Email',            val: 'info@glamourstore.pk' },
              { icon: <FiMapPin />,title: 'Address',          val: 'Lahore, Punjab, Pakistan' },
            ].map(c => (
              <div key={c.title} className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary text-lg shrink-0">{c.icon}</div>
                <div>
                  <p className="font-semibold text-accent">{c.title}</p>
                  <p className="text-gray-500 text-sm mt-0.5">{c.val}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-5 bg-secondary rounded-2xl">
            <h3 className="font-semibold text-accent mb-3">Payment Methods</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>📱 JazzCash: 03714320584</p>
              <p>💚 EasyPaisa: 03714320584</p>
              <p>💙 NayaPay: 03714320584</p>
              <p>🏦 Meezan Bank: PK36MEZN0001234567890100</p>
              <p>💵 Cash on Delivery available</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="card p-6">
          <h2 className="font-semibold text-accent text-lg mb-5">Send a Message</h2>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1 block">Full Name *</label>
              <input required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} className="input-field" placeholder="Your name" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1 block">Phone</label>
              <input value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} className="input-field" placeholder="03xx-xxxxxxx" />
            </div>
          </div>
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-600 mb-1 block">Email *</label>
            <input required type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} className="input-field" placeholder="your@email.com" />
          </div>
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-600 mb-1 block">Subject *</label>
            <select required value={form.subject} onChange={e => setForm(f => ({...f, subject: e.target.value}))} className="input-field">
              <option value="">Select a subject...</option>
              <option>Order Inquiry</option>
              <option>Product Information</option>
              <option>Payment Issue</option>
              <option>Return / Refund</option>
              <option>Other</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-600 mb-1 block">Message *</label>
            <textarea required rows={4} value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))} className="input-field resize-none" placeholder="Write your message here..." />
          </div>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-60">
            <FiSend size={16} /> {loading ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Contact

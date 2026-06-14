import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, register, googleLogin } from '../redux/slices/authSlice'
import { Loader } from '../components/ProductCard'

export const Login = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, loading } = useSelector((s) => s.auth)
  const [form, setForm] = useState({ email: '', password: '' })
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  useEffect(() => { if (user) navigate('/') }, [user, navigate])
  useEffect(() => {
    if (!googleClientId) return
    if (!window.google?.accounts?.id) return

    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: (response) => {
        if (response.credential) dispatch(googleLogin(response.credential))
      },
    })
    window.google.accounts.id.renderButton(
      document.getElementById('google-signin-button'),
      { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: 320 }
    )
  }, [dispatch, googleClientId])

  const handleSubmit = (e) => { e.preventDefault(); dispatch(login(form)) }

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-sm p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl font-bold text-accent">Welcome Back!</h1>
          <p className="text-gray-500 mt-2">Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email Address</label>
            <input type="email" required value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="your@email.com" className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Password</label>
            <input type="password" required value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} placeholder="••••••••" className="input-field" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center flex disabled:opacity-60">
            {loading ? <Loader size="sm" /> : 'Sign In'}
          </button>
          <div className="text-right">
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
          </div>
        </form>
        <div className="my-5 flex items-center gap-3">
          <div className="h-px bg-gray-200 flex-1" />
          <span className="text-xs text-gray-400 uppercase tracking-wider">or</span>
          <div className="h-px bg-gray-200 flex-1" />
        </div>
        <div className="flex justify-center">
          {googleClientId ? (
            <div id="google-signin-button" />
          ) : (
            <p className="text-xs text-gray-400">Google sign-in is not configured yet.</p>
          )}
        </div>
        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary font-semibold hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  )
}

export const Register = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, loading } = useSelector((s) => s.auth)
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })

  useEffect(() => { if (user) navigate('/') }, [user, navigate])

  const handleSubmit = (e) => { e.preventDefault(); dispatch(register(form)) }

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-3xl shadow-sm p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl font-bold text-accent">Create Account</h1>
          <p className="text-gray-500 mt-2">Join Glamour Store today</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name</label>
            <input type="text" required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Your full name" className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Phone Number (Optional)</label>
            <input type="tel" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} placeholder="03xx-xxxxxxx" className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email Address</label>
            <input type="email" required value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="your@email.com" className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Password</label>
            <input type="password" required minLength={6} value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} placeholder="At least 6 characters" className="input-field" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center flex disabled:opacity-60">
            {loading ? <Loader size="sm" /> : 'Create Account'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

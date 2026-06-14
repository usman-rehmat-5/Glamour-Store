import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { resetPassword } from '../redux/slices/authSlice'
import { Loader } from '../components/ProductCard'

const ResetPassword = () => {
  const { token } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector((s) => s.auth)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [done, setDone] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password !== confirm) return
    dispatch(resetPassword({ token, password }))
    setDone(true)
  }

  if (done) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-sm p-8 w-full max-w-md text-center">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="font-heading text-2xl font-bold text-accent mb-3">Password Reset!</h1>
          <p className="text-gray-500 text-sm mb-6">Your password has been successfully reset.</p>
          <Link to="/login" className="btn-primary inline-flex">Sign in with new password</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-sm p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl font-bold text-accent">Set New Password</h1>
          <p className="text-gray-500 mt-2 text-sm">Enter your new password below</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">New Password</label>
            <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Confirm Password</label>
            <input type="password" required minLength={6} value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" className={`input-field ${confirm && password !== confirm ? 'border-red-400' : ''}`} />
            {confirm && password !== confirm && <p className="text-xs text-red-500 mt-1">Passwords do not match</p>}
          </div>
          <button type="submit" disabled={loading || !password || password !== confirm} className="btn-primary w-full justify-center flex disabled:opacity-60">
            {loading ? <Loader size="sm" /> : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ResetPassword

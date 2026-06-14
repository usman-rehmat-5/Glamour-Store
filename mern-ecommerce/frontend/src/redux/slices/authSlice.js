import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../utils/axiosInstance'
import { toast } from 'react-toastify'

const user  = JSON.parse(localStorage.getItem('user')  || 'null')
const token = localStorage.getItem('token') || null

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', data)
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Registration failed') }
})

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', data)
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Login failed') }
})

export const googleLogin = createAsyncThunk('auth/googleLogin', async (idToken, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/google', { idToken })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Google login failed') }
})

export const getMe = createAsyncThunk('auth/getMe', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/auth/me')
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const updateProfile = createAsyncThunk('auth/updateProfile', async (data, { rejectWithValue }) => {
  try {
    const res = await api.put('/auth/profile', data)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const toggleWishlist = createAsyncThunk('auth/toggleWishlist', async (productId, { rejectWithValue }) => {
  try {
    const res = await api.post(`/auth/wishlist/${productId}`)
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const fetchWishlist = createAsyncThunk('auth/fetchWishlist', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/auth/wishlist')
    return res.data.wishlist
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const forgotPassword = createAsyncThunk('auth/forgotPassword', async (email, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/forgot-password', { email })
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const resetPassword = createAsyncThunk('auth/resetPassword', async ({ token, password }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/auth/reset-password/${token}`, { password })
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const deleteAccount = createAsyncThunk('auth/deleteAccount', async (_, { rejectWithValue }) => {
  try {
    const res = await api.delete('/auth/profile')
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: { user, token, loading: false, error: null, wishlist: [], updateSuccess: false },
  reducers: {
    logout: (state) => {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      state.user  = null
      state.token = null
      toast.success('Logged out successfully')
    },
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    const pending  = (state) => { state.loading = true; state.error = null }
    const rejected = (state, action) => { state.loading = false; state.error = action.payload; toast.error(action.payload) }

    builder
      .addCase(register.pending,        pending)
      .addCase(register.fulfilled,      (state, { payload }) => { state.loading = false; state.user = payload.user; state.token = payload.token; toast.success('Account created successfully!') })
      .addCase(register.rejected,       rejected)
      .addCase(login.pending,           pending)
      .addCase(login.fulfilled,         (state, { payload }) => { state.loading = false; state.user = payload.user; state.token = payload.token; toast.success(`Welcome back, ${payload.user.name}!`) })
      .addCase(login.rejected,          rejected)
      .addCase(googleLogin.pending,     pending)
      .addCase(googleLogin.fulfilled,   (state, { payload }) => { state.loading = false; state.user = payload.user; state.token = payload.token; toast.success(`Signed in with Google as ${payload.user.name}`) })
      .addCase(googleLogin.rejected,    rejected)
      .addCase(getMe.fulfilled,         (state, { payload }) => { state.user = payload.user })
      .addCase(updateProfile.pending,   pending)
      .addCase(updateProfile.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload.user; toast.success('Profile updated successfully!') })
      .addCase(updateProfile.rejected,  rejected)
      .addCase(toggleWishlist.fulfilled, (state, { payload }) => { state.wishlist = payload.wishlist })
      .addCase(fetchWishlist.fulfilled, (state, { payload }) => { state.wishlist = payload })
      .addCase(forgotPassword.pending,   pending)
      .addCase(forgotPassword.fulfilled, (state, { payload }) => { state.loading = false; toast.success(payload.message) })
      .addCase(forgotPassword.rejected,  rejected)
      .addCase(resetPassword.pending,    pending)
      .addCase(resetPassword.fulfilled,  (state, { payload }) => { state.loading = false; toast.success(payload.message) })
      .addCase(resetPassword.rejected,   rejected)
  },
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer

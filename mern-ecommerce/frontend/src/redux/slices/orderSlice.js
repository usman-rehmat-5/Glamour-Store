import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../utils/axiosInstance'
import { toast } from 'react-toastify'

export const createOrder = createAsyncThunk('order/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/orders', data)
    return res.data.order
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const fetchMyOrders = createAsyncThunk('order/myOrders', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/orders/my')
    return res.data.orders
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const fetchOrder = createAsyncThunk('order/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/orders/${id}`)
    return res.data.order
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const submitPaymentProof = createAsyncThunk('order/paymentProof', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/orders/${id}/payment`, data)
    return res.data.order
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

const orderSlice = createSlice({
  name: 'order',
  initialState: { orders: [], order: null, loading: false, error: null, success: false },
  reducers: { clearOrderSuccess: (state) => { state.success = false; state.order = null } },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending,          (s) => { s.loading = true })
      .addCase(createOrder.fulfilled,        (s, { payload }) => { s.loading = false; s.order = payload; s.success = true; toast.success('Order placed successfully!') })
      .addCase(createOrder.rejected,         (s, { payload }) => { s.loading = false; s.error = payload; toast.error(payload) })
      .addCase(fetchMyOrders.pending,        (s) => { s.loading = true })
      .addCase(fetchMyOrders.fulfilled,      (s, { payload }) => { s.loading = false; s.orders = payload })
      .addCase(fetchMyOrders.rejected,       (s, { payload }) => { s.loading = false; s.error = payload })
      .addCase(fetchOrder.pending,           (s) => { s.loading = true; s.order = null })
      .addCase(fetchOrder.fulfilled,         (s, { payload }) => { s.loading = false; s.order = payload })
      .addCase(fetchOrder.rejected,          (s, { payload }) => { s.loading = false; s.error = payload })
      .addCase(submitPaymentProof.pending,   (s) => { s.loading = true })
      .addCase(submitPaymentProof.fulfilled, (s, { payload }) => { s.loading = false; s.order = payload; toast.success('Payment proof submitted successfully!') })
      .addCase(submitPaymentProof.rejected,  (s, { payload }) => { s.loading = false; s.error = payload; toast.error(payload) })
  },
})

export const { clearOrderSuccess } = orderSlice.actions
export default orderSlice.reducer

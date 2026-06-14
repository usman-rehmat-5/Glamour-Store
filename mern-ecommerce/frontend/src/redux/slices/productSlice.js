import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../utils/axiosInstance'

export const fetchProducts = createAsyncThunk('product/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString()
    const res = await api.get(`/products?${query}`)
    return res.data
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const fetchFeatured = createAsyncThunk('product/featured', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/products/featured')
    return res.data.products
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const fetchProduct = createAsyncThunk('product/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/products/${id}`)
    return res.data.product
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const fetchByCategory = createAsyncThunk('product/byCategory', async (cat, { rejectWithValue }) => {
  try {
    const res = await api.get(`/products/category/${cat}`)
    return res.data.products
  } catch (err) { return rejectWithValue(err.response?.data?.message) }
})

const productSlice = createSlice({
  name: 'product',
  initialState: {
    products: [], featured: [], product: null,
    total: 0, loading: false, error: null,
  },
  reducers: { clearProduct: (state) => { state.product = null } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending,    (s) => { s.loading = true })
      .addCase(fetchProducts.fulfilled,  (s, { payload }) => { s.loading = false; s.products = payload.products; s.total = payload.totalProducts })
      .addCase(fetchProducts.rejected,   (s, { payload }) => { s.loading = false; s.error = payload })
      .addCase(fetchFeatured.pending,    (s) => { s.loading = true })
      .addCase(fetchFeatured.fulfilled,  (s, { payload }) => { s.loading = false; s.featured = payload })
      .addCase(fetchFeatured.rejected,   (s, { payload }) => { s.loading = false; s.error = payload })
      .addCase(fetchProduct.pending,     (s) => { s.loading = true; s.product = null })
      .addCase(fetchProduct.fulfilled,   (s, { payload }) => { s.loading = false; s.product = payload })
      .addCase(fetchProduct.rejected,    (s, { payload }) => { s.loading = false; s.error = payload })
      .addCase(fetchByCategory.pending,  (s) => { s.loading = true; s.products = [] })
      .addCase(fetchByCategory.fulfilled,(s, { payload }) => { s.loading = false; s.products = payload })
      .addCase(fetchByCategory.rejected, (s, { payload }) => { s.loading = false; s.error = payload })
  },
})

export const { clearProduct } = productSlice.actions
export default productSlice.reducer

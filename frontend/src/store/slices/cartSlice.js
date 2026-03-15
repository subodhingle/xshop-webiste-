import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../lib/api';

export const fetchCart   = createAsyncThunk('cart/fetch',  async (_, { rejectWithValue }) => {
  try { return (await api.get('/cart')).data; } catch (e) { return rejectWithValue(e.message); }
});
export const addToCart   = createAsyncThunk('cart/add',    async (item, { rejectWithValue }) => {
  try { return (await api.post('/cart/items', item)).data; } catch (e) { return rejectWithValue(e.message); }
});
export const updateItem  = createAsyncThunk('cart/update', async ({ productId, quantity }, { rejectWithValue }) => {
  try { return (await api.put(`/cart/items/${productId}`, { quantity })).data; } catch (e) { return rejectWithValue(e.message); }
});
export const removeItem  = createAsyncThunk('cart/remove', async (productId, { rejectWithValue }) => {
  try { return (await api.delete(`/cart/items/${productId}`)).data; } catch (e) { return rejectWithValue(e.message); }
});
export const applyCoupon = createAsyncThunk('cart/coupon', async (code, { rejectWithValue }) => {
  try {
    const data = (await api.post('/cart/coupon', { code })).data;
    if (data.error) return rejectWithValue(data.error);
    return data;
  } catch (e) { return rejectWithValue(e.message); }
});

const emptyCart = { items: [], subtotal: 0, discount: 0, total: 0, coupon: null };

const setCart = (s, a) => {
  const p = a.payload;
  s.items    = p.items    ?? s.items;
  s.subtotal = p.subtotal ?? s.subtotal;
  s.total    = p.total    ?? s.subtotal;
  s.discount = p.discount ?? 0;
  s.coupon   = p.coupon   ?? s.coupon;
  s.loading  = false;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: { ...emptyCart, loading: false },
  reducers: {
    resetCart: s => { Object.assign(s, emptyCart); s.loading = false; }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCart.fulfilled,   setCart)
      .addCase(addToCart.fulfilled,   setCart)
      .addCase(updateItem.fulfilled,  setCart)
      .addCase(removeItem.fulfilled,  setCart)
      .addCase(applyCoupon.fulfilled, setCart)
      .addMatcher(a => a.type.startsWith('cart/') && a.type.endsWith('/pending'),   s => { s.loading = true; })
      .addMatcher(a => a.type.startsWith('cart/') && a.type.endsWith('/rejected'),  s => { s.loading = false; });
  }
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;

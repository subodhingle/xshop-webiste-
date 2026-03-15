import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../lib/api';

export const login = createAsyncThunk('auth/login', async (creds, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', creds);
    if (data.user?.role !== 'admin') return rejectWithValue('Admin access required');
    localStorage.setItem('admin_token', data.accessToken);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || err.message || 'Login failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: localStorage.getItem('admin_token'), loading: false, error: null },
  reducers: {
    logout(state) { state.user = null; state.token = null; localStorage.removeItem('admin_token'); }
  },
  extraReducers: b => {
    b.addCase(login.pending,   s => { s.loading = true; s.error = null; })
     .addCase(login.fulfilled, (s, a) => { s.loading = false; s.token = a.payload.accessToken; s.user = a.payload.user; })
     .addCase(login.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });
  }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

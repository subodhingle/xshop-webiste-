import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../lib/api';

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('token', data.accessToken);
    if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Login failed');
  }
});

export const register = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', userData);
    localStorage.setItem('token', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Registration failed');
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: localStorage.getItem('token'),
    loading: false,
    error: null
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    },
    clearError(state) { state.error = null; }
  },
  extraReducers: builder => {
    builder
      .addCase(login.pending,    s => { s.loading = true; s.error = null; })
      .addCase(login.fulfilled,  (s, a) => { s.loading = false; s.token = a.payload.accessToken; s.user = a.payload.user; })
      .addCase(login.rejected,   (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(register.pending,   s => { s.loading = true; s.error = null; })
      .addCase(register.fulfilled, (s, a) => { s.loading = false; s.token = a.payload.accessToken; s.user = a.payload.user; })
      .addCase(register.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchMe.fulfilled,  (s, a) => { s.user = a.payload; });
  }
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;

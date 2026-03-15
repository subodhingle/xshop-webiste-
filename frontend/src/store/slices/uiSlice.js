import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { cartOpen: false, chatOpen: false, searchOpen: false },
  reducers: {
    toggleCart:   s => { s.cartOpen = !s.cartOpen; },
    toggleChat:   s => { s.chatOpen = !s.chatOpen; },
    toggleSearch: s => { s.searchOpen = !s.searchOpen; },
    closeAll:     s => { s.cartOpen = false; s.chatOpen = false; s.searchOpen = false; }
  }
});

export const { toggleCart, toggleChat, toggleSearch, closeAll } = uiSlice.actions;
export default uiSlice.reducer;

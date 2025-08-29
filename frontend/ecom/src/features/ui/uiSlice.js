import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  modals: {
    login: false,
    register: false,
    forgotPassword: false,
  },
  notifications: [],
  loading: {
    global: false,
  },
  filters: {
    category: 'all',
    search: '',
    sort: 'newest',
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openModal: (state, action) => {
      state.modals[action.payload] = true;
    },
    closeModal: (state, action) => {
      state.modals[action.payload] = false;
    },
    showNotification: (state, action) => {
      const notification = {
        id: Date.now(),
        ...action.payload,
      };
      state.notifications.push(notification);
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        notification => notification.id !== action.payload
      );
    },
    setGlobalLoading: (state, action) => {
      state.loading.global = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = {
        category: 'all',
        search: '',
        sort: 'newest',
      };
    },
  },
});

export const {
  openModal,
  closeModal,
  showNotification,
  removeNotification,
  setGlobalLoading,
  setFilters,
  resetFilters,
} = uiSlice.actions;

// Selectors
export const selectModalState = (modalName) => (state) => state.ui.modals[modalName];
export const selectNotifications = (state) => state.ui.notifications;
export const selectGlobalLoading = (state) => state.ui.loading.global;
export const selectFilters = (state) => state.ui.filters;

export default uiSlice.reducer;
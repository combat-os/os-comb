import create from 'zustand';

const useAppStore = create((set) => ({
  user: null,
  token: '',
  toast: null,
  toastQueue: [],
  historyRows: [],
  historyLoading: false,
  historyFilter: { status: 'ALL', date: '' },
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setToast: (toast) => set({ toast }),
  setToastQueue: (toastQueue) => set({ toastQueue }),
  setHistoryRows: (historyRows) => set({ historyRows }),
  setHistoryLoading: (historyLoading) => set({ historyLoading }),
  setHistoryFilter: (historyFilter) => set({ historyFilter }),
}));

export default useAppStore;

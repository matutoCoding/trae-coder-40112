import { create } from 'zustand';

export type MessageType = 'success' | 'error' | 'warning' | 'info';

export interface AppMessage {
  id: string;
  type: MessageType;
  content: string;
  duration?: number;
}

interface AppState {
  loading: boolean;
  loadingText: string;
  collapsed: boolean;
  messages: AppMessage[];
  setLoading: (loading: boolean, text?: string) => void;
  toggleCollapsed: () => void;
  setCollapsed: (collapsed: boolean) => void;
  showMessage: (type: MessageType, content: string, duration?: number) => void;
  removeMessage: (id: string) => void;
  clearMessages: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  loading: false,
  loadingText: '加载中...',
  collapsed: false,
  messages: [],
  setLoading: (loading, text = '加载中...') =>
    set({
      loading,
      loadingText: text,
    }),
  toggleCollapsed: () =>
    set((state) => ({
      collapsed: !state.collapsed,
    })),
  setCollapsed: (collapsed) =>
    set({
      collapsed,
    }),
  showMessage: (type, content, duration = 3000) => {
    const id = Date.now().toString();
    const message: AppMessage = { id, type, content, duration };
    set((state) => ({
      messages: [...state.messages, message],
    }));
    if (duration > 0) {
      setTimeout(() => {
        get().removeMessage(id);
      }, duration);
    }
  },
  removeMessage: (id) =>
    set((state) => ({
      messages: state.messages.filter((msg) => msg.id !== id),
    })),
  clearMessages: () =>
    set({
      messages: [],
    }),
}));

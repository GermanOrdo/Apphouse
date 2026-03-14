import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type User = {
  id: string;
  name: string;
};

export type Category = {
  id: string;
  name: string;
  color: string;
  order: number;
  createdAt: number;
};

export type Item = {
  id: string;
  text: string;
  categoryId: string;
  completed: boolean;
  createdBy: string;
  timestamp: number;
};

export type MessageType = 'chat' | 'system' | 'confirmation';

export type Message = {
  id: string;
  text: string;
  userId: string; // 'system' for system messages
  timestamp: number;
  type: MessageType;
  categoryId?: string; 
};

type AppState = {
  users: User[];
  categories: Category[];
  items: Item[];
  messages: Message[];
  activeUserId: string;
  
  // Actions
  setActiveUser: (id: string) => void;
  updateUser: (id: string, name: string) => void;
  
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
  
  addCategory: (name: string, color?: string) => Category;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  reorderCategories: (categories: Category[]) => void;
  
  addItem: (text: string, categoryId: string, createdBy: string) => void;
  toggleItem: (id: string) => void;
  deleteItem: (id: string) => void;
  clearCategoryItems: (categoryId: string) => void;
  
  resetStore: () => void;
};

export const CATEGORY_COLORS = [
  { name: 'blue', value: '#3B82F6' },
  { name: 'green', value: '#10B981' },
  { name: 'red', value: '#EF4444' },
  { name: 'purple', value: '#8B5CF6' },
  { name: 'orange', value: '#F97316' },
  { name: 'pink', value: '#EC4899' },
  { name: 'teal', value: '#14B8A6' },
  { name: 'yellow', value: '#F59E0B' },
  { name: 'indigo', value: '#6366F1' },
];

const generateId = () => Math.random().toString(36).substring(2, 9);

const INITIAL_STATE = {
  users: [
    { id: 'u1', name: 'Usuario 1' },
    { id: 'u2', name: 'Usuario 2' },
  ],
  categories: [
    { id: 'c1', name: 'supermercado', color: '#3B82F6', order: 0, createdAt: Date.now() },
    { id: 'c2', name: 'tareasdecasa', color: '#10B981', order: 1, createdAt: Date.now() },
  ],
  items: [],
  messages: [
    {
      id: 'm1',
      text: '¡Bienvenidos! Escribe @supermercado leche para añadir un item a una lista automáticamente.',
      userId: 'system',
      timestamp: Date.now(),
      type: 'system' as MessageType,
    }
  ],
  activeUserId: 'u1',
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      setActiveUser: (id) => set({ activeUserId: id }),
      
      updateUser: (id, name) => set((state) => ({
        users: state.users.map(u => u.id === id ? { ...u, name } : u)
      })),

      addMessage: (msg) => set((state) => ({
        messages: [...state.messages, { ...msg, id: generateId(), timestamp: Date.now() }]
      })),
      
      clearMessages: () => set({ messages: [] }),

      addCategory: (name, color) => {
        const state = get();
        const existing = state.categories.find(c => c.name.toLowerCase() === name.toLowerCase());
        if (existing) return existing;

        const newCategory: Category = {
          id: generateId(),
          name: name.toLowerCase(),
          color: color || CATEGORY_COLORS[state.categories.length % CATEGORY_COLORS.length].value,
          order: state.categories.length,
          createdAt: Date.now()
        };
        set({ categories: [...state.categories, newCategory] });
        return newCategory;
      },

      updateCategory: (id, updates) => set((state) => ({
        categories: state.categories.map(c => c.id === id ? { ...c, ...updates } : c)
      })),

      deleteCategory: (id) => set((state) => ({
        categories: state.categories.filter(c => c.id !== id),
        items: state.items.filter(i => i.categoryId !== id)
      })),

      reorderCategories: (categories) => set({ categories }),

      addItem: (text, categoryId, createdBy) => set((state) => ({
        items: [...state.items, {
          id: generateId(),
          text,
          categoryId,
          completed: false,
          createdBy,
          timestamp: Date.now()
        }]
      })),

      toggleItem: (id) => set((state) => ({
        items: state.items.map(i => i.id === id ? { ...i, completed: !i.completed } : i)
      })),

      deleteItem: (id) => set((state) => ({
        items: state.items.filter(i => i.id !== id)
      })),
      
      clearCategoryItems: (categoryId) => set((state) => ({
        items: state.items.filter(i => i.categoryId !== categoryId)
      })),

      resetStore: () => set(INITIAL_STATE)
    }),
    {
      name: 'household-chat-storage',
    }
  )
);

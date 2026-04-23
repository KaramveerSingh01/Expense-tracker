import { create } from "zustand";
import api from "@/lib/axios";

export interface Category {
  _id: string;
  userId: string;
  name: string;
  icon: string;
  color: string;
}

export interface Transaction {
  _id: string;
  userId: string;
  categoryId: string;
  amount: number;
  type: "income" | "expense";
  description: string;
  date: string;
  createdAt: string;
  category?: Category;
}

interface TransactionStore {
  transactions: Transaction[];
  categories: Category[];
  total: number;
  loading: boolean;
  categoriesLoading: boolean;

  fetchTransactions: (params?: Record<string, string>) => Promise<void>;
  addTransaction: (data: Partial<Transaction>) => Promise<void>;
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  fetchCategories: () => Promise<void>;
}

export const useTransactionStore = create<TransactionStore>((set, get) => ({
  transactions: [],
  categories: [],
  total: 0,
  loading: false,
  categoriesLoading: false,

  fetchTransactions: async (params = {}) => {
    set({ loading: true });
    try {
      const queryString = new URLSearchParams(params).toString();
      const { data } = await api.get(`/transactions?${queryString}`);
      set({
        transactions: data.transactions,
        total: data.total,
        loading: false,
      });
    } catch (error) {
      console.error("Fetch transactions error:", error);
      set({ loading: false });
    }
  },

  addTransaction: async (transactionData) => {
    try {
      const { data } = await api.post("/transactions", transactionData);
      set((state) => ({
        transactions: [data, ...state.transactions],
        total: state.total + 1,
      }));
    } catch (error) {
      console.error("Add transaction error:", error);
      throw error;
    }
  },

  updateTransaction: async (id, transactionData) => {
    try {
      const { data } = await api.put(`/transactions/${id}`, transactionData);
      set((state) => ({
        transactions: state.transactions.map((t) =>
          t._id === id ? { ...t, ...data } : t
        ),
      }));
    } catch (error) {
      console.error("Update transaction error:", error);
      throw error;
    }
  },

  deleteTransaction: async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      set((state) => ({
        transactions: state.transactions.filter((t) => t._id !== id),
        total: state.total - 1,
      }));
    } catch (error) {
      console.error("Delete transaction error:", error);
      throw error;
    }
  },

  fetchCategories: async () => {
    set({ categoriesLoading: true });
    try {
      const { data } = await api.get("/categories");
      set({ categories: data, categoriesLoading: false });
    } catch (error) {
      console.error("Fetch categories error:", error);
      set({ categoriesLoading: false });
    }
  },
}));


import { User, BankAccount, Transaction } from "../types";

// Note: In a real production app, you would replace this with actual firebase/auth and firebase/firestore calls.
// This mock service simulates the required Firebase behaviors for the assignment while ensuring immediate functionality.

const STORAGE_KEYS = {
  USERS: 'finance_users',
  ACCOUNTS: 'finance_accounts',
  TRANSACTIONS: 'finance_transactions',
  SESSION: 'finance_current_user'
};

const getFromStorage = <T,>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const saveToStorage = <T,>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const authService = {
  register: async (email: string, password: string, name: string): Promise<User> => {
    const users = getFromStorage<User & { password: string }>(STORAGE_KEYS.USERS);
    if (users.some(u => u.email === email)) throw new Error("Email already exists");
    
    const newUser = { id: Math.random().toString(36).substr(2, 9), email, name, password };
    users.push(newUser);
    saveToStorage(STORAGE_KEYS.USERS, users);
    
    const { password: _, ...userWithoutPassword } = newUser;
    saveToStorage(STORAGE_KEYS.SESSION, userWithoutPassword);
    return userWithoutPassword;
  },

  login: async (email: string, password: string): Promise<User> => {
    const users = getFromStorage<User & { password: string }>(STORAGE_KEYS.USERS);
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) throw new Error("Invalid credentials");
    
    const { password: _, ...userWithoutPassword } = user;
    saveToStorage(STORAGE_KEYS.SESSION, userWithoutPassword);
    return userWithoutPassword;
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  getCurrentUser: (): User | null => {
    const session = localStorage.getItem(STORAGE_KEYS.SESSION);
    return session ? JSON.parse(session) : null;
  }
};

export const firestoreService = {
  // Accounts
  getAccounts: async (userId: string): Promise<BankAccount[]> => {
    return getFromStorage<BankAccount>(STORAGE_KEYS.ACCOUNTS).filter(a => a.userId === userId);
  },

  addAccount: async (account: Omit<BankAccount, 'id' | 'createdAt'>): Promise<BankAccount> => {
    const accounts = getFromStorage<BankAccount>(STORAGE_KEYS.ACCOUNTS);
    const newAccount = { ...account, id: Math.random().toString(36).substr(2, 9), createdAt: Date.now() };
    accounts.push(newAccount);
    saveToStorage(STORAGE_KEYS.ACCOUNTS, accounts);
    return newAccount;
  },

  updateAccount: async (id: string, updates: Partial<BankAccount>): Promise<void> => {
    const accounts = getFromStorage<BankAccount>(STORAGE_KEYS.ACCOUNTS);
    const index = accounts.findIndex(a => a.id === id);
    if (index !== -1) {
      accounts[index] = { ...accounts[index], ...updates };
      saveToStorage(STORAGE_KEYS.ACCOUNTS, accounts);
    }
  },

  deleteAccount: async (id: string): Promise<void> => {
    const accounts = getFromStorage<BankAccount>(STORAGE_KEYS.ACCOUNTS);
    const filtered = accounts.filter(a => a.id !== id);
    saveToStorage(STORAGE_KEYS.ACCOUNTS, filtered);
    
    // Also delete linked transactions
    const transactions = getFromStorage<Transaction>(STORAGE_KEYS.TRANSACTIONS);
    const filteredTx = transactions.filter(t => t.accountId !== id);
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, filteredTx);
  },

  // Transactions
  getTransactions: async (userId: string): Promise<Transaction[]> => {
    return getFromStorage<Transaction>(STORAGE_KEYS.TRANSACTIONS).filter(t => t.userId === userId);
  },

  addTransaction: async (tx: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction> => {
    const transactions = getFromStorage<Transaction>(STORAGE_KEYS.TRANSACTIONS);
    const newTx = { ...tx, id: Math.random().toString(36).substr(2, 9), createdAt: Date.now() };
    transactions.push(newTx);
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);

    // Update bank balance
    const accounts = getFromStorage<BankAccount>(STORAGE_KEYS.ACCOUNTS);
    const accountIndex = accounts.findIndex(a => a.id === tx.accountId);
    if (accountIndex !== -1) {
      const amount = tx.type === 'INCOME' ? tx.amount : -tx.amount;
      accounts[accountIndex].balance += amount;
      saveToStorage(STORAGE_KEYS.ACCOUNTS, accounts);
    }

    return newTx;
  },

  deleteTransaction: async (id: string): Promise<void> => {
    const transactions = getFromStorage<Transaction>(STORAGE_KEYS.TRANSACTIONS);
    const txToDelete = transactions.find(t => t.id === id);
    if (!txToDelete) return;

    // Revert bank balance
    const accounts = getFromStorage<BankAccount>(STORAGE_KEYS.ACCOUNTS);
    const accountIndex = accounts.findIndex(a => a.id === txToDelete.accountId);
    if (accountIndex !== -1) {
      const amount = txToDelete.type === 'INCOME' ? -txToDelete.amount : txToDelete.amount;
      accounts[accountIndex].balance += amount;
      saveToStorage(STORAGE_KEYS.ACCOUNTS, accounts);
    }

    const filtered = transactions.filter(t => t.id !== id);
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, filtered);
  }
};

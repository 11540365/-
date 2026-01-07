
export type TransactionType = 'INCOME' | 'EXPENSE';

export interface BankAccount {
  id: string;
  name: string;
  bankName: string;
  balance: number;
  userId: string;
  createdAt: number;
}

export interface Transaction {
  id: string;
  accountId: string;
  userId: string;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  date: string;
  createdAt: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export enum Category {
  FOOD = '飲食',
  TRANSPORT = '交通',
  HOUSING = '居住',
  ENTERTAINMENT = '娛樂',
  SHOPPING = '購物',
  MEDICAL = '醫療',
  SALARY = '薪資',
  INVESTMENT = '投資',
  OTHER = '其他'
}

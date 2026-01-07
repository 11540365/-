
import React, { useState, useEffect } from 'react';
import { User, BankAccount, Transaction } from './types';
import { authService, firestoreService } from './services/dataService';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Accounts from './components/Accounts';
import Transactions from './components/Transactions';
import Reports from './components/Reports';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(authService.getCurrentUser());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'accounts' | 'transactions' | 'reports'>('dashboard');
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser]);

  const loadData = async () => {
    if (!currentUser) return;
    setIsLoading(true);
    try {
      const [accs, txs] = await Promise.all([
        firestoreService.getAccounts(currentUser.id),
        firestoreService.getTransactions(currentUser.id)
      ]);
      setAccounts(accs);
      setTransactions(txs);
    } catch (err) {
      console.error("Failed to load data", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setAccounts([]);
    setTransactions([]);
  };

  if (!currentUser) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard accounts={accounts} transactions={transactions} />;
      case 'accounts':
        return <Accounts accounts={accounts} onRefresh={loadData} userId={currentUser.id} />;
      case 'transactions':
        return <Transactions transactions={transactions} accounts={accounts} onRefresh={loadData} userId={currentUser.id} />;
      case 'reports':
        return <Reports transactions={transactions} accounts={accounts} />;
      default:
        return <Dashboard accounts={accounts} transactions={transactions} />;
    }
  };

  return (
    <Layout 
      user={currentUser} 
      activeTab={activeTab} 
      onTabChange={setActiveTab} 
      onLogout={handleLogout}
    >
      {isLoading ? (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
        </div>
      ) : (
        renderContent()
      )}
    </Layout>
  );
};

export default App;

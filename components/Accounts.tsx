
import React, { useState } from 'react';
import { BankAccount } from '../types';
import { firestoreService } from '../services/dataService';
import { Plus, Trash2, Edit2, Wallet, CreditCard } from 'lucide-react';

interface AccountsProps {
  accounts: BankAccount[];
  onRefresh: () => void;
  userId: string;
}

const Accounts: React.FC<AccountsProps> = ({ accounts, onRefresh, userId }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [name, setName] = useState('');
  const [bankName, setBankName] = useState('');
  const [balance, setBalance] = useState('');

  const resetForm = () => {
    setName('');
    setBankName('');
    setBalance('');
    setEditingAccount(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAccount) {
      await firestoreService.updateAccount(editingAccount.id, { name, bankName });
    } else {
      await firestoreService.addAccount({
        name,
        bankName,
        balance: parseFloat(balance),
        userId
      });
    }
    onRefresh();
    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm('確定要刪除此帳戶嗎？所有相關交易紀錄也將被刪除。')) {
      await firestoreService.deleteAccount(id);
      onRefresh();
    }
  };

  const openEdit = (acc: BankAccount) => {
    setEditingAccount(acc);
    setName(acc.name);
    setBankName(acc.bankName);
    setBalance(acc.balance.toString());
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">管理帳戶</h2>
          <p className="text-slate-500">管理您的銀行、信用卡或現金錢包</p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-emerald-200"
        >
          <Plus size={20} />
          <span>新增帳戶</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((acc) => (
          <div key={acc.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden group hover:border-emerald-300 transition-all">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-emerald-50 text-slate-400 group-hover:text-emerald-500 transition-colors">
                  <CreditCard size={24} />
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(acc)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(acc.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-400"><Trash2 size={16} /></button>
                </div>
              </div>
              <p className="text-slate-400 text-sm font-medium">{acc.bankName}</p>
              <h3 className="text-xl font-bold text-slate-800 mb-1">{acc.name}</h3>
              <p className="text-2xl font-bold text-slate-900 mt-4">
                ${acc.balance.toLocaleString()} <span className="text-sm font-normal text-slate-400">TWD</span>
              </p>
            </div>
          </div>
        ))}
        {accounts.length === 0 && (
          <div className="col-span-full border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400">
            <Wallet size={48} className="mx-auto mb-4 opacity-10" />
            <p>尚未建立任何銀行帳戶，點擊右上角新增。</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-bold mb-6">{editingAccount ? '編輯帳戶' : '新增銀行帳戶'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">帳戶名稱</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="如：個人主帳戶"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">銀行名稱</label>
                <input 
                  type="text" 
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="如：國泰世華"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              {!editingAccount && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">初始餘額</label>
                  <input 
                    type="number" 
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              )}
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-medium shadow-lg shadow-emerald-200"
                >
                  {editingAccount ? '更新' : '建立'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounts;


import React, { useState } from 'react';
import { User } from '../types';
import { authService } from '../services/dataService';
import { Mail, Lock, User as UserIcon, LogIn, TrendingUp, AlertCircle } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let user: User;
      if (isLogin) {
        user = await authService.login(email, password);
      } else {
        user = await authService.register(email, password, name);
      }
      onAuthSuccess(user);
    } catch (err: any) {
      setError(err.message || '發生錯誤，請稍後再試');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Visual side */}
      <div className="hidden md:flex md:w-1/2 bg-emerald-600 p-12 flex-col justify-between items-start text-white relative overflow-hidden">
        <div className="z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="bg-white/20 backdrop-blur-md p-2 rounded-xl">
              <TrendingUp size={32} />
            </div>
            <span className="text-2xl font-bold tracking-tight">Gemini Finance Master</span>
          </div>
          <h1 className="text-5xl font-extrabold leading-tight mb-6">
            掌握財富，<br />
            由智能 AI 為您領航。
          </h1>
          <p className="text-emerald-100 text-lg max-w-md">
            整合銀行帳戶、分類開銷記錄，並透過 Google Gemini 獲取量身打造的理財建議。
          </p>
        </div>
        
        <div className="z-10 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
          <p className="text-sm italic opacity-80">
            「最好的投資就是投資自己。而理財，是保護這些投資的第一步。」
          </p>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-emerald-500 rounded-full opacity-50 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 bg-teal-400 rounded-full opacity-30 blur-3xl"></div>
      </div>

      {/* Form side */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="md:hidden flex items-center gap-2 mb-8 justify-center">
            <TrendingUp size={32} className="text-emerald-600" />
            <span className="text-2xl font-bold text-slate-800">Finance Master</span>
          </div>

          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">
              {isLogin ? '歡迎回來' : '建立您的帳戶'}
            </h2>
            <p className="text-slate-500">
              {isLogin ? '請輸入您的登入資訊' : '開始您的理財之旅，只要幾秒鐘'}
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-xl flex items-center gap-3 mb-6 animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={20} />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <UserIcon size={18} />
                </div>
                <input
                  type="text"
                  placeholder="您的姓名"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                  required={!isLogin}
                />
              </div>
            )}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Mail size={18} />
              </div>
              <input
                type="email"
                placeholder="電子郵件"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                required
              />
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Lock size={18} />
              </div>
              <input
                type="password"
                placeholder="密碼"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 disabled:opacity-70 mt-4"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <LogIn size={20} />
                  {isLogin ? '登入' : '註冊帳戶'}
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-emerald-600 font-semibold hover:underline"
            >
              {isLogin ? '還沒有帳戶？立即註冊' : '已經有帳戶了？返回登入'}
            </button>
          </div>
          
          <p className="mt-12 text-slate-400 text-xs text-center">
            &copy; 2024 Gemini Finance Master. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;

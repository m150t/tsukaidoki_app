import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface InitialSetupProps {
  onComplete: (totalAssets: number, monthlyIncome: number) => void;
  initialTotal: number;
  initialIncome: number;
}

export function InitialSetup({ onComplete, initialTotal, initialIncome }: InitialSetupProps) {
  const [totalAssets, setTotalAssets] = useState(initialTotal || '');
  const [monthlyIncome, setMonthlyIncome] = useState(initialIncome || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const assets = Number(totalAssets);
    const income = Number(monthlyIncome);
    
    if (assets > 0 && income > 0) {
      onComplete(assets, income);
    }
  };

  const formatNumber = (value: string) => {
    const num = value.replace(/,/g, '');
    if (num && !isNaN(Number(num))) {
      return Number(num).toLocaleString('ja-JP');
    }
    return value;
  };

  const handleAssetsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/,/g, '');
    if (value === '' || !isNaN(Number(value))) {
      setTotalAssets(value);
    }
  };

  const handleIncomeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/,/g, '');
    if (value === '' || !isNaN(Number(value))) {
      setMonthlyIncome(value);
    }
  };

  const isValid = totalAssets && monthlyIncome && Number(totalAssets) > 0 && Number(monthlyIncome) > 0;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">つかいどき</h1>
          <p className="text-slate-600">お金を色分けして、使うべき時に使う</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6">初期設定</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                総資産額
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  value={totalAssets ? formatNumber(String(totalAssets)) : ''}
                  onChange={handleAssetsChange}
                  placeholder="1,000,000"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">円</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                毎月の収入見込み額
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  value={monthlyIncome ? formatNumber(String(monthlyIncome)) : ''}
                  onChange={handleIncomeChange}
                  placeholder="300,000"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">円</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={!isValid}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              次へ
              <ArrowRight className="size-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

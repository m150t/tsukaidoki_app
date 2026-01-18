import { useState } from 'react';
import { X } from 'lucide-react';
import { ColorCategory } from '../App';

interface IncomeModalProps {
  categories: ColorCategory[];
  incomeCategories: ColorCategory[];
  onClose: () => void;
  onSubmit: (categoryId: string, amount: number) => void;
}

export function IncomeModal({ categories, incomeCategories, onClose, onSubmit }: IncomeModalProps) {
  const [selectedCategory, setSelectedCategory] = useState(categories[0]?.id || '');
  const [amount, setAmount] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCategory && amount && Number(amount) > 0) {
      onSubmit(selectedCategory, Number(amount));
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/,/g, '');
    if (value === '' || !isNaN(Number(value))) {
      setAmount(value);
    }
  };

  const formatNumber = (value: string) => {
    const num = value.replace(/,/g, '');
    if (num && !isNaN(Number(num))) {
      return Number(num).toLocaleString('ja-JP');
    }
    return value;
  };

  const getIncomeAmount = (categoryId: string) => {
    const incomeCategory = incomeCategories.find(ic => ic.id === categoryId);
    return incomeCategory?.amount || 0;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-6 animate-slide-up">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-800">収入を追加</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="size-6" />
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-4">
          臨時収入など、月次の自動収入とは別に収入を追加できます
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              カテゴリ
            </label>
            <div className="space-y-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-colors ${
                    selectedCategory === category.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div
                    className="w-6 h-6 rounded-full flex-shrink-0"
                    style={{ backgroundColor: category.color }}
                  />
                  <div className="flex-1 text-left">
                    <p className="font-medium text-slate-800">{category.name}</p>
                    <p className="text-xs text-slate-500">
                      月次収入: {getIncomeAmount(category.id).toLocaleString('ja-JP')}円
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              金額
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={amount ? formatNumber(amount) : ''}
                onChange={handleAmountChange}
                placeholder="50,000"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                autoFocus
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">円</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-colors"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={!selectedCategory || !amount || Number(amount) <= 0}
              className="flex-1 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              収入を追加
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

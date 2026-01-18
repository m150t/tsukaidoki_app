import { useState } from 'react';
import { X, Check } from 'lucide-react';
import { ColorCategory, MonthlyExpense } from '../App';

interface AutoAdjustmentModalProps {
  categories: ColorCategory[];
  incomeCategories: ColorCategory[];
  existingExpenses: MonthlyExpense[];
  onClose: () => void;
  onSubmit: (
    expenses: { categoryId: string; amount: number; isAuto: boolean }[],
    incomeCategories: ColorCategory[]
  ) => void;
}

export function AutoAdjustmentModal({ 
  categories, 
  incomeCategories: initialIncomeCategories,
  existingExpenses, 
  onClose, 
  onSubmit 
}: AutoAdjustmentModalProps) {
  const [expenses, setExpenses] = useState<{ categoryId: string; amount: string; isAuto: boolean }[]>(
    categories.map(cat => {
      const existing = existingExpenses.find(exp => exp.categoryId === cat.id);
      return {
        categoryId: cat.id,
        amount: existing?.amount?.toString() || '',
        isAuto: existing?.isAuto || false,
      };
    })
  );

  const [incomeCategories, setIncomeCategories] = useState<ColorCategory[]>(initialIncomeCategories);

  const handleExpenseAmountChange = (categoryId: string, value: string) => {
    const numValue = value.replace(/,/g, '');
    if (numValue === '' || !isNaN(Number(numValue))) {
      setExpenses(expenses.map(exp =>
        exp.categoryId === categoryId ? { ...exp, amount: numValue } : exp
      ));
    }
  };

  const handleIncomeAmountChange = (categoryId: string, value: string) => {
    const numValue = value.replace(/,/g, '');
    if (numValue === '' || !isNaN(Number(numValue))) {
      setIncomeCategories(incomeCategories.map(cat =>
        cat.id === categoryId ? { ...cat, amount: Number(numValue) || 0 } : cat
      ));
    }
  };

  const handleToggleAuto = (categoryId: string) => {
    setExpenses(expenses.map(exp =>
      exp.categoryId === categoryId ? { ...exp, isAuto: !exp.isAuto } : exp
    ));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedExpenses = expenses.map(exp => ({
      categoryId: exp.categoryId,
      amount: Number(exp.amount) || 0,
      isAuto: exp.isAuto,
    }));
    onSubmit(formattedExpenses, incomeCategories);
  };

  const formatNumber = (value: string | number) => {
    const str = String(value).replace(/,/g, '');
    if (str && !isNaN(Number(str))) {
      return Number(str).toLocaleString('ja-JP');
    }
    return str;
  };

  const totalIncome = incomeCategories.reduce((sum, cat) => sum + cat.amount, 0);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-6 animate-slide-up max-h-[85vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-800">自動増減設定</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="size-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* 収入設定 */}
          <div className="mb-6">
            <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
              <span className="text-green-600">📈</span>
              月次収入（毎月1日に自動追加）
            </h4>
            <p className="text-xs text-slate-600 mb-3">
              毎月1日に自動で各カテゴリに追加される金額です
            </p>
            <div className="space-y-2 mb-2">
              {incomeCategories.map((category) => {
                const assetCategory = categories.find(c => c.id === category.id);
                if (!assetCategory) return null;

                return (
                  <div key={category.id} className="bg-green-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="text-sm font-medium text-slate-800">{category.name}</span>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={category.amount ? formatNumber(category.amount) : ''}
                        onChange={(e) => handleIncomeAmountChange(category.id, e.target.value)}
                        placeholder="0"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs">円/月</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between items-center bg-green-100 rounded-lg p-2 mt-2">
              <span className="text-sm font-medium text-slate-700">月次収入合計</span>
              <span className="text-sm font-bold text-green-700">{formatNumber(totalIncome)}円</span>
            </div>
          </div>

          {/* 支出設定 */}
          <div className="mb-6">
            <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
              <span className="text-red-600">📉</span>
              月次支出（月末に自動減算）
            </h4>
            <p className="text-xs text-slate-600 mb-3">
              月末に自動で減算される金額です。チェックを入れた項目が自動で減算されます。
            </p>
            <div className="space-y-3">
              {categories.map((category) => {
                const expense = expenses.find(exp => exp.categoryId === category.id);
                
                return (
                  <div key={category.id} className="bg-slate-50 rounded-xl p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <button
                        type="button"
                        onClick={() => handleToggleAuto(category.id)}
                        className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                          expense?.isAuto
                            ? 'bg-blue-600 border-blue-600'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {expense?.isAuto && <Check className="size-4 text-white" />}
                      </button>
                      <div className="flex items-center gap-2 flex-1">
                        <div
                          className="w-4 h-4 rounded-full flex-shrink-0"
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="font-medium text-slate-800">{category.name}</span>
                      </div>
                    </div>
                    <div className="relative ml-9">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={expense?.amount ? formatNumber(expense.amount) : ''}
                        onChange={(e) => handleExpenseAmountChange(category.id, e.target.value)}
                        placeholder="0"
                        disabled={!expense?.isAuto}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">円/月</span>
                    </div>
                  </div>
                );
              })}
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
              className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

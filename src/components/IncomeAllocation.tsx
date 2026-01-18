import { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Plus, X } from 'lucide-react';
import { ColorCategory } from '../App';

interface IncomeAllocationProps {
  title: string;
  totalAmount: number;
  assetCategories: ColorCategory[];
  existingCategories: ColorCategory[];
  onComplete: (categories: ColorCategory[]) => void;
  onBack: () => void;
}

const PRESET_COLORS = [
  '#10b981', '#3b82f6', '#eab308', '#ef4444', '#8b5cf6',
  '#ec4899', '#f97316', '#14b8a6', '#6366f1', '#84cc16'
];

export function IncomeAllocation({
  title,
  totalAmount,
  assetCategories,
  existingCategories,
  onComplete,
  onBack,
}: IncomeAllocationProps) {
  const [categories, setCategories] = useState<ColorCategory[]>(
    existingCategories.length > 0
      ? existingCategories
      : assetCategories.map(cat => ({ ...cat, amount: 0 }))
  );
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customColor, setCustomColor] = useState(PRESET_COLORS[0]);

  const allocatedTotal = categories.reduce((sum, cat) => sum + cat.amount, 0);
  const remaining = totalAmount - allocatedTotal;

  const handleAmountChange = (id: string, value: string) => {
    const numValue = value.replace(/,/g, '');
    if (numValue === '' || !isNaN(Number(numValue))) {
      setCategories(categories.map(cat =>
        cat.id === id ? { ...cat, amount: Number(numValue) || 0 } : cat
      ));
    }
  };

  const handleAddCustomCategory = () => {
    if (customName.trim()) {
      const newCategory: ColorCategory = {
        id: `custom-income-${Date.now()}`,
        name: customName.trim(),
        color: customColor,
        amount: 0,
        isCustom: true,
      };
      setCategories([...categories, newCategory]);
      setCustomName('');
      setShowCustomForm(false);
    }
  };

  const handleRemoveCategory = (id: string) => {
    setCategories(categories.filter(cat => cat.id !== id));
  };

  const handleSubmit = () => {
    if (allocatedTotal === totalAmount) {
      onComplete(categories);
    }
  };

  const formatNumber = (value: number) => {
    return value.toLocaleString('ja-JP');
  };

  return (
    <div className="min-h-screen p-6 pb-32">
      <div className="max-w-md mx-auto">
        <button
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-slate-600 hover:text-slate-800"
        >
          <ArrowLeft className="size-5" />
          戻る
        </button>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-slate-800 mb-2">{title}</h2>
          <p className="text-sm text-slate-600 mb-4">
            毎月1日に自動で振り分けられる収入を設定します
          </p>
          
          <div className="bg-slate-50 rounded-xl p-4 mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-slate-600">月収</span>
              <span className="text-lg font-bold">{formatNumber(totalAmount)}円</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">残り</span>
              <span className={`text-lg font-bold ${remaining < 0 ? 'text-red-500' : remaining === 0 ? 'text-green-600' : 'text-blue-600'}`}>
                {formatNumber(remaining)}円
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {categories.map((category) => (
              <div key={category.id} className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-6 h-6 rounded-full flex-shrink-0"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="font-medium flex-1">{category.name}</span>
                  {category.isCustom && (
                    <button
                      onClick={() => handleRemoveCategory(category.id)}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={category.amount ? formatNumber(category.amount) : ''}
                    onChange={(e) => handleAmountChange(category.id, e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">円</span>
                </div>
              </div>
            ))}
          </div>

          {!showCustomForm ? (
            <button
              onClick={() => setShowCustomForm(true)}
              className="w-full mt-4 py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-600 hover:border-blue-400 hover:text-blue-600 flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="size-5" />
              その他のカテゴリを追加
            </button>
          ) : (
            <div className="mt-4 bg-blue-50 rounded-xl p-4">
              <div className="mb-3">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  カテゴリ名
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="例：ボーナス"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  色を選択
                </label>
                <div className="flex gap-2 flex-wrap">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCustomColor(color)}
                      className={`w-10 h-10 rounded-full ${customColor === color ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowCustomForm(false);
                    setCustomName('');
                  }}
                  className="flex-1 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                  キャンセル
                </button>
                <button
                  onClick={handleAddCustomCategory}
                  disabled={!customName.trim()}
                  className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300"
                >
                  追加
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-200">
          <button
            onClick={handleSubmit}
            disabled={allocatedTotal !== totalAmount}
            className="w-full max-w-md mx-auto block bg-blue-600 text-white py-4 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
          >
            完了
            <Check className="size-5" />
          </button>
          {allocatedTotal !== totalAmount && (
            <p className="text-center text-sm text-red-500 mt-2">
              月収と配分額を一致させてください
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
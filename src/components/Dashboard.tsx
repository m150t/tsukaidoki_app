import { useState } from 'react';
import { Settings, Plus, TrendingUp, TrendingDown, Wallet, ArrowUpCircle } from 'lucide-react';
import { AppData, ColorCategory } from '../App';
import { ExpenseModal } from './ExpenseModal';
import { AutoAdjustmentModal } from './AutoAdjustmentModal';
import { IncomeModal } from './IncomeModal';

interface DashboardProps {
  appData: AppData;
  onUpdateData: (data: Partial<AppData>) => void;
  onReset: () => void;
}

export function Dashboard({ appData, onUpdateData, onReset }: DashboardProps) {
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showAutoAdjustmentModal, setShowAutoAdjustmentModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const totalBalance = appData.assetCategories.reduce((sum, cat) => sum + cat.amount, 0);

  const handleAddExpense = (categoryId: string, amount: number) => {
    const updatedCategories = appData.assetCategories.map(cat => {
      if (cat.id === categoryId) {
        return { ...cat, amount: Math.max(0, cat.amount - amount) };
      }
      return cat;
    });
    onUpdateData({ assetCategories: updatedCategories });
    setShowExpenseModal(false);
  };

  const handleAddIncome = (categoryId: string, amount: number) => {
    const updatedCategories = appData.assetCategories.map(cat => {
      if (cat.id === categoryId) {
        return { ...cat, amount: cat.amount + amount };
      }
      return cat;
    });
    onUpdateData({ assetCategories: updatedCategories });
    setShowIncomeModal(false);
  };

  const handleUpdateAutoAdjustment = (
    expenses: { categoryId: string; amount: number; isAuto: boolean }[],
    incomeCategories: ColorCategory[]
  ) => {
    // 月次収入の合計を計算
    const totalIncome = incomeCategories.reduce((sum, cat) => sum + cat.amount, 0);
    
    onUpdateData({
      monthlyExpenses: expenses.map(exp => ({
        categoryId: exp.categoryId,
        amount: exp.amount,
        isAuto: exp.isAuto,
      })),
      incomeCategories: incomeCategories,
      monthlyIncome: totalIncome,
    });
    setShowAutoAdjustmentModal(false);
  };

  const formatNumber = (value: number) => {
    return value.toLocaleString('ja-JP');
  };

  return (
    <>
      <div className="min-h-screen pb-24">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-6 pb-12 rounded-b-3xl shadow-lg">
          <div className="max-w-md mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold">つかいどき</h1>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Settings className="size-6" />
              </button>
            </div>

            {showSettings && (
              <div className="bg-white/10 backdrop-blur rounded-xl p-4 mb-4">
                <button
                  onClick={onReset}
                  className="w-full text-left text-sm text-white/90 hover:text-white"
                >
                  データをリセット
                </button>
              </div>
            )}

            <div className="text-center mb-2">
              <p className="text-blue-100 text-sm mb-1">総残高</p>
              <p className="text-4xl font-bold">{formatNumber(totalBalance)}円</p>
            </div>
          </div>
        </div>

        <div className="max-w-md mx-auto px-6 -mt-6">
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Wallet className="size-5" />
              色別の残高
            </h2>
            
            <div className="space-y-3">
              {appData.assetCategories.map((category) => {
                const percentage = totalBalance > 0 ? (category.amount / totalBalance) * 100 : 0;
                const autoExpense = appData.monthlyExpenses.find(exp => exp.categoryId === category.id && exp.isAuto);
                const incomeCategory = appData.incomeCategories.find(ic => ic.id === category.id);
                
                return (
                  <div key={category.id} className="bg-slate-50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full flex-shrink-0"
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="font-medium text-slate-800">{category.name}</span>
                      </div>
                      <span className="font-bold text-slate-800">{formatNumber(category.amount)}円</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 mb-1">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          backgroundColor: category.color,
                          width: `${percentage}%`,
                        }}
                      />
                    </div>
                    {(incomeCategory && incomeCategory.amount > 0) || (autoExpense && autoExpense.amount > 0) ? (
                      <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                        {incomeCategory && incomeCategory.amount > 0 && (
                          <p className="text-green-600">
                            月初収入: +{formatNumber(incomeCategory.amount)}円
                          </p>
                        )}
                        {autoExpense && autoExpense.amount > 0 && (
                          <p className="text-red-600">
                            月末支出: -{formatNumber(autoExpense.amount)}円
                          </p>
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <TrendingUp className="size-5 text-green-600" />
              月次収入配分
            </h2>
            <p className="text-xs text-slate-600 mb-3">毎月1日に自動で追加されます</p>
            
            <div className="space-y-2">
              {appData.incomeCategories.map((category) => (
                <div key={category.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-sm text-slate-700">{category.name}</span>
                  </div>
                  <span className="text-sm font-medium text-slate-800">
                    +{formatNumber(category.amount)}円
                  </span>
                </div>
              ))}
              <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between items-center">
                <span className="font-medium text-slate-700">合計</span>
                <span className="font-bold text-green-600">
                  +{formatNumber(appData.monthlyIncome)}円
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4">
        <div className="max-w-md mx-auto grid grid-cols-3 gap-3">
          <button
            onClick={() => setShowExpenseModal(true)}
            className="flex flex-col items-center gap-1 py-3 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            <TrendingDown className="size-6 text-red-500" />
            <span className="text-xs font-medium text-slate-700">支出入力</span>
          </button>
          <button
            onClick={() => setShowIncomeModal(true)}
            className="flex flex-col items-center gap-1 py-3 bg-green-50 hover:bg-green-100 rounded-xl transition-colors"
          >
            <ArrowUpCircle className="size-6 text-green-600" />
            <span className="text-xs font-medium text-slate-700">収入追加</span>
          </button>
          <button
            onClick={() => setShowAutoAdjustmentModal(true)}
            className="flex flex-col items-center gap-1 py-3 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
          >
            <Settings className="size-6 text-blue-600" />
            <span className="text-xs font-medium text-slate-700">自動増減</span>
          </button>
        </div>
      </div>

      {showExpenseModal && (
        <ExpenseModal
          categories={appData.assetCategories}
          onClose={() => setShowExpenseModal(false)}
          onSubmit={handleAddExpense}
        />
      )}

      {showIncomeModal && (
        <IncomeModal
          categories={appData.assetCategories}
          incomeCategories={appData.incomeCategories}
          onClose={() => setShowIncomeModal(false)}
          onSubmit={handleAddIncome}
        />
      )}

      {showAutoAdjustmentModal && (
        <AutoAdjustmentModal
          categories={appData.assetCategories}
          incomeCategories={appData.incomeCategories}
          existingExpenses={appData.monthlyExpenses}
          onClose={() => setShowAutoAdjustmentModal(false)}
          onSubmit={handleUpdateAutoAdjustment}
        />
      )}
    </>
  );
}
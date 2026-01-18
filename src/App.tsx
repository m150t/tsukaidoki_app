import { useState, useEffect } from 'react';
import { InitialSetup } from './components/InitialSetup';
import { ColorAllocation } from './components/ColorAllocation';
import { IncomeAllocation } from './components/IncomeAllocation';
import { Dashboard } from './components/Dashboard';

export interface ColorCategory {
  id: string;
  name: string;
  color: string;
  amount: number;
  isCustom?: boolean;
}

export interface MonthlyExpense {
  categoryId: string;
  amount: number;
  isAuto: boolean;
}

export interface AppData {
  totalAssets: number;
  monthlyIncome: number;
  assetCategories: ColorCategory[];
  incomeCategories: ColorCategory[];
  monthlyExpenses: MonthlyExpense[];
  setupComplete: boolean;
}

const INITIAL_CATEGORIES: Omit<ColorCategory, 'amount'>[] = [
  { id: 'living', name: '生活費', color: '#10b981' },
  { id: 'investment', name: '投資', color: '#3b82f6' },
  { id: 'reserve', name: '引っ越し/修繕積立', color: '#eab308' },
  { id: 'undecided', name: '未決定', color: '#94a3b8' },
];

export default function App() {
  const [appData, setAppData] = useState<AppData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tsukaidoki_data');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse saved data:', e);
        }
      }
    }
    return {
      totalAssets: 0,
      monthlyIncome: 0,
      assetCategories: [],
      incomeCategories: [],
      monthlyExpenses: [],
      setupComplete: false,
    };
  });

  const [currentStep, setCurrentStep] = useState<'initial' | 'asset' | 'income' | 'dashboard'>('initial');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('tsukaidoki_data', JSON.stringify(appData));
    }
  }, [appData]);

  useEffect(() => {
    if (appData.setupComplete) {
      setCurrentStep('dashboard');
    } else if (appData.totalAssets > 0 && appData.monthlyIncome > 0) {
      if (appData.assetCategories.length > 0) {
        setCurrentStep('income');
      } else {
        setCurrentStep('asset');
      }
    } else {
      setCurrentStep('initial');
    }
  }, []);

  const handleInitialSetup = (totalAssets: number, monthlyIncome: number) => {
    setAppData(prev => ({
      ...prev,
      totalAssets,
      monthlyIncome,
    }));
    setCurrentStep('asset');
  };

  const handleAssetAllocation = (categories: ColorCategory[]) => {
    setAppData(prev => ({
      ...prev,
      assetCategories: categories,
    }));
    setCurrentStep('income');
  };

  const handleIncomeAllocation = (categories: ColorCategory[]) => {
    setAppData(prev => ({
      ...prev,
      incomeCategories: categories,
      setupComplete: true,
    }));
    setCurrentStep('dashboard');
  };

  const handleUpdateAppData = (newData: Partial<AppData>) => {
    setAppData(prev => ({
      ...prev,
      ...newData,
    }));
  };

  const handleReset = () => {
    if (confirm('すべてのデータをリセットしますか？')) {
      localStorage.removeItem('tsukaidoki_data');
      setAppData({
        totalAssets: 0,
        monthlyIncome: 0,
        assetCategories: [],
        incomeCategories: [],
        monthlyExpenses: [],
        setupComplete: false,
      });
      setCurrentStep('initial');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {currentStep === 'initial' && (
        <InitialSetup
          onComplete={handleInitialSetup}
          initialTotal={appData.totalAssets}
          initialIncome={appData.monthlyIncome}
        />
      )}
      {currentStep === 'asset' && (
        <ColorAllocation
          title="総資産額を色分けしよう"
          totalAmount={appData.totalAssets}
          initialCategories={INITIAL_CATEGORIES}
          existingCategories={appData.assetCategories}
          onComplete={handleAssetAllocation}
          onBack={() => setCurrentStep('initial')}
        />
      )}
      {currentStep === 'income' && (
        <IncomeAllocation
          title="収入を色分けしよう"
          totalAmount={appData.monthlyIncome}
          assetCategories={appData.assetCategories}
          existingCategories={appData.incomeCategories}
          onComplete={handleIncomeAllocation}
          onBack={() => setCurrentStep('asset')}
        />
      )}
      {currentStep === 'dashboard' && (
        <Dashboard
          appData={appData}
          onUpdateData={handleUpdateAppData}
          onReset={handleReset}
        />
      )}
    </div>
  );
}
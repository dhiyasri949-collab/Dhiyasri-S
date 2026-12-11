import React, { useState } from 'react';
import {
  BarChart3,
  Globe,
  History,
  LayoutDashboard,
  Lightbulb,
  Menu,
  PiggyBank,
  Plus,
  PlusCircle,
  Settings,
  TrendingUp,
  X,
} from 'lucide-react';
import { AddExpenseView } from './components/AddExpenseView';
import { DashboardView } from './components/DashboardView';
import { IncomeTrackerView } from './components/IncomeTrackerView';
import { LandingWebsite } from './components/LandingWebsite';
import { MonthlyBudgetView } from './components/MonthlyBudgetView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { SmartAssistantView } from './components/SmartAssistantView';
import { TransactionFormModal } from './components/TransactionFormModal';
import { TransactionHistoryView } from './components/TransactionHistoryView';
import { useFinanceData } from './hooks/useFinanceData';
import { getCurrentMonthISO, getMonthLabel } from './lib/formatters';
import { NavigationTab, TransactionRecord, TransactionType } from './types/finance';

const NAV_ITEMS: { id: NavigationTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'add-expense', label: 'Add Expense', icon: PlusCircle },
  { id: 'income', label: 'Income Tracker', icon: TrendingUp },
  { id: 'history', label: 'Transactions', icon: History },
  { id: 'budget', label: 'Monthly Budget', icon: PiggyBank },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'assistant', label: 'Smart Assistant', icon: Lightbulb },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const {
    authReady,
    user,
    isDemoMode,
    loadingData,
    authError,
    profile,
    transactions,
    signInWithGoogle,
    signOutUser,
    enterDemoMode,
    exitDemoMode,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateProfileSettings,
    loadSampleTransactionsBatch,
    clearAllTransactionsBatch,
  } = useFinanceData();

  const [showWebsite, setShowWebsite] = useState(false);
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [activeMonth, setActiveMonth] = useState<string>(getCurrentMonthISO());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>('expense');
  const [editingTx, setEditingTx] = useState<TransactionRecord | null>(null);

  const openQuickAdd = (type: TransactionType = 'expense') => {
    setEditingTx(null);
    setModalType(type);
    setModalOpen(true);
  };

  const openEditModal = (tx: TransactionRecord) => {
    setEditingTx(tx);
    setModalType(tx.type);
    setModalOpen(true);
  };

  const handleNavigate = (tab: NavigationTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleOpenWorkspaceFromWebsite = (tab: NavigationTab = 'dashboard') => {
    setActiveTab(tab);
    setShowWebsite(false);
    if (!user && !isDemoMode) {
      enterDemoMode();
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-sm font-medium text-slate-500">Loading Smart Expense Assistant...</div>
      </div>
    );
  }

  if (showWebsite || (!user && !isDemoMode)) {
    return (
      <LandingWebsite
        isSignedIn={Boolean(user)}
        onSignInGoogle={async () => {
          await signInWithGoogle();
          setShowWebsite(false);
        }}
        onOpenWorkspace={handleOpenWorkspaceFromWebsite}
        authError={authError}
      />
    );
  }

  const currentNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Dark Navy Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0b172a] text-white border-r border-slate-900">
        <div className="px-5 py-4 border-b border-white/10">
          <button
            type="button"
            onClick={() => setShowWebsite(true)}
            className="inline-flex items-center gap-2.5 font-display text-sm font-bold tracking-tight text-white hover:text-sky-300 transition-colors whitespace-nowrap text-left"
          >
            <img
              src="/assets/aistudio/Screenshot_20261211_185651_2_cc074f6f.jpg"
              alt="Smart Expense Assistant logo"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-cover shrink-0"
            />
            <span>Smart Expense Assistant</span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => {
              if (isDemoMode) {
                exitDemoMode();
              }
              setShowWebsite(true);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-sky-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>Website Home</span>
          </button>
          <div className="px-3 py-1">
            <p className="text-sm font-medium text-white truncate">{profile.displayName}</p>
            <p className="text-xs text-slate-400 truncate">
              {isDemoMode ? 'Demo Preview' : profile.email || 'Synced Account'}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0b172a] text-white flex flex-col h-full z-10">
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
              <span className="inline-flex items-center gap-2.5 font-display text-sm font-bold text-white whitespace-nowrap">
                <img
                  src="/assets/aistudio/Screenshot_20261211_185651_2_cc074f6f.jpg"
                  alt="Smart Expense Assistant logo"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-lg object-cover shrink-0"
                />
                <span>Smart Expense Assistant</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2 text-xs text-slate-300">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (isDemoMode) exitDemoMode();
                  setShowWebsite(true);
                }}
                className="w-full flex items-center gap-2 py-2 text-sky-200 hover:text-white"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Website Home</span>
              </button>
              <div>
                <p className="font-medium text-white truncate">{profile.displayName}</p>
                <p className="text-slate-400 truncate mt-0.5">
                  {isDemoMode ? 'Demo Preview Mode' : profile.email}
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {isDemoMode && (
          <div className="bg-sky-50 border-b border-sky-200 px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-950">
            <span>
              Viewing sample demonstration data locally. Sign in with Google to save your personal records.
            </span>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="font-semibold text-[#0f294a] hover:underline whitespace-nowrap"
            >
              Sign in with Google
            </button>
          </div>
        )}

        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 hover:bg-slate-100 min-w-[40px] min-h-[40px] flex items-center justify-center"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {currentNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <input
              type="month"
              value={activeMonth}
              onChange={(e) => {
                if (e.target.value) setActiveMonth(e.target.value);
              }}
              aria-label={`Select active month (${getMonthLabel(activeMonth)})`}
              className="hidden sm:block px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 tabular-nums"
            />
            <button
              type="button"
              onClick={() => openQuickAdd('expense')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Expense</span>
            </button>
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Mobile Month Picker */}
          <div className="sm:hidden mb-4 flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
            <span className="text-xs font-medium text-slate-600">Active Month</span>
            <input
              type="month"
              value={activeMonth}
              onChange={(e) => {
                if (e.target.value) setActiveMonth(e.target.value);
              }}
              className="text-xs font-semibold text-slate-900 bg-transparent focus:outline-none tabular-nums"
            />
          </div>

          {activeTab === 'dashboard' && (
            <DashboardView
              currency={profile.currency}
              activeMonth={activeMonth}
              monthlyBudget={profile.monthlyBudget}
              alertThreshold={profile.budgetAlertThreshold}
              transactions={transactions}
              loadingData={loadingData}
              onNavigate={handleNavigate}
              onQuickAddExpense={() => openQuickAdd('expense')}
              onQuickAddIncome={() => openQuickAdd('income')}
              onLoadSampleData={loadSampleTransactionsBatch}
              onEditTransaction={openEditModal}
            />
          )}

          {activeTab === 'add-expense' && (
            <AddExpenseView
              currency={profile.currency}
              transactions={transactions}
              onAddExpense={addTransaction}
              onViewHistory={() => handleNavigate('history')}
            />
          )}

          {activeTab === 'income' && (
            <IncomeTrackerView
              currency={profile.currency}
              transactions={transactions}
              onAddIncome={addTransaction}
              onEditTransaction={openEditModal}
              onDeleteTransaction={deleteTransaction}
            />
          )}

          {activeTab === 'history' && (
            <TransactionHistoryView
              currency={profile.currency}
              transactions={transactions}
              onEditTransaction={openEditModal}
              onDeleteTransaction={deleteTransaction}
              onQuickAddExpense={() => openQuickAdd('expense')}
            />
          )}

          {activeTab === 'budget' && (
            <MonthlyBudgetView
              currency={profile.currency}
              activeMonth={activeMonth}
              monthlyBudget={profile.monthlyBudget}
              alertThreshold={profile.budgetAlertThreshold}
              transactions={transactions}
              onSaveBudget={async (monthlyBudget, budgetAlertThreshold) => {
                await updateProfileSettings({ monthlyBudget, budgetAlertThreshold });
              }}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              currency={profile.currency}
              activeMonth={activeMonth}
              monthlyBudget={profile.monthlyBudget}
              transactions={transactions}
            />
          )}

          {activeTab === 'assistant' && (
            <SmartAssistantView
              currency={profile.currency}
              activeMonth={activeMonth}
              monthlyBudget={profile.monthlyBudget}
              alertThreshold={profile.budgetAlertThreshold}
              transactions={transactions}
              onAddExpense={() => openQuickAdd('expense')}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              isDemoMode={isDemoMode}
              transactionCount={transactions.length}
              onSaveSettings={updateProfileSettings}
              onLoadSampleData={loadSampleTransactionsBatch}
              onClearAllTransactions={clearAllTransactionsBatch}
              onSignOut={signOutUser}
              onSignInGoogle={signInWithGoogle}
            />
          )}
        </main>
      </div>

      {/* Quick Add / Edit Modal */}
      <TransactionFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={async (input) => {
          if (editingTx) {
            await updateTransaction(editingTx.id, input);
          } else {
            await addTransaction(input);
          }
        }}
        currency={profile.currency}
        initialType={modalType}
        editingTransaction={editingTx}
      />
    </div>
  );
}

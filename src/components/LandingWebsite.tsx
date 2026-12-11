import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  CheckCircle2,
  Lightbulb,
  Lock,
  Menu,
  PiggyBank,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { EXPENSE_CATEGORIES, EXPENSE_PAYMENT_METHODS, NavigationTab } from '../types/finance';
import { CategoryIcon } from './CategoryIcon';

interface LandingWebsiteProps {
  isSignedIn: boolean;
  onSignInGoogle: () => Promise<void>;
  onOpenWorkspace: (tab?: NavigationTab) => void;
  authError: string | null;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_finance_workspace_1796994515974.jpg';

export function LandingWebsite({
  isSignedIn,
  onSignInGoogle,
  onOpenWorkspace,
  authError,
}: LandingWebsiteProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark & Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#0b172a] whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/Screenshot_20261211_185651_2_cc074f6f.jpg"
              alt="Smart Expense Assistant logo"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shrink-0"
            />
            <span>Smart Expense Assistant</span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#0b172a] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('categories')}
              className="hover:text-[#0b172a] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('budgeting')}
              className="hover:text-[#0b172a] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Budgeting
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('privacy')}
              className="hover:text-[#0b172a] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Privacy
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenWorkspace('dashboard')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isSignedIn ? 'Go to Dashboard' : 'Open Expense Tracker'}
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Toggle website navigation"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('categories')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('budgeting')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Budgeting
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('privacy')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                onOpenWorkspace('dashboard');
              }}
              className="w-full mt-2 px-4 py-3 text-sm font-semibold text-white bg-[#0f294a] rounded-lg"
            >
              {isSignedIn ? 'Go to Dashboard' : 'Open Expense Tracker'}
            </button>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-sky-700 mb-3">
                Personal Finance & Expense Tracking in ₹
              </p>
              <h1
                className="font-display font-bold text-[#0b172a] tracking-tight leading-[1.12] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Track daily spending and stay ahead of your monthly budget.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 mt-5 leading-relaxed max-w-xl">
                Smart Expense Assistant helps you log everyday expenses in Indian Rupees (₹), record income sources, monitor spending limits, and understand your habits without spreadsheets or bank logins.
              </p>

              {authError && (
                <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {authError}
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {isSignedIn ? (
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('dashboard')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Open My Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <span>Sign in with Google</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenWorkspace('dashboard')}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0f294a] bg-white hover:bg-sky-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Try Live Demo
                    </button>
                  </>
                )}
              </div>

              <div className="mt-6 flex items-center gap-2 text-xs text-slate-500">
                <Lock className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                <span>
                  Personal expense ledger only — never asks for bank passwords, PINs, or OTPs.
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-slate-200 bg-[#0b172a]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Clean personal finance workspace showing navy notebook and expense analytics charts"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full p-8 flex flex-col justify-between bg-gradient-to-br from-[#0b172a] via-[#13294b] to-sky-900 text-white">
                    <Wallet className="w-10 h-10 text-sky-300" />
                    <div>
                      <p className="text-lg font-semibold">Smart Expense Assistant</p>
                      <p className="text-sm text-sky-200 mt-1">
                        Clear visibility over every rupee earned and spent.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Highlights Row */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <span className="text-xs font-medium text-sky-700">Currency Native</span>
              <p className="text-lg font-bold text-slate-900 mt-1 tabular-nums">
                Indian Rupees (₹)
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Formatted with Indian numbering and UPI/card tracking.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <span className="text-xs font-medium text-sky-700">Live Calculation</span>
              <p className="text-lg font-bold text-slate-900 mt-1">Auto Balance Sync</p>
              <p className="text-xs text-slate-500 mt-1">
                Every income and expense updates your dashboard automatically.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <span className="text-xs font-medium text-sky-700">Monthly Guardrails</span>
              <p className="text-lg font-bold text-slate-900 mt-1">Budget Warnings</p>
              <p className="text-xs text-slate-500 mt-1">
                Instant alerts before spending crosses your monthly limit.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <span className="text-xs font-medium text-sky-700">Actionable Habits</span>
              <p className="text-lg font-bold text-slate-900 mt-1">Smart Insights</p>
              <p className="text-xs text-slate-500 mt-1">
                Spot top spending categories and practical ways to save.
              </p>
            </div>
          </div>
        </section>

        {/* Core Capabilities Bento Grid */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-8 py-14 border-t border-slate-200">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-medium text-sky-700">Core Capabilities</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0b172a] tracking-tight mt-1 text-balance">
              Everything needed to manage personal spending with clarity
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 01 */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="text-xs font-semibold text-sky-700">01. Expense & Income Ledger</span>
                  <Wallet className="w-5 h-5 text-[#0f294a]" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Record daily expenses and income in seconds
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Log any purchase with amount in ₹, date, category, payment method, and description. Record salary or freelance payouts separately and filter your entire history by category or date range anytime.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('add-expense')}
                  className="text-sm font-semibold text-[#0f294a] hover:text-sky-700 inline-flex items-center gap-1.5"
                >
                  <span>Try Add Expense Form</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('history')}
                  className="text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  Browse Transaction History
                </button>
              </div>
            </div>

            {/* 02 */}
            <div
              id="budgeting"
              className="lg:col-span-5 bg-[#0b172a] text-white border border-[#0b172a] rounded-xl p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="text-xs font-semibold text-sky-300">02. Monthly Budget</span>
                  <PiggyBank className="w-5 h-5 text-sky-400" />
                </div>
                <h3 className="text-xl font-bold">
                  Real-time progress and threshold warnings
                </h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  Set your monthly spending cap in ₹. See exactly how much has been spent, how much remains, and receive clear alerts when you approach or exceed your limit.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('budget')}
                  className="text-sm font-semibold text-sky-300 hover:text-white inline-flex items-center gap-1.5"
                >
                  <span>Open Monthly Budget</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 03 */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="text-xs font-semibold text-sky-700">03. Reports & Analytics</span>
                  <BarChart3 className="w-5 h-5 text-[#0f294a]" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Weekly, monthly, and income vs. expense charts
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Visual charts built directly from your actual saved transactions—never placeholder statistics. Track 7-day spending velocity, 6-month savings rate, and category splits.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('reports')}
                  className="text-sm font-semibold text-[#0f294a] hover:text-sky-700 inline-flex items-center gap-1.5"
                >
                  <span>View Reports & Charts</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 04 */}
            <div className="lg:col-span-7 bg-sky-50/70 border border-sky-200 rounded-xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="text-xs font-semibold text-sky-800">04. Smart Expense Assistant</span>
                  <Lightbulb className="w-5 h-5 text-sky-700" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Practical insights tailored to your real spending
                </h3>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                  Automatically identifies your highest spending category, detects unusual month-over-month category spikes, calculates your safe daily spend for the rest of the month, and suggests practical ways to save.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-sky-200/80">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('assistant')}
                  className="text-sm font-semibold text-[#0f294a] hover:text-sky-800 inline-flex items-center gap-1.5"
                >
                  <span>Explore Smart Assistant</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Categories & Payment Methods */}
        <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-8 py-14 border-t border-slate-200">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-sky-700">Structured Organization</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0b172a] tracking-tight mt-1 text-balance">
                8 everyday expense categories & local payment methods
              </h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Every transaction stays cleanly organized so weekly summaries and monthly category charts remain easy to read.
              </p>
              <div className="mt-6 pt-6 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Supported Payment Methods
                </p>
                <p className="text-sm text-slate-600">
                  {EXPENSE_PAYMENT_METHODS.join(' · ')}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {EXPENSE_CATEGORIES.map((cat) => (
                <div
                  key={cat}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-sky-50 text-[#0f294a] flex items-center justify-center">
                    <CategoryIcon category={cat} className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">{cat}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy & Simple Workflow */}
        <section id="privacy" className="bg-[#0b172a] text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-300">
                <ShieldCheck className="w-4 h-4" />
                <span>Private Personal Expense Management</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                Simple for daily use, built without bank credentials
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Smart Expense Assistant is strictly a personal finance tracker. It never requests bank passwords, debit card PINs, or OTPs. Your records belong exclusively to your account.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-200">
                    No bank passwords, PINs, or OTPs required
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <TrendingUp className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-200">
                    Export transactions to CSV anytime
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <BellRing className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-200">
                    Customisable ₹ monthly budget alerts
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-2xl p-7 space-y-4">
              <h3 className="text-lg font-semibold">Ready to track your expenses?</h3>
              <p className="text-sm text-slate-300">
                Sign in with Google to save your transactions securely across sessions, or explore the full tracker with sample data first.
              </p>
              <div className="space-y-3 pt-2">
                {isSignedIn ? (
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('dashboard')}
                    className="w-full py-3 px-5 text-sm font-semibold text-[#0b172a] bg-white hover:bg-sky-50 rounded-lg transition-colors"
                  >
                    Open Expense Tracker
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      className="w-full py-3 px-5 text-sm font-semibold text-[#0b172a] bg-white hover:bg-sky-50 rounded-lg transition-colors"
                    >
                      Sign in with Google
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenWorkspace('dashboard')}
                      className="w-full py-3 px-5 text-sm font-medium text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors"
                    >
                      Launch Interactive Demo
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display font-semibold text-slate-900">
              Smart Expense Assistant
            </span>
            <span aria-hidden="true">·</span>
            <span>Personal Expense Management in ₹</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-slate-900"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('categories')}
              className="hover:text-slate-900"
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('privacy')}
              className="hover:text-slate-900"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkspace('dashboard')}
              className="font-medium text-[#0f294a] hover:underline"
            >
              Expense Tracker
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Home,
  Info,
  Leaf,
  Plus,
  User,
  X,
  AlertCircle,
} from 'lucide-react';
import type { AppTab } from '../types/tea';
import { useTeaApp } from '../context/TeaAppContext';

interface AppShellProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'teas', label: 'Recipes', icon: BookOpen },
  { id: 'add', label: 'Add a Cup', icon: Plus },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
];

export function AppShell({ activeTab, onSelectTab, children }: AppShellProps) {
  const { user, notice, dismissNotice, syncError } = useTeaApp();

  return (
    <div className="min-h-screen bg-[#FAF5E8] text-[#123F29] flex flex-col">
      {/* Clean single-row Top Bar (3 zones: wordmark — desktop nav links — primary action) */}
      <header className="sticky top-0 z-30 bg-[#FAF5E8]/92 backdrop-blur-md border-b border-[#123F29]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6844] rounded-lg"
          >
            <Leaf className="w-4 h-4 text-[#1F6844]" aria-hidden="true" />
            <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#123F29]">
              Vida Sin Várices
            </span>
          </button>

          {/* Zone 2: Desktop primary navigation (5 exact destinations) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.filter((item) => item.id !== 'add').map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6844] rounded ${
                    isActive
                      ? 'text-[#123F29] font-semibold'
                      : 'text-[#123F29]/65 hover:text-[#123F29]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#1F6844] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('add')}
              className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-medium hover:bg-[#1F6844] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add a Cup
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="lg:hidden min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#123F29]/80 hover:bg-[#E8F0DF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? 'Account' : 'Guest'}
            </button>
          </div>
        </div>
      </header>

      {/* Sync error banner (only shown when real error occurs) */}
      {syncError && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-[#F4EAE8] border border-[#8C3B43]/25 text-[#6A232B] text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="leading-snug">{syncError}</p>
          </div>
        </div>
      )}

      {/* Main content area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 pb-24 lg:pb-12">
        {children}
      </main>

      {/* Quiet Health & Safety Footer */}
      <footer className="hidden lg:block border-t border-[#123F29]/10 mt-auto">
        <div className="max-w-7xl mx-auto px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#123F29]/60">
          <p className="max-w-3xl leading-relaxed">
            Vida Sin Várices Tracker organises all 30 recipes and daily habits from the uploaded
            protocol document. It does not replace professional medical advice or claim that any
            recipe treats, cures, eliminates, or reverses varicose veins.
          </p>
          <p className="whitespace-nowrap shrink-0">Source: Recipes 01–30 · Pages 1–68</p>
        </div>
      </footer>

      {/* Toast Notification */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md"
        >
          <div
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-lg text-sm font-medium border ${
              notice.tone === 'error'
                ? 'bg-[#6E252C] text-[#FAF5E8] border-[#6E252C]'
                : notice.tone === 'info'
                  ? 'bg-[#FAF5E8] text-[#123F29] border-[#123F29]/20'
                  : 'bg-[#123F29] text-[#FAF5E8] border-[#123F29]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {notice.tone === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 text-[#F4D0CE]" />
              ) : notice.tone === 'info' ? (
                <Info className="w-4 h-4 shrink-0 text-[#1F6844]" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#D9AE42]" />
              )}
              <span>{notice.message}</span>
            </div>
            <button
              type="button"
              onClick={dismissNotice}
              aria-label="Dismiss notification"
              className="p-1 opacity-75 hover:opacity-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (5 exact destinations, thumb-zone friendly) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF5E8]/95 backdrop-blur-md border-t border-[#123F29]/12 pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            if (item.id === 'add') {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab('add')}
                  aria-label="Add a Cup"
                  className="flex flex-col items-center justify-center min-h-[48px] cursor-pointer focus-visible:outline-none"
                >
                  <span
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm transition-transform active:scale-95 ${
                      isActive
                        ? 'bg-[#D9AE42] text-[#123F29]'
                        : 'bg-[#123F29] text-[#FAF5E8]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] gap-1 transition-colors cursor-pointer focus-visible:outline-none ${
                  isActive ? 'text-[#123F29]' : 'text-[#123F29]/55'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                <span className={`text-[10px] leading-none whitespace-nowrap ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

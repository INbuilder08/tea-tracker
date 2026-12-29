import React, { useMemo } from 'react';
import {
  ArrowRight,
  Clock,
  Heart,
  Plus,
  BookOpen,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useTeaApp } from '../context/TeaAppContext';
import { BotanicalIllustration } from './BotanicalIllustration';
import { CircularProgress } from './CircularProgress';
import {
  calculateStreak,
  formatCupCount,
  formatLongDate,
  getConsumedLogs,
  getGreeting,
  getLocalDateString,
  sumCups,
} from '../utils/dateStats';
import { PROTOCOL_GUIDANCE } from '../data/officialTeas';

interface HomeDashboardProps {
  onOpenAddCup: (preselectedTeaId?: string) => void;
  onOpenTeaDetail: (teaId: string) => void;
  onOpenTeas: () => void;
  onOpenPrepareTea: (teaId?: string) => void;
  onOpenProgress: () => void;
}

export function HomeDashboard({
  onOpenAddCup,
  onOpenTeaDetail,
  onOpenTeas,
  onOpenPrepareTea,
  onOpenProgress,
}: HomeDashboardProps) {
  const { teas, profile, logs, routines, toggleFavorite, isGuest, guestLogsPendingImport, importGuestLogsToAccount } =
    useTeaApp();

  const today = getLocalDateString();
  const todayLogs = useMemo(() => logs.filter((l) => l.date === today), [logs, today]);
  const todayConsumedLogs = useMemo(() => getConsumedLogs(todayLogs), [todayLogs]);
  const todayPreparedCount = useMemo(
    () => todayLogs.filter((l) => l.status === 'prepared').length,
    [todayLogs]
  );
  const cupsConsumedToday = useMemo(() => sumCups(todayConsumedLogs), [todayConsumedLogs]);
  const target = profile.dailyTarget || 3;
  const percentToday = Math.round((cupsConsumedToday / Math.max(1, target)) * 100);

  const allConsumedLogs = useMemo(() => getConsumedLogs(logs), [logs]);
  const streakDays = useMemo(() => calculateStreak(allConsumedLogs), [allConsumedLogs]);

  const favouriteTeas = useMemo(
    () => teas.filter((tea) => profile.favoriteTeaIds.includes(tea.id)),
    [profile.favoriteTeaIds, teas]
  );

  const recentlyConsumed = useMemo(() => allConsumedLogs.slice(0, 4), [allConsumedLogs]);
  const activeRoutines = useMemo(() => routines.filter((r) => r.active).slice(0, 3), [routines]);

  const firstName = profile.displayName?.trim().split(' ')[0] || 'Friend';

  return (
    <div className="space-y-8 animate-view-in">
      {/* Guest local storage migration banner (only when signed in with pending local entries) */}
      {!isGuest && guestLogsPendingImport > 0 && (
        <section className="rounded-2xl bg-[#E8F0DF] border border-[#1F6844]/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#123F29]">
            You have <span className="font-semibold tabular-nums">{guestLogsPendingImport}</span>{' '}
            local tea {guestLogsPendingImport === 1 ? 'record' : 'records'} saved on this browser.
            Would you like to move them to your synced account?
          </p>
          <button
            type="button"
            onClick={() => void importGuestLogsToAccount()}
            className="px-4 py-2 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-medium hover:bg-[#1F6844] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sync local records
          </button>
        </section>
      )}

      {/* Hero Daily Tracker Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#123F29] text-[#FAF5E8] rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#D9AE42] tracking-wide">
              {formatLongDate(today)}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#FAF5E8]">
              {getGreeting()}, {firstName}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#FAF5E8]/78 max-w-lg leading-relaxed pt-1">
              Consistency matters more than any single cup. Track the teas you prepare and consume
              from the Vida Sin Várices protocol.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAddCup()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D9AE42] text-[#123F29] text-sm font-semibold hover:bg-[#e5be57] transition-colors cursor-pointer min-h-[46px]"
            >
              <Plus className="w-4 h-4" />
              Add a Cup
            </button>
            <button
              type="button"
              onClick={() => onOpenPrepareTea()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1F6844] text-[#FAF5E8] text-sm font-medium hover:bg-[#277e53] transition-colors cursor-pointer min-h-[46px]"
            >
              <BookOpen className="w-4 h-4" />
              Prepare Your Tea
            </button>
          </div>
        </div>

        {/* Daily Progress Card */}
        <div className="lg:col-span-5 bg-white/80 border border-[#123F29]/10 rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row lg:flex-col items-center justify-between gap-5">
          <CircularProgress value={cupsConsumedToday} target={target} size={166} strokeWidth={11} />
          <div className="text-center sm:text-left lg:text-center space-y-1.5">
            <p className="font-display text-2xl font-semibold text-[#123F29] tabular-nums">
              {formatCupCount(cupsConsumedToday)} / {target} {target === 1 ? 'cup' : 'cups'} today
            </p>
            <p className="text-sm text-[#123F29]/70 tabular-nums">
              {percentToday}% of your personal daily target
            </p>
            <div className="flex items-center justify-center sm:justify-start lg:justify-center gap-2 text-xs text-[#123F29]/60 pt-1 tabular-nums">
              <span>{streakDays} day streak</span>
              <span aria-hidden="true">·</span>
              <span>{todayPreparedCount} prepared</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenProgress}
                className="text-[#1F6844] font-medium hover:underline cursor-pointer"
              >
                View stats
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Records & Active Routine */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Tea Records */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#123F29]">
              Today&apos;s Tea Records
            </h2>
            <button
              type="button"
              onClick={() => onOpenAddCup()}
              className="text-xs font-medium text-[#1F6844] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              + Log cup
            </button>
          </div>

          {todayLogs.length === 0 ? (
            <div className="rounded-3xl bg-[#E8F0DF]/65 border border-[#123F29]/10 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#123F29]">No teas recorded today yet</p>
                <p className="text-sm text-[#123F29]/70 leading-relaxed">
                  Only cups marked as consumed count toward your daily target and progress charts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenAddCup()}
                className="px-4 py-2.5 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-medium hover:bg-[#1F6844] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Record first cup
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#123F29]/10 bg-white/80 border border-[#123F29]/10 rounded-3xl overflow-hidden">
              {todayLogs.map((log) => (
                <div
                  key={log.id}
                  className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#E8F0DF]/35 transition-colors"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => (!log.isOtherTea ? onOpenTeaDetail(log.teaId) : undefined)}
                      className={`text-sm font-semibold text-[#123F29] truncate block text-left ${
                        !log.isOtherTea ? 'hover:text-[#1F6844] cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      {log.teaName}
                    </button>
                    <p className="text-xs text-[#123F29]/60 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                      <span>{log.time}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {formatCupCount(log.cups)} {log.cups === 1 ? 'cup' : 'cups'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          log.status === 'consumed'
                            ? 'text-[#1F6844] font-medium'
                            : 'text-[#9A6F1C] font-medium'
                        }
                      >
                        {log.status === 'consumed' ? 'Consumed' : 'Prepared only'}
                      </span>
                    </p>
                  </div>
                  {log.notes && (
                    <p className="hidden sm:block text-xs text-[#123F29]/55 max-w-[200px] truncate">
                      {log.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Recently Consumed (when history exists) */}
          {recentlyConsumed.length > 0 && (
            <div className="pt-2 space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-[#123F29]">
                  Recently Consumed
                </h3>
                <button
                  type="button"
                  onClick={onOpenProgress}
                  className="text-xs font-medium text-[#1F6844] hover:underline cursor-pointer"
                >
                  Full history
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recentlyConsumed.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenAddCup(item.isOtherTea ? undefined : item.teaId)}
                    className="text-left p-4 rounded-2xl bg-white/75 border border-[#123F29]/10 hover:border-[#1F6844]/35 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#123F29] truncate">{item.teaName}</p>
                    <p className="text-xs text-[#123F29]/60 mt-1 tabular-nums">
                      {item.date} · {formatCupCount(item.cups)} {item.cups === 1 ? 'cup' : 'cups'}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Favourites & Personal Routine */}
        <div className="lg:col-span-5 space-y-6">
          {/* Favourite Teas */}
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#123F29]">
                Favourite Teas
              </h2>
              <button
                type="button"
                onClick={onOpenTeas}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1F6844] hover:underline cursor-pointer"
              >
                Browse all {teas.length}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {favouriteTeas.length === 0 ? (
              <div className="rounded-3xl bg-white/75 border border-[#123F29]/10 p-5 space-y-3">
                <p className="text-sm text-[#123F29]/72 leading-relaxed">
                  Mark your preferred protocol teas with a heart to keep them one tap away here.
                </p>
                <div className="flex flex-wrap gap-2">
                  {teas.slice(0, 3).map((tea) => (
                    <button
                      key={tea.id}
                      type="button"
                      onClick={() => void toggleFavorite(tea.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E8F0DF] text-[#123F29] text-xs font-medium hover:bg-[#dce8ce] transition-colors cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 text-[#1F6844]" />
                      {tea.name.split('(')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {favouriteTeas.map((tea) => (
                  <div
                    key={tea.id}
                    className="rounded-2xl bg-white/80 border border-[#123F29]/10 p-3 flex items-center gap-3.5 hover:border-[#1F6844]/30 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenTeaDetail(tea.id)}
                      className="w-16 h-16 rounded-xl overflow-hidden shrink-0 cursor-pointer"
                      style={{ backgroundColor: tea.palette.surface }}
                    >
                      <BotanicalIllustration teaId={tea.id} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onOpenTeaDetail(tea.id)}
                        className="text-sm font-semibold text-[#123F29] hover:text-[#1F6844] text-left truncate block w-full cursor-pointer"
                      >
                        {tea.name}
                      </button>
                      <p className="text-xs text-[#123F29]/60 mt-0.5 tabular-nums">
                        {tea.recipeNumber} · {tea.preparationTime} · {tea.caffeineStatus}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenAddCup(tea.id)}
                      aria-label={`Log ${tea.name}`}
                      className="w-10 h-10 rounded-xl bg-[#E8F0DF] text-[#123F29] hover:bg-[#123F29] hover:text-[#FAF5E8] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Personal Routine Snapshot */}
          {activeRoutines.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#123F29]">
                Your Routine Reminders
              </h3>
              <div className="rounded-3xl bg-[#E8F0DF]/70 border border-[#123F29]/10 divide-y divide-[#123F29]/10">
                {activeRoutines.map((r) => (
                  <div key={r.id} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#123F29] truncate">{r.teaName}</p>
                      <p className="text-xs text-[#123F29]/60 mt-0.5 flex items-center gap-1.5 tabular-nums">
                        <Clock className="w-3 h-3" />
                        <span>{r.preferredTime}</span>
                        <span aria-hidden="true">·</span>
                        <span>{r.daysOfWeek.join(', ')}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenAddCup(r.teaId === 'other' ? undefined : r.teaId)}
                      className="text-xs font-medium text-[#1F6844] hover:underline shrink-0 cursor-pointer"
                    >
                      Log
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Core Collection Preview Note */}
          <div className="rounded-3xl bg-[#FAF5E8] border border-[#123F29]/12 p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#123F29]">
              <Sparkles className="w-3.5 h-3.5 text-[#D9AE42]" />
              <span>Protocol Source Summary</span>
            </div>
            <p className="text-xs text-[#123F29]/70 leading-relaxed">
              Includes all <strong className="font-semibold text-[#123F29]">{teas.length} official recipes and daily habits</strong>{' '}
              across Sections I–VI of {PROTOCOL_GUIDANCE.sourceTitle}.
            </p>
            <div className="flex items-start gap-2 pt-2 text-[11px] text-[#123F29]/60 leading-relaxed">
              <ShieldAlert className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#8C3B43]" />
              <span>{PROTOCOL_GUIDANCE.disclaimer}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

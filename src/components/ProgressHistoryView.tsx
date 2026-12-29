import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, Edit3, Info, Plus, Trash2 } from 'lucide-react';
import { useTeaApp } from '../context/TeaAppContext';
import {
  formatCupCount,
  formatShortDate,
  getConsumedLogs,
  getDailySeries,
  getMostConsistentWeekdays,
  getTopTeas,
  sumCups,
} from '../utils/dateStats';
import { PROTOCOL_SECTIONS } from '../data/officialTeas';
import type { TeaLogRecord } from '../types/tea';

interface ProgressHistoryViewProps {
  onEditLog: (log: TeaLogRecord) => void;
  onAddCup: () => void;
}

export function ProgressHistoryView({ onEditLog, onAddCup }: ProgressHistoryViewProps) {
  const { teas, logs, removeLog } = useTeaApp();
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const [teaFilter, setTeaFilter] = useState<string>('all');
  const [historyStatusFilter, setHistoryStatusFilter] = useState<'all' | 'consumed' | 'prepared'>(
    'all'
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const daysCount = period === 'week' ? 7 : 30;

  const filteredLogsByTea = useMemo(() => {
    if (teaFilter === 'all') return logs;
    if (teaFilter === 'other') return logs.filter((l) => l.isOtherTea);
    return logs.filter((l) => !l.isOtherTea && l.teaId === teaFilter);
  }, [logs, teaFilter]);

  // ONLY consumed logs contribute to statistics
  const consumedForStats = useMemo(
    () => getConsumedLogs(filteredLogsByTea),
    [filteredLogsByTea]
  );

  const chartSeries = useMemo(
    () => getDailySeries(consumedForStats, daysCount),
    [consumedForStats, daysCount]
  );

  const totalPeriodCups = useMemo(
    () => chartSeries.reduce((acc, point) => acc + point.cups, 0),
    [chartSeries]
  );

  const avgPerDay = useMemo(
    () => Math.round((totalPeriodCups / daysCount) * 10) / 10,
    [totalPeriodCups, daysCount]
  );

  const weeklyTotal = useMemo(
    () =>
      getDailySeries(consumedForStats, 7).reduce((acc, p) => acc + p.cups, 0),
    [consumedForStats]
  );

  const monthlyTotal = useMemo(
    () =>
      getDailySeries(consumedForStats, 30).reduce((acc, p) => acc + p.cups, 0),
    [consumedForStats]
  );

  const topTeas = useMemo(() => getTopTeas(consumedForStats), [consumedForStats]);
  const weekdayConsistency = useMemo(
    () => getMostConsistentWeekdays(consumedForStats),
    [consumedForStats]
  );
  const mostFrequentTea = topTeas[0];
  const mostConsistentDay = weekdayConsistency.find((w) => w.activeDays > 0);

  const historyRecords = useMemo(() => {
    if (historyStatusFilter === 'all') return filteredLogsByTea;
    return filteredLogsByTea.filter((l) => l.status === historyStatusFilter);
  }, [filteredLogsByTea, historyStatusFilter]);

  // Group history by date
  const groupedHistory = useMemo(() => {
    const map = new Map<string, TeaLogRecord[]>();
    for (const log of historyRecords) {
      const list = map.get(log.date) || [];
      list.push(log);
      map.set(log.date, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [historyRecords]);

  return (
    <div className="space-y-8 animate-view-in">
      {/* Header & Tea Filter */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#1F6844]">Consumed Cups Only</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123F29]">
            Progress &amp; History
          </h1>
          <p className="text-sm text-[#123F29]/72 max-w-2xl">
            Review your weekly and monthly consistency. Statistics reflect recorded consumption
            habits only and are not evidence of medical improvement.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="stats-tea-filter" className="sr-only">
            Filter by recipe
          </label>
          <select
            id="stats-tea-filter"
            value={teaFilter}
            onChange={(e) => setTeaFilter(e.target.value)}
            className="h-11 px-3.5 rounded-xl bg-white/85 border border-[#123F29]/15 text-xs font-medium text-[#123F29] focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40 cursor-pointer max-w-[220px]"
          >
            <option value="all">All recipes</option>
            {PROTOCOL_SECTIONS.map((section) => {
              const items = teas.filter((t) => t.section === section);
              if (items.length === 0) return null;
              return (
                <optgroup key={section} label={section}>
                  {items.map((tea) => (
                    <option key={tea.id} value={tea.id}>
                      {tea.recipeNumber} · {tea.name}
                    </option>
                  ))}
                </optgroup>
              );
            })}
            <option value="other">Other Tea entries</option>
          </select>

          <div className="inline-flex p-1 rounded-xl bg-[#E8F0DF]">
            <button
              type="button"
              onClick={() => setPeriod('week')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                period === 'week'
                  ? 'bg-[#123F29] text-[#FAF5E8]'
                  : 'text-[#123F29]/75 hover:text-[#123F29]'
              }`}
            >
              7 days
            </button>
            <button
              type="button"
              onClick={() => setPeriod('month')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                period === 'month'
                  ? 'bg-[#123F29] text-[#FAF5E8]'
                  : 'text-[#123F29]/75 hover:text-[#123F29]'
              }`}
            >
              30 days
            </button>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-white/85 border border-[#123F29]/10 p-5 space-y-1">
          <p className="text-xs text-[#123F29]/60">Last 7 days</p>
          <p className="font-display text-3xl sm:text-4xl font-semibold text-[#123F29] tabular-nums">
            {formatCupCount(Math.round(weeklyTotal * 10) / 10)}
          </p>
          <p className="text-xs text-[#1F6844]">cups consumed</p>
        </div>
        <div className="rounded-3xl bg-white/85 border border-[#123F29]/10 p-5 space-y-1">
          <p className="text-xs text-[#123F29]/60">Last 30 days</p>
          <p className="font-display text-3xl sm:text-4xl font-semibold text-[#123F29] tabular-nums">
            {formatCupCount(Math.round(monthlyTotal * 10) / 10)}
          </p>
          <p className="text-xs text-[#1F6844]">cups consumed</p>
        </div>
        <div className="rounded-3xl bg-white/85 border border-[#123F29]/10 p-5 space-y-1">
          <p className="text-xs text-[#123F29]/60">Daily average ({period})</p>
          <p className="font-display text-3xl sm:text-4xl font-semibold text-[#123F29] tabular-nums">
            {avgPerDay}
          </p>
          <p className="text-xs text-[#123F29]/60">cups / day</p>
        </div>
        <div className="rounded-3xl bg-white/85 border border-[#123F29]/10 p-5 space-y-1">
          <p className="text-xs text-[#123F29]/60">Most consistent day</p>
          <p className="font-display text-3xl sm:text-4xl font-semibold text-[#123F29]">
            {mostConsistentDay ? mostConsistentDay.day : '—'}
          </p>
          <p className="text-xs text-[#123F29]/60 truncate tabular-nums">
            {mostConsistentDay
              ? `${mostConsistentDay.activeDays} active ${mostConsistentDay.activeDays === 1 ? 'day' : 'days'}`
              : 'No data yet'}
          </p>
        </div>
      </section>

      {/* Chart + Most Frequently Consumed */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-[#123F29]">
              Daily Cups Consumed
            </h2>
            <span className="text-xs text-[#123F29]/60 tabular-nums">
              {formatCupCount(Math.round(totalPeriodCups * 10) / 10)} cups in last {daysCount} days
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSeries} margin={{ top: 10, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#123F29" strokeOpacity={0.08} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#123F29', fillOpacity: 0.6, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={period === 'week' ? 0 : 4}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#123F29', fillOpacity: 0.6, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#E8F0DF', opacity: 0.6 }}
                  contentStyle={{
                    backgroundColor: '#123F29',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#FAF5E8',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#D9AE42' }}
                  formatter={(value) => [`${value ?? 0} cups`, 'Consumed']}
                />
                <Bar dataKey="cups" fill="#1F6844" radius={[6, 6, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#123F29]">
              Most Consumed Recipes
            </h2>

            {topTeas.length === 0 ? (
              <p className="text-sm text-[#123F29]/65 leading-relaxed">
                Start recording consumed entries to see which recipes appear most often in your routine.
              </p>
            ) : (
              <div className="space-y-3">
                {topTeas.slice(0, 5).map((item) => {
                  const maxCups = mostFrequentTea?.cups || 1;
                  const pct = Math.round((item.cups / maxCups) * 100);
                  return (
                    <div key={`${item.teaId}-${item.teaName}`} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-[#123F29] truncate">{item.teaName}</span>
                        <span className="text-[#123F29]/65 tabular-nums shrink-0">
                          {formatCupCount(item.cups)} cups
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E8F0DF] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1F6844] transition-all duration-300"
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#FAF5E8] border border-[#123F29]/10 p-3.5 flex items-start gap-2 text-[11px] text-[#123F29]/65 leading-relaxed">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#1F6844]" />
            <span>
              Prepared-only records appear in your history below, while statistics count only
              consumed cups.
            </span>
          </div>
        </div>
      </section>

      {/* Tea History */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-3xl font-semibold text-[#123F29]">Protocol History</h2>
            <span className="text-xs text-[#123F29]/60 tabular-nums">
              {historyRecords.length} {historyRecords.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-[#E8F0DF]">
              {(['all', 'consumed', 'prepared'] as const).map((statusOption) => (
                <button
                  key={statusOption}
                  type="button"
                  onClick={() => setHistoryStatusFilter(statusOption)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                    historyStatusFilter === statusOption
                      ? 'bg-[#123F29] text-[#FAF5E8]'
                      : 'text-[#123F29]/75 hover:text-[#123F29]'
                  }`}
                >
                  {statusOption}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onAddCup}
              className="h-9 px-3.5 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-medium inline-flex items-center gap-1 hover:bg-[#1F6844] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>

        {groupedHistory.length === 0 ? (
          <div className="rounded-3xl bg-white/75 border border-[#123F29]/10 p-10 text-center space-y-2">
            <Calendar className="w-7 h-7 text-[#1F6844]/60 mx-auto" />
            <p className="font-display text-2xl font-semibold text-[#123F29]">
              No protocol records yet
            </p>
            <p className="text-sm text-[#123F29]/65 max-w-md mx-auto">
              Every recipe you prepare or consume will be logged here by date so you can edit or
              review your history anytime.
            </p>
            <button
              type="button"
              onClick={onAddCup}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-medium cursor-pointer"
            >
              Record your first cup
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedHistory.map(([dateKey, items]) => {
              const dayConsumed = sumCups(getConsumedLogs(items));
              return (
                <div
                  key={dateKey}
                  className="bg-white/85 border border-[#123F29]/10 rounded-3xl overflow-hidden"
                >
                  <div className="px-5 py-3 bg-[#E8F0DF]/55 border-b border-[#123F29]/8 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#123F29] tabular-nums">
                      {formatShortDate(dateKey)} ({dateKey})
                    </span>
                    <span className="text-[#123F29]/65 tabular-nums">
                      {formatCupCount(dayConsumed)} consumed
                    </span>
                  </div>

                  <div className="divide-y divide-[#123F29]/8">
                    {items.map((record) => {
                      const confirmingDelete = confirmDeleteId === record.id;
                      return (
                        <div
                          key={record.id}
                          className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-semibold text-[#123F29]">
                              {record.teaName}
                              {record.isOtherTea && (
                                <span className="text-[11px] font-normal text-[#123F29]/55 ml-2">
                                  Other Tea
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-[#123F29]/62 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                              <span>{record.time}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {formatCupCount(record.cups)}{' '}
                                {record.cups === 1 ? 'cup' : 'cups'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  record.status === 'consumed'
                                    ? 'text-[#1F6844] font-medium'
                                    : 'text-[#9A6F1C] font-medium'
                                }
                              >
                                {record.status === 'consumed' ? 'Consumed' : 'Prepared'}
                              </span>
                            </p>
                            {record.notes && (
                              <p className="text-xs text-[#123F29]/70 leading-relaxed">
                                {record.notes}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {confirmingDelete ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    void removeLog(record.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-[#8C3B43] text-[#FAF5E8] text-xs font-medium cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-3 py-1.5 rounded-lg bg-[#E8F0DF] text-[#123F29] text-xs font-medium cursor-pointer"
                                >
                                  Keep
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onEditLog(record)}
                                  aria-label={`Edit ${record.teaName} record`}
                                  className="w-9 h-9 rounded-xl bg-[#FAF5E8] border border-[#123F29]/12 flex items-center justify-center text-[#123F29]/75 hover:bg-[#E8F0DF] hover:text-[#123F29] transition-colors cursor-pointer"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(record.id)}
                                  aria-label={`Delete ${record.teaName} record`}
                                  className="w-9 h-9 rounded-xl bg-[#FAF5E8] border border-[#123F29]/12 flex items-center justify-center text-[#8C3B43]/80 hover:bg-[#F4EAE8] hover:text-[#8C3B43] transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

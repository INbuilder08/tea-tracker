import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  Clock,
  Database,
  LogIn,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useTeaApp } from '../context/TeaAppContext';
import { PROTOCOL_GUIDANCE, PROTOCOL_SECTIONS } from '../data/officialTeas';
import type { Weekday } from '../types/tea';
import { MAX_LIMITS } from '../types/tea';

const WEEKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function ProfileView() {
  const {
    user,
    isGuest,
    isAdmin,
    profile,
    teas,
    routines,
    signInWithGoogle,
    signOutUser,
    updateDailyTarget,
    updateDisplayName,
    updateProtocolStartDate,
    saveRoutine,
    removeRoutine,
    publishCatalog,
    guestLogsPendingImport,
    importGuestLogsToAccount,
  } = useTeaApp();

  const [nameInput, setNameInput] = useState(profile.displayName);
  const [targetInput, setTargetInput] = useState(profile.dailyTarget);
  const [startDateInput, setStartDateInput] = useState(profile.protocolStartDate || '');
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    setNameInput(profile.displayName);
    setTargetInput(profile.dailyTarget);
    setStartDateInput(profile.protocolStartDate || '');
  }, [profile.uid, profile.displayName, profile.dailyTarget, profile.protocolStartDate]);

  // Routine form state
  const [showRoutineForm, setShowRoutineForm] = useState(false);
  const [routineTeaId, setRoutineTeaId] = useState(teas[0]?.id || 'tea-01');
  const [routineTime, setRoutineTime] = useState('08:30');
  const [routineCups, setRoutineCups] = useState(1);
  const [routineDays, setRoutineDays] = useState<Weekday[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [routineReminder, setRoutineReminder] = useState(true);
  const [routineNote, setRoutineNote] = useState('');

  const toggleDay = (day: Weekday) => {
    setRoutineDays((prev) =>
      prev.includes(day)
        ? prev.length > 1
          ? prev.filter((d) => d !== day)
          : prev
        : [...prev, day]
    );
  };

  const handleAddRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    const tea = teas.find((t) => t.id === routineTeaId);
    const saved = await saveRoutine({
      teaId: tea?.id || 'other',
      teaName: tea?.name || 'Protocol Recipe',
      preferredTime: routineTime,
      reminderEnabled: routineReminder,
      reminderNote: routineNote.trim().slice(0, MAX_LIMITS.REMINDER_NOTE),
      daysOfWeek: routineDays,
      cupsPlanned: routineCups,
      active: true,
    });
    if (saved) {
      setShowRoutineForm(false);
      setRoutineNote('');
    }
  };

  return (
    <div className="space-y-8 animate-view-in max-w-5xl mx-auto">
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-[#1F6844]">Account, Preferences &amp; Routine</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123F29]">
          Profile
        </h1>
      </div>

      {/* Account & Sync */}
      <section className="bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#1F6844]">
            {isGuest ? 'Local Browser Storage' : 'Cloud Synced Account'}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#123F29]">
            {profile.displayName}
          </h2>
          <p className="text-xs text-[#123F29]/65">
            {isGuest
              ? 'Sign in with Google to save your records, favourites, and routines across devices.'
              : user?.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!isGuest && guestLogsPendingImport > 0 && (
            <button
              type="button"
              onClick={() => void importGuestLogsToAccount()}
              className="px-4 py-2.5 rounded-xl bg-[#E8F0DF] text-[#123F29] text-xs font-semibold hover:bg-[#dce8ce] transition-colors cursor-pointer"
            >
              Sync {guestLogsPendingImport} local
            </button>
          )}
          {isGuest ? (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#123F29] text-[#FAF5E8] text-sm font-medium hover:bg-[#1F6844] transition-colors cursor-pointer min-h-[44px]"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#123F29]/20 text-[#123F29] text-xs font-medium hover:bg-[#E8F0DF] transition-colors cursor-pointer min-h-[42px]"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          )}
        </div>
      </section>

      {/* Personal Preferences & Daily Target */}
      <section className="bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-[#123F29]">
          Personal Preferences
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="block text-xs font-semibold text-[#123F29]">
              Display Name
            </label>
            <div className="flex gap-2">
              <input
                id="profile-name"
                type="text"
                maxLength={MAX_LIMITS.DISPLAY_NAME}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-[#FAF5E8] border border-[#123F29]/15 text-sm text-[#123F29] focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40"
              />
              <button
                type="button"
                onClick={() => void updateDisplayName(nameInput)}
                className="px-4 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-medium hover:bg-[#1F6844] transition-colors cursor-pointer shrink-0"
              >
                Save
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="daily-target" className="block text-xs font-semibold text-[#123F29]">
              Personal Daily Cup Target
            </label>
            <div className="flex items-center gap-2">
              <input
                id="daily-target"
                type="number"
                min={MAX_LIMITS.DAILY_TARGET_MIN}
                max={MAX_LIMITS.DAILY_TARGET_MAX}
                value={targetInput}
                onChange={(e) =>
                  setTargetInput(
                    Math.min(
                      MAX_LIMITS.DAILY_TARGET_MAX,
                      Math.max(MAX_LIMITS.DAILY_TARGET_MIN, Number(e.target.value) || 1)
                    )
                  )
                }
                className="w-24 h-11 px-3.5 rounded-xl bg-[#FAF5E8] border border-[#123F29]/15 text-sm font-semibold tabular-nums text-[#123F29] focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40"
              />
              <button
                type="button"
                onClick={() => void updateDailyTarget(targetInput)}
                className="h-11 px-4 rounded-xl bg-[#1F6844] text-[#FAF5E8] text-xs font-medium hover:bg-[#123F29] transition-colors cursor-pointer whitespace-nowrap"
              >
                Update
              </button>
            </div>
            <p className="text-[11px] text-[#123F29]/60">
              Choose 1–20 cups to fit your schedule.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="protocol-start" className="block text-xs font-semibold text-[#123F29]">
              Optional Protocol Start Date
            </label>
            <div className="flex gap-2">
              <input
                id="protocol-start"
                type="date"
                value={startDateInput}
                onChange={(e) => setStartDateInput(e.target.value)}
                className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#FAF5E8] border border-[#123F29]/15 text-sm tabular-nums text-[#123F29] focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40"
              />
              <button
                type="button"
                disabled={!startDateInput}
                onClick={() => void updateProtocolStartDate(startDateInput)}
                className="px-4 rounded-xl bg-[#E8F0DF] text-[#123F29] text-xs font-medium hover:bg-[#dce8ce] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                Save
              </button>
            </div>
            <p className="text-[11px] text-[#123F29]/60">{PROTOCOL_GUIDANCE.duration}</p>
          </div>
        </div>
      </section>

      {/* Personal Routine Builder (flexible, supports all 30 protocol recipes) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#123F29]">
              Personal Routine
            </h2>
            <p className="text-xs text-[#123F29]/68 mt-0.5">
              Organise your preferred recipes, times, days, and reminder notes at your own pace.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRoutineForm((s) => !s)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-medium hover:bg-[#1F6844] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            {showRoutineForm ? 'Close form' : 'Add routine item'}
          </button>
        </div>

        {showRoutineForm && (
          <form
            onSubmit={(e) => void handleAddRoutine(e)}
            className="bg-[#E8F0DF]/75 border border-[#123F29]/12 rounded-3xl p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <label htmlFor="routine-tea" className="block text-xs font-semibold text-[#123F29]">
                  Preferred Recipe
                </label>
                <select
                  id="routine-tea"
                  value={routineTeaId}
                  onChange={(e) => setRoutineTeaId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#123F29]/15 text-sm text-[#123F29]"
                >
                  {PROTOCOL_SECTIONS.map((section) => (
                    <optgroup key={section} label={section}>
                      {teas
                        .filter((t) => t.section === section)
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.recipeNumber} — {t.name}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="routine-time" className="block text-xs font-semibold text-[#123F29]">
                  Preferred Time
                </label>
                <input
                  id="routine-time"
                  type="time"
                  value={routineTime}
                  onChange={(e) => setRoutineTime(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#123F29]/15 text-sm tabular-nums text-[#123F29]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#123F29]">Days</span>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS.map((day) => {
                  const selected = routineDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#123F29] text-[#FAF5E8]'
                          : 'bg-white text-[#123F29]/75 border border-[#123F29]/12'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div className="space-y-1">
                <label htmlFor="routine-cups" className="block text-xs font-semibold text-[#123F29]">
                  Planned Servings
                </label>
                <input
                  id="routine-cups"
                  type="number"
                  min={1}
                  max={10}
                  value={routineCups}
                  onChange={(e) =>
                    setRoutineCups(Math.min(10, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#123F29]/15 text-sm tabular-nums text-[#123F29]"
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label htmlFor="routine-note" className="block text-xs font-semibold text-[#123F29]">
                  Reminder Note (optional)
                </label>
                <input
                  id="routine-note"
                  type="text"
                  maxLength={MAX_LIMITS.REMINDER_NOTE}
                  value={routineNote}
                  onChange={(e) => setRoutineNote(e.target.value)}
                  placeholder="e.g. Enjoy warm after my afternoon walk"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#123F29]/15 text-sm text-[#123F29]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setRoutineReminder((r) => !r)}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#123F29] cursor-pointer"
              >
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                    routineReminder
                      ? 'bg-[#1F6844] border-[#1F6844] text-[#FAF5E8]'
                      : 'bg-white border-[#123F29]/30'
                  }`}
                >
                  {routineReminder && <Check className="w-3.5 h-3.5" />}
                </span>
                Show reminder marker on Home dashboard
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-semibold hover:bg-[#1F6844] transition-colors cursor-pointer"
              >
                Save to routine
              </button>
            </div>
          </form>
        )}

        {routines.length === 0 ? (
          <div className="rounded-3xl bg-white/75 border border-[#123F29]/10 p-6 text-sm text-[#123F29]/70">
            No routine items yet. Add the recipes and times that suit your own daily schedule.
          </div>
        ) : (
          <div className="divide-y divide-[#123F29]/10 bg-white/85 border border-[#123F29]/10 rounded-3xl overflow-hidden">
            {routines.map((item) => (
              <div
                key={item.id}
                className="px-5 py-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <p
                      className={`text-sm font-semibold truncate ${
                        item.active ? 'text-[#123F29]' : 'text-[#123F29]/45 line-through'
                      }`}
                    >
                      {item.teaName}
                    </p>
                    {item.reminderEnabled && (
                      <Bell className="w-3.5 h-3.5 text-[#D9AE42] shrink-0" aria-label="Reminder enabled" />
                    )}
                  </div>
                  <p className="text-xs text-[#123F29]/62 flex flex-wrap items-center gap-x-2 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.preferredTime}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.cupsPlanned} {item.cupsPlanned === 1 ? 'cup' : 'cups'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.daysOfWeek.join(', ')}</span>
                  </p>
                  {item.reminderNote && (
                    <p className="text-xs text-[#123F29]/70">{item.reminderNote}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void saveRoutine(
                        {
                          teaId: item.teaId,
                          teaName: item.teaName,
                          preferredTime: item.preferredTime,
                          reminderEnabled: item.reminderEnabled,
                          reminderNote: item.reminderNote,
                          daysOfWeek: item.daysOfWeek,
                          cupsPlanned: item.cupsPlanned,
                          active: !item.active,
                        },
                        item.id
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      item.active
                        ? 'bg-[#E8F0DF] text-[#123F29]'
                        : 'bg-[#FAF5E8] border border-[#123F29]/15 text-[#123F29]/65'
                    }`}
                  >
                    {item.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeRoutine(item.id)}
                    aria-label={`Remove ${item.teaName} from routine`}
                    className="w-9 h-9 rounded-xl bg-[#FAF5E8] border border-[#123F29]/12 flex items-center justify-center text-[#8C3B43]/80 hover:bg-[#F4EAE8] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Admin Catalog Sync (visible only to verified admin) */}
      {isAdmin && (
        <section className="rounded-3xl bg-[#E8F0DF]/75 border border-[#1F6844]/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#123F29] flex items-center gap-1.5">
              <Database className="w-4 h-4 text-[#1F6844]" />
              Administrator Catalog Sync
            </p>
            <p className="text-xs text-[#123F29]/72">
              Publish all {teas.length} official protocol recipes to the read-only Firestore{' '}
              <code>/teas</code> collection.
            </p>
          </div>
          <button
            type="button"
            disabled={publishing}
            onClick={async () => {
              setPublishing(true);
              await publishCatalog();
              setPublishing(false);
            }}
            className="px-4 py-2.5 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-medium hover:bg-[#1F6844] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {publishing ? 'Publishing...' : `Publish all ${teas.length} recipes`}
          </button>
        </section>
      )}

      {/* Health & Safety Notice */}
      <section className="rounded-3xl bg-[#F4EAE8] border border-[#8C3B43]/20 p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#6A232B]">
          <ShieldAlert className="w-4 h-4 text-[#8C3B43]" />
          <span>Health, Safety &amp; Protocol Guidance</span>
        </div>
        <div className="space-y-2 text-xs text-[#561C22] leading-relaxed">
          <p>{PROTOCOL_GUIDANCE.basics}</p>
          <p>
            <strong>Important:</strong> {PROTOCOL_GUIDANCE.importantWarning}
          </p>
          <p>
            <strong>Get help urgently:</strong> {PROTOCOL_GUIDANCE.urgentCare}
          </p>
          <p className="pt-1 border-t border-[#8C3B43]/15">{PROTOCOL_GUIDANCE.disclaimer}</p>
        </div>
      </section>
    </div>
  );
}

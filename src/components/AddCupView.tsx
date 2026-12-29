import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  Coffee,
  Minus,
  Plus,
} from 'lucide-react';
import { useTeaApp } from '../context/TeaAppContext';
import { BotanicalIllustration } from './BotanicalIllustration';
import { getLocalDateString, getLocalTimeString } from '../utils/dateStats';
import { MAX_LIMITS, type LogStatus, type TeaLogRecord } from '../types/tea';
import { PROTOCOL_SECTIONS } from '../data/officialTeas';

interface AddCupViewProps {
  preselectedTeaId?: string;
  editingLog?: TeaLogRecord | null;
  onSaved: () => void;
  onCancel: () => void;
  onOpenPrepareTea: (teaId: string) => void;
}

export function AddCupView({
  preselectedTeaId,
  editingLog,
  onSaved,
  onCancel,
  onOpenPrepareTea,
}: AddCupViewProps) {
  const { teas, saveLog } = useTeaApp();

  const initialSelection = useMemo(() => {
    if (editingLog) return editingLog.isOtherTea ? 'other' : editingLog.teaId;
    if (preselectedTeaId && teas.some((t) => t.id === preselectedTeaId)) return preselectedTeaId;
    return teas[0]?.id || 'other';
  }, [editingLog, preselectedTeaId, teas]);

  const [selectedTeaId, setSelectedTeaId] = useState<string>(initialSelection);
  const [otherTeaName, setOtherTeaName] = useState(
    editingLog?.isOtherTea ? editingLog.teaName : ''
  );
  const [date, setDate] = useState(editingLog?.date || getLocalDateString());
  const [time, setTime] = useState(editingLog?.time || getLocalTimeString());
  const [cups, setCups] = useState<number>(editingLog?.cups || 1);
  const [status, setStatus] = useState<LogStatus>(editingLog?.status || 'consumed');
  const [notes, setNotes] = useState(editingLog?.notes || '');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedTeaId(initialSelection);
    setOtherTeaName(editingLog?.isOtherTea ? editingLog.teaName : '');
    setDate(editingLog?.date || getLocalDateString());
    setTime(editingLog?.time || getLocalTimeString());
    setCups(editingLog?.cups || 1);
    setStatus(editingLog?.status || 'consumed');
    setNotes(editingLog?.notes || '');
    setFormError(null);
  }, [editingLog, initialSelection]);

  const isOtherTea = selectedTeaId === 'other';
  const selectedOfficialTea = useMemo(
    () => (isOtherTea ? undefined : teas.find((t) => t.id === selectedTeaId)),
    [isOtherTea, selectedTeaId, teas]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (isOtherTea && !otherTeaName.trim()) {
      setFormError('Please enter the name of the tea you are recording.');
      return;
    }

    const teaName = isOtherTea
      ? otherTeaName.trim().slice(0, MAX_LIMITS.TEA_NAME)
      : selectedOfficialTea?.name || 'Protocol Recipe';

    const category = isOtherTea
      ? 'Other tea'
      : selectedOfficialTea?.category || 'Herbal tea';

    setSubmitting(true);
    const saved = await saveLog(
      {
        teaId: isOtherTea ? 'other' : selectedOfficialTea?.id || 'other',
        teaName,
        isOtherTea,
        category,
        date,
        time,
        cups,
        status,
        notes: notes.trim().slice(0, MAX_LIMITS.NOTES),
      },
      editingLog?.id
    );
    setSubmitting(false);

    if (saved) {
      onSaved();
    }
  };

  return (
    <div className="space-y-6 animate-view-in max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div>
          {editingLog && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#123F29]/70 hover:text-[#123F29] mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Cancel edit
            </button>
          )}
          <p className="text-xs font-medium text-[#1F6844]">
            {editingLog ? 'Update Record' : 'Connected to All 30 Protocol Recipes'}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123F29]">
            {editingLog ? 'Edit Entry' : 'Add a Cup or Recipe'}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Column */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-7 bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 sm:p-7 space-y-5"
        >
          {/* 1. Tea / Recipe Selection */}
          <div className="space-y-2">
            <label htmlFor="tea-select" className="block text-sm font-semibold text-[#123F29]">
              Select Tea or Protocol Recipe
            </label>
            <select
              id="tea-select"
              value={selectedTeaId}
              onChange={(e) => {
                setSelectedTeaId(e.target.value);
                setFormError(null);
              }}
              className="w-full h-12 px-4 rounded-xl bg-[#FAF5E8] border border-[#123F29]/18 text-sm text-[#123F29] font-medium focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40 cursor-pointer"
            >
              {PROTOCOL_SECTIONS.map((section) => (
                <optgroup key={section} label={section}>
                  {teas
                    .filter((item) => item.section === section)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.recipeNumber} — {item.name}
                      </option>
                    ))}
                </optgroup>
              ))}
              <optgroup label="Custom">
                <option value="other">Other Tea (not in the official library)</option>
              </optgroup>
            </select>

            {isOtherTea && (
              <div className="pt-2 space-y-1.5">
                <label htmlFor="other-tea-name" className="block text-xs font-medium text-[#123F29]/75">
                  Other tea name
                </label>
                <input
                  id="other-tea-name"
                  type="text"
                  maxLength={MAX_LIMITS.TEA_NAME}
                  value={otherTeaName}
                  onChange={(e) => setOtherTeaName(e.target.value)}
                  placeholder="e.g. Chamomile tea"
                  className="w-full h-11 px-4 rounded-xl bg-white border border-[#123F29]/18 text-sm text-[#123F29] focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40"
                />
                <p className="text-[11px] text-[#123F29]/60">
                  Recording an unlisted tea saves to your personal log without modifying the
                  official protocol tea collection.
                </p>
              </div>
            )}
          </div>

          {/* 2. Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="log-date" className="block text-sm font-semibold text-[#123F29]">
                Date
              </label>
              <input
                id="log-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full h-11 px-3.5 rounded-xl bg-[#FAF5E8] border border-[#123F29]/18 text-sm text-[#123F29] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="log-time" className="block text-sm font-semibold text-[#123F29]">
                Time
              </label>
              <input
                id="log-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="w-full h-11 px-3.5 rounded-xl bg-[#FAF5E8] border border-[#123F29]/18 text-sm text-[#123F29] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40"
              />
            </div>
          </div>

          {/* 3. Number of Cups */}
          <div className="space-y-2">
            <label htmlFor="log-cups" className="block text-sm font-semibold text-[#123F29]">
              Number of Cups
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-[#123F29]/18 bg-[#FAF5E8] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setCups((c) => Math.max(0.5, Math.round((c - 0.5) * 2) / 2))}
                  aria-label="Decrease cups"
                  className="w-11 h-11 flex items-center justify-center text-[#123F29] hover:bg-[#E8F0DF] transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  id="log-cups"
                  type="number"
                  step="0.5"
                  min={MAX_LIMITS.CUPS_MIN}
                  max={MAX_LIMITS.CUPS_MAX}
                  value={cups}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (Number.isFinite(val)) {
                      setCups(Math.min(MAX_LIMITS.CUPS_MAX, Math.max(MAX_LIMITS.CUPS_MIN, val)));
                    }
                  }}
                  className="w-16 h-11 text-center text-sm font-semibold text-[#123F29] bg-transparent tabular-nums focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCups((c) => Math.min(MAX_LIMITS.CUPS_MAX, Math.round((c + 0.5) * 2) / 2))
                  }
                  aria-label="Increase cups"
                  className="w-11 h-11 flex items-center justify-center text-[#123F29] hover:bg-[#E8F0DF] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {[0.5, 1, 2, 3].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCups(preset)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                      cups === preset
                        ? 'bg-[#1F6844] text-[#FAF5E8]'
                        : 'bg-[#E8F0DF]/75 text-[#123F29] hover:bg-[#E8F0DF]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Status: Prepared vs Consumed */}
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-[#123F29]">Status</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStatus('consumed')}
                className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer min-h-[56px] ${
                  status === 'consumed'
                    ? 'bg-[#123F29] text-[#FAF5E8] border-[#123F29]'
                    : 'bg-[#FAF5E8] text-[#123F29] border-[#123F29]/15 hover:bg-[#E8F0DF]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">Consumed</span>
                  {status === 'consumed' && <Check className="w-4 h-4 text-[#D9AE42]" />}
                </div>
                <p
                  className={`text-[11px] mt-0.5 ${
                    status === 'consumed' ? 'text-[#FAF5E8]/75' : 'text-[#123F29]/60'
                  }`}
                >
                  Counts toward daily stats
                </p>
              </button>

              <button
                type="button"
                onClick={() => setStatus('prepared')}
                className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer min-h-[56px] ${
                  status === 'prepared'
                    ? 'bg-[#D9AE42]/28 text-[#123F29] border-[#B88D26]'
                    : 'bg-[#FAF5E8] text-[#123F29] border-[#123F29]/15 hover:bg-[#E8F0DF]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">Prepared</span>
                  {status === 'prepared' && <Coffee className="w-4 h-4 text-[#7F5D14]" />}
                </div>
                <p className="text-[11px] text-[#123F29]/65 mt-0.5">
                  Brewed, not yet consumed
                </p>
              </button>
            </div>
          </div>

          {/* 5. Optional Notes */}
          <div className="space-y-1.5">
            <label htmlFor="log-notes" className="block text-sm font-semibold text-[#123F29]">
              Optional Notes
            </label>
            <textarea
              id="log-notes"
              rows={3}
              maxLength={MAX_LIMITS.NOTES}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any personal observations (e.g. had warm after lunch, added honey as directed)..."
              className="w-full p-3.5 rounded-xl bg-[#FAF5E8] border border-[#123F29]/18 text-sm text-[#123F29] placeholder:text-[#123F29]/45 focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40 resize-none"
            />
            <p className="text-[11px] text-[#123F29]/50 text-right tabular-nums">
              {notes.length} / {MAX_LIMITS.NOTES}
            </p>
          </div>

          {formError && (
            <p className="text-sm text-[#8C3B43] font-medium" role="alert">
              {formError}
            </p>
          )}

          {/* Submit */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 h-12 rounded-xl bg-[#123F29] text-[#FAF5E8] text-sm font-semibold hover:bg-[#1F6844] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Saving...'
                : editingLog
                  ? 'Save Changes'
                  : status === 'consumed'
                    ? 'Record Consumed Cup'
                    : 'Log Prepared Tea'}
            </button>
            {editingLog && (
              <button
                type="button"
                onClick={onCancel}
                className="h-12 px-5 rounded-xl border border-[#123F29]/20 text-sm font-medium text-[#123F29] hover:bg-[#E8F0DF] transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Smart Tea Information Panel */}
        <aside className="lg:col-span-5 space-y-4">
          {selectedOfficialTea ? (
            <div className="bg-[#E8F0DF]/75 border border-[#123F29]/10 rounded-3xl overflow-hidden">
              <div
                className="h-40 flex items-center justify-center p-4"
                style={{ backgroundColor: selectedOfficialTea.palette.surface }}
              >
                <BotanicalIllustration teaId={selectedOfficialTea.id} className="w-44 h-36" />
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <p className="text-xs text-[#1F6844] font-medium tabular-nums">
                    Recipe {selectedOfficialTea.recipeNumber} · {selectedOfficialTea.preparationTime} ·{' '}
                    {selectedOfficialTea.caffeineStatus}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#123F29] mt-1">
                    {selectedOfficialTea.name}
                  </h2>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#123F29]">Main Ingredients</h3>
                  <ul className="space-y-1 text-xs text-[#123F29]/82">
                    {selectedOfficialTea.ingredients.map((ing, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#1F6844]">•</span>
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xs font-semibold text-[#123F29]">Preparation Instructions</h3>
                  <p className="text-xs text-[#123F29]/80 leading-relaxed">
                    {selectedOfficialTea.method}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F4EAE8] border border-[#8C3B43]/15 p-3.5 flex items-start gap-2 text-[11px] text-[#561C22] leading-relaxed">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#8C3B43]" />
                  <span>{selectedOfficialTea.caution}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenPrepareTea(selectedOfficialTea.id)}
                  className="w-full h-11 rounded-xl bg-white/90 border border-[#123F29]/15 text-xs font-semibold text-[#123F29] hover:bg-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Open step-by-step timer
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#E8F0DF]/65 border border-[#123F29]/10 rounded-3xl p-6 space-y-4">
              <div className="h-32 flex items-center justify-center">
                <BotanicalIllustration teaId="other" className="w-40 h-32" />
              </div>
              <div className="space-y-2 text-center">
                <h2 className="font-display text-2xl font-semibold text-[#123F29]">
                  Other Tea
                </h2>
                <p className="text-xs text-[#123F29]/72 leading-relaxed">
                  Log any herbal or regular tea outside the Vida Sin Várices protocol here. Your
                  official tea library stays completely unchanged.
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

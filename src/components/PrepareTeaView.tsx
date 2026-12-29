import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { useTeaApp } from '../context/TeaAppContext';
import { BotanicalIllustration } from './BotanicalIllustration';
import { formatTimer } from '../utils/dateStats';
import { PROTOCOL_SECTIONS } from '../data/officialTeas';

interface PrepareTeaViewProps {
  initialTeaId?: string;
  onBack: () => void;
  onLogTea: (teaId: string) => void;
}

export function PrepareTeaView({ initialTeaId, onBack, onLogTea }: PrepareTeaViewProps) {
  const { teas } = useTeaApp();
  const [selectedTeaId, setSelectedTeaId] = useState(
    initialTeaId && teas.some((t) => t.id === initialTeaId) ? initialTeaId : teas[0]?.id || ''
  );
  const [checkedIngredients, setCheckedIngredients] = useState<number[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const selectedTea = teas.find((t) => t.id === selectedTeaId) || teas[0];

  const [secondsLeft, setSecondsLeft] = useState(selectedTea?.brewingSeconds || 0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Reset checklist & timer whenever user picks another recipe
  useEffect(() => {
    setCheckedIngredients([]);
    setCompletedSteps([]);
    setTimerRunning(false);
    setSecondsLeft(selectedTea?.brewingSeconds || 0);
  }, [selectedTeaId, selectedTea?.brewingSeconds]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) {
      if (timerRunning && secondsLeft <= 0) setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  if (!selectedTea) return null;

  const hasSteps = selectedTea.preparationSteps.length > 0;
  const toggleIngredient = (idx: number) =>
    setCheckedIngredients((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  const toggleStep = (stepNumber: number) =>
    setCompletedSteps((prev) =>
      prev.includes(stepNumber) ? prev.filter((s) => s !== stepNumber) : [...prev, stepNumber]
    );

  const startStepTimer = (durationSeconds: number) => {
    setSecondsLeft(durationSeconds);
    setTimerRunning(true);
  };

  return (
    <div className="space-y-6 animate-view-in max-w-5xl mx-auto">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#123F29]/75 hover:text-[#123F29] transition-colors cursor-pointer min-h-[40px]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Recipes
      </button>

      {/* Title & Recipe Picker */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-medium text-[#1F6844]">Interactive Preparation Guide</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123F29]">
            Prepare Your Recipe
          </h1>
          <p className="text-sm text-[#123F29]/72 mt-1">
            Select any of the 30 protocol recipes to view exact measurements, step-by-step
            instructions, and timers.
          </p>
        </div>

        <div className="max-w-xl">
          <label htmlFor="prepare-recipe-select" className="sr-only">
            Choose recipe
          </label>
          <select
            id="prepare-recipe-select"
            value={selectedTea.id}
            onChange={(e) => setSelectedTeaId(e.target.value)}
            className="w-full h-12 px-4 rounded-xl bg-white/90 border border-[#123F29]/15 text-sm font-medium text-[#123F29] focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40 cursor-pointer"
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
          </select>
        </div>
      </section>

      {/* Main Guide Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Visual Card + Timer + Measurements */}
        <div className="lg:col-span-5 space-y-5">
          <div
            className="rounded-3xl border border-[#123F29]/10 p-6 flex flex-col items-center text-center gap-3"
            style={{ backgroundColor: selectedTea.palette.surface }}
          >
            <BotanicalIllustration teaId={selectedTea.id} className="w-48 h-40" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#123F29]">
                {selectedTea.name}
              </h2>
              <p className="text-xs text-[#123F29]/65 mt-1">
                {selectedTea.waterQuantity} · {selectedTea.waterTemperature}
              </p>
            </div>
          </div>

          {/* Interactive Steep Timer (only shown when source specifies a brewing duration) */}
          {selectedTea.brewingSeconds > 0 && (
            <div className="rounded-3xl bg-[#123F29] text-[#FAF5E8] p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#D9AE42] font-medium">
                  <Timer className="w-4 h-4" />
                  <span>Steep Timer</span>
                </div>
                <span className="text-xs text-[#FAF5E8]/70">{selectedTea.brewingTime}</span>
              </div>

              <p className="font-display text-5xl font-semibold tabular-nums text-center py-2">
                {formatTimer(secondsLeft)}
              </p>

              {secondsLeft === 0 && (
                <p className="text-center text-xs text-[#D9AE42] font-medium">
                  Steeping time complete — ready to strain and serve.
                </p>
              )}

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  disabled={secondsLeft === 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D9AE42] text-[#123F29] text-sm font-semibold hover:bg-[#e5be57] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {timerRunning ? 'Pause' : 'Start timer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(selectedTea.brewingSeconds);
                  }}
                  aria-label="Reset timer"
                  className="p-2.5 rounded-xl bg-[#1F6844] text-[#FAF5E8] hover:bg-[#277e53] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Caution reminder */}
          <div className="rounded-2xl bg-[#F4EAE8] border border-[#8C3B43]/20 p-4 flex items-start gap-2.5 text-xs text-[#561C22] leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-[#8C3B43] shrink-0 mt-0.5" />
            <span>{selectedTea.caution}</span>
          </div>
        </div>

        {/* Right: Ingredients Checklist & Step-by-Step Method */}
        <div className="lg:col-span-7 space-y-5">
          {/* Ingredients Checklist */}
          <div className="bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 space-y-4">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-2xl font-semibold text-[#123F29]">
                Ingredients Required
              </h3>
              <span className="text-xs text-[#123F29]/60 tabular-nums">
                {checkedIngredients.length} / {selectedTea.ingredients.length} ready
              </span>
            </div>

            {selectedTea.ingredients.length === 0 ? (
              <p className="text-sm text-[#123F29]/65">Not specified in the source document.</p>
            ) : (
              <div className="space-y-2">
                {selectedTea.ingredients.map((item, idx) => {
                  const checked = checkedIngredients.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleIngredient(idx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border flex items-center gap-3 transition-colors cursor-pointer min-h-[46px] ${
                        checked
                          ? 'bg-[#E8F0DF] border-[#1F6844]/25 text-[#123F29]/65 line-through'
                          : 'bg-[#FAF5E8]/60 border-[#123F29]/10 text-[#123F29] hover:bg-[#E8F0DF]/45'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#1F6844] border-[#1F6844] text-[#FAF5E8]'
                            : 'border-[#123F29]/30 bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className="text-sm">{item}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step-by-Step Preparation */}
          <div className="bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#123F29]">
              Preparation Steps
            </h3>

            {hasSteps ? (
              <div className="space-y-3">
                {selectedTea.preparationSteps.map((step) => {
                  const done = completedSteps.includes(step.stepNumber);
                  return (
                    <div
                      key={step.stepNumber}
                      className={`p-4 rounded-2xl border transition-colors ${
                        done
                          ? 'bg-[#E8F0DF]/75 border-[#1F6844]/20'
                          : 'bg-[#FAF5E8]/60 border-[#123F29]/10'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleStep(step.stepNumber)}
                          aria-label={`Mark step ${step.stepNumber} complete`}
                          className={`w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 transition-colors cursor-pointer tabular-nums ${
                            done
                              ? 'bg-[#1F6844] text-[#FAF5E8]'
                              : 'bg-[#123F29] text-[#FAF5E8]'
                          }`}
                        >
                          {done ? <Check className="w-3.5 h-3.5" /> : step.stepNumber}
                        </button>
                        <div className="space-y-2 flex-1">
                          <p
                            className={`text-sm leading-relaxed ${
                              done ? 'text-[#123F29]/60 line-through' : 'text-[#123F29]'
                            }`}
                          >
                            {step.instruction}
                          </p>
                          {step.durationSeconds && (
                            <button
                              type="button"
                              onClick={() => startStepTimer(step.durationSeconds!)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F6844] hover:underline cursor-pointer"
                            >
                              <Timer className="w-3.5 h-3.5" />
                              Run {formatTimer(step.durationSeconds)} timer
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl bg-[#FAF5E8] border border-[#123F29]/10 p-4 text-sm text-[#123F29]/75 leading-relaxed">
                Complete step-by-step instructions are not specified in the source document for
                this tea. Reference method: {selectedTea.method}
              </div>
            )}

            <div className="pt-4 border-t border-[#123F29]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#123F29]/65">{selectedTea.servingInfo}</p>
              <button
                type="button"
                onClick={() => onLogTea(selectedTea.id)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#123F29] text-[#FAF5E8] text-sm font-medium hover:bg-[#1F6844] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                Record this cup
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Clock,
  Droplets,
  Heart,
  Info,
  Plus,
  Thermometer,
} from 'lucide-react';
import type { TeaProfile } from '../types/tea';
import { useTeaApp } from '../context/TeaAppContext';
import { BotanicalIllustration } from './BotanicalIllustration';
import { PROTOCOL_GUIDANCE } from '../data/officialTeas';

interface TeaDetailViewProps {
  tea: TeaProfile;
  onBack: () => void;
  onPrepare: (teaId: string) => void;
  onLog: (teaId: string) => void;
}

export function TeaDetailView({ tea, onBack, onPrepare, onLog }: TeaDetailViewProps) {
  const { profile, toggleFavorite } = useTeaApp();
  const isFav = profile.favoriteTeaIds.includes(tea.id);

  return (
    <div className="space-y-6 animate-view-in max-w-5xl mx-auto">
      {/* Back Bar */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#123F29]/75 hover:text-[#123F29] transition-colors cursor-pointer min-h-[40px]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Recipes
      </button>

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className="lg:col-span-5 rounded-3xl border border-[#123F29]/10 p-6 sm:p-8 flex flex-col items-center justify-center relative min-h-[260px]"
          style={{ backgroundColor: tea.palette.surface }}
        >
          <span className="absolute top-4 left-5 text-xs font-medium text-[#123F29]/65 tabular-nums">
            Recipe {tea.recipeNumber} · {tea.sourcePageRange}
          </span>
          <BotanicalIllustration teaId={tea.id} className="w-full max-w-[260px] h-auto" />
        </div>

        <div className="lg:col-span-7 bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#1F6844]">
              {tea.section} · {tea.category}
              {tea.caffeineStatus !== 'Not specified' ? ` · ${tea.caffeineStatus}` : ''}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123F29] leading-[1.08]">
              {tea.name}
            </h1>
            <p className="text-[15px] text-[#123F29]/78 leading-relaxed">{tea.subtitle}</p>
          </div>

          {/* Quick Spec Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-[#123F29]/10">
            <div>
              <p className="text-[11px] text-[#123F29]/55 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Prep time
              </p>
              <p className="text-sm font-semibold text-[#123F29] mt-0.5 tabular-nums">
                {tea.preparationTime}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#123F29]/55 flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5" /> Water
              </p>
              <p className="text-sm font-semibold text-[#123F29] mt-0.5">{tea.waterQuantity}</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-[11px] text-[#123F29]/55 flex items-center gap-1">
                <Thermometer className="w-3.5 h-3.5" /> Brewing
              </p>
              <p className="text-sm font-semibold text-[#123F29] mt-0.5">{tea.brewingTime}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onLog(tea.id)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#123F29] text-[#FAF5E8] text-sm font-medium hover:bg-[#1F6844] transition-colors cursor-pointer min-h-[46px]"
            >
              <Plus className="w-4 h-4" />
              Record a Cup
            </button>
            <button
              type="button"
              onClick={() => onPrepare(tea.id)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E8F0DF] text-[#123F29] text-sm font-medium hover:bg-[#dce8ce] transition-colors cursor-pointer min-h-[46px]"
            >
              <BookOpen className="w-4 h-4" />
              Prepare Your Tea
            </button>
            <button
              type="button"
              onClick={() => void toggleFavorite(tea.id)}
              aria-label={isFav ? 'Remove from favourites' : 'Save to favourites'}
              className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                isFav
                  ? 'bg-[#D9AE42]/20 border-[#D9AE42]/50 text-[#8B651C]'
                  : 'bg-white border-[#123F29]/15 text-[#123F29]/60 hover:bg-[#E8F0DF]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFav ? 'fill-[#D9AE42] text-[#D9AE42]' : ''}`} />
            </button>
          </div>
        </div>
      </section>

      {/* Ingredients & Preparation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#123F29]">Ingredients</h2>
          {tea.ingredients.length > 0 ? (
            <ul className="space-y-3 text-sm text-[#123F29]/85">
              {tea.ingredients.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#1F6844] mt-2 shrink-0"
                  />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#123F29]/65">Not specified in the source document.</p>
          )}

          <div className="pt-4 border-t border-[#123F29]/10 space-y-1.5">
            <p className="text-xs font-semibold text-[#123F29]">Water temperature</p>
            <p className="text-sm text-[#123F29]/75">{tea.waterTemperature}</p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white/85 border border-[#123F29]/10 rounded-3xl p-6 space-y-5">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#123F29]">
              Preparation Instructions
            </h2>
            <p className="text-sm text-[#123F29]/85 leading-relaxed">{tea.method}</p>
          </div>

          <div className="pt-4 border-t border-[#123F29]/10 space-y-1.5">
            <h3 className="text-xs font-semibold text-[#123F29]">Recommended Consumption</h3>
            <p className="text-sm text-[#123F29]/80">{tea.recommendedUse}</p>
            <p className="text-xs text-[#123F29]/65">{tea.servingInfo}</p>
          </div>

          {tea.crossReference && (
            <div className="rounded-2xl bg-[#E8F0DF]/75 border border-[#1F6844]/15 p-4 text-xs text-[#123F29]/80 leading-relaxed">
              <strong className="font-semibold text-[#123F29]">Source cross-reference:</strong>{' '}
              {tea.crossReference}
            </div>
          )}
        </div>
      </section>

      {/* Why It's Included & Cautions */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#E8F0DF]/75 border border-[#123F29]/10 p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#123F29]">
            <Info className="w-4 h-4 text-[#1F6844]" />
            <span>Why It&apos;s Included</span>
          </div>
          <p className="text-sm text-[#123F29]/82 leading-relaxed">
            {tea.whyIncluded || 'Not specified in the source document.'}
          </p>
        </div>

        <div className="rounded-3xl bg-[#F4EAE8] border border-[#8C3B43]/20 p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#6A232B]">
            <AlertTriangle className="w-4 h-4 text-[#8C3B43]" />
            <span>Precautions and Warnings</span>
          </div>
          <p className="text-sm text-[#561C22] leading-relaxed">{tea.caution}</p>
        </div>
      </section>

      {/* Urgent Care & Protocol Disclaimer */}
      <section className="rounded-3xl bg-[#FAF5E8] border border-[#123F29]/12 p-5 text-xs text-[#123F29]/68 leading-relaxed space-y-1.5">
        <p>
          <strong className="text-[#123F29]">Urgent care guidance:</strong>{' '}
          {PROTOCOL_GUIDANCE.urgentCare}
        </p>
        <p>{PROTOCOL_GUIDANCE.disclaimer}</p>
      </section>
    </div>
  );
}

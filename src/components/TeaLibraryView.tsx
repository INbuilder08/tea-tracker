import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Heart, Plus, Search, X } from 'lucide-react';
import { useTeaApp } from '../context/TeaAppContext';
import { BotanicalIllustration } from './BotanicalIllustration';
import { PROTOCOL_SECTIONS } from '../data/officialTeas';

interface TeaLibraryViewProps {
  onSelectTea: (teaId: string) => void;
  onPrepareTea: (teaId: string) => void;
  onLogTea: (teaId: string) => void;
}

export function TeaLibraryView({ onSelectTea, onPrepareTea, onLogTea }: TeaLibraryViewProps) {
  const { teas, profile, toggleFavorite } = useTeaApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState('All');
  const [onlyFavourites, setOnlyFavourites] = useState(false);

  const sections = useMemo(() => ['All', ...PROTOCOL_SECTIONS], []);

  const filteredTeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teas.filter((item) => {
      if (onlyFavourites && !profile.favoriteTeaIds.includes(item.id)) return false;
      if (selectedSection !== 'All' && item.section !== selectedSection) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    });
  }, [onlyFavourites, profile.favoriteTeaIds, searchQuery, selectedSection, teas]);

  return (
    <div className="space-y-6 animate-view-in">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#1F6844]">
            Complete Protocol · Recipes 01–30
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#123F29]">
            All Protocol Recipes
          </h1>
          <p className="text-sm text-[#123F29]/72 max-w-2xl leading-relaxed">
            All 30 recipes and daily habits from the Vida Sin Várices protocol document — teas,
            juices, baths, gels, foods, and exercises — with original ingredients, instructions, and
            cautions preserved.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onPrepareTea(teas[0]?.id)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#123F29] text-[#FAF5E8] text-sm font-medium hover:bg-[#1F6844] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
        >
          <BookOpen className="w-4 h-4" />
          Guided Preparation
        </button>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#123F29]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all 30 recipes by name or ingredient (e.g. rooibos, turmeric, aloe, ginger)..."
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-white/85 border border-[#123F29]/15 text-sm text-[#123F29] placeholder:text-[#123F29]/45 focus:outline-none focus:ring-2 focus:ring-[#1F6844]/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#123F29]/50 hover:text-[#123F29] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavourites((v) => !v)}
            className={`h-11 px-4 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyFavourites
                ? 'bg-[#123F29] text-[#FAF5E8] border-[#123F29]'
                : 'bg-white/80 text-[#123F29] border-[#123F29]/15 hover:bg-[#E8F0DF]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${onlyFavourites ? 'fill-[#D9AE42] text-[#D9AE42]' : ''}`} />
            Favourites ({profile.favoriteTeaIds.length})
          </button>
        </div>

        {/* Section Filter Tabs (exact 6 sections from the PDF) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {sections.map((section) => {
            const active = selectedSection === section;
            const count =
              section === 'All'
                ? teas.length
                : teas.filter((t) => t.section === section).length;
            return (
              <button
                key={section}
                type="button"
                onClick={() => setSelectedSection(section)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] tabular-nums ${
                  active
                    ? 'bg-[#1F6844] text-[#FAF5E8]'
                    : 'bg-[#E8F0DF]/80 text-[#123F29]/80 hover:bg-[#E8F0DF] hover:text-[#123F29]'
                }`}
              >
                {section} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Recipe Cards Grid */}
      {filteredTeas.length === 0 ? (
        <div className="rounded-3xl bg-white/75 border border-[#123F29]/10 p-10 text-center space-y-2">
          <p className="font-display text-2xl font-semibold text-[#123F29]">
            No matching recipes found
          </p>
          <p className="text-sm text-[#123F29]/65">
            Try clearing your search or switching back to all protocol sections.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedSection('All');
              setOnlyFavourites(false);
            }}
            className="mt-2 px-4 py-2 rounded-xl bg-[#123F29] text-[#FAF5E8] text-xs font-medium cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTeas.map((item) => {
            const isFav = profile.favoriteTeaIds.includes(item.id);

            return (
              <article
                key={item.id}
                className="group bg-white/85 border border-[#123F29]/10 rounded-3xl overflow-hidden flex flex-col hover:border-[#1F6844]/30 transition-colors"
              >
                {/* Botanical Illustration Plate */}
                <button
                  type="button"
                  onClick={() => onSelectTea(item.id)}
                  className="relative h-44 w-full flex items-center justify-center p-4 cursor-pointer overflow-hidden text-left"
                  style={{ backgroundColor: item.palette.surface }}
                >
                  <BotanicalIllustration
                    teaId={item.id}
                    className="w-full h-full max-w-[210px] transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <span className="absolute top-3.5 left-4 text-xs font-medium text-[#123F29]/65 tabular-nums">
                    {item.recipeNumber} · {item.section}
                  </span>
                </button>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectTea(item.id)}
                        className="font-display text-2xl font-semibold text-[#123F29] leading-snug text-left hover:text-[#1F6844] transition-colors cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleFavorite(item.id)}
                        aria-label={isFav ? `Remove ${item.name} from favourites` : `Save ${item.name} to favourites`}
                        className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#E8F0DF] transition-colors shrink-0 cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav ? 'fill-[#D9AE42] text-[#D9AE42]' : 'text-[#123F29]/45'
                          }`}
                        />
                      </button>
                    </div>

                    <p className="text-xs text-[#123F29]/65 leading-relaxed">
                      {item.category} · {item.preparationTime}
                    </p>
                    <p className="text-sm text-[#123F29]/78 leading-relaxed">{item.subtitle}</p>
                  </div>

                  {/* Action Row */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#123F29]/8">
                    <button
                      type="button"
                      onClick={() => onSelectTea(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#123F29] hover:text-[#1F6844] transition-colors cursor-pointer min-h-[36px]"
                    >
                      View recipe
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPrepareTea(item.id)}
                        className="px-3 py-2 rounded-xl bg-[#E8F0DF] text-[#123F29] text-xs font-medium hover:bg-[#dce8ce] transition-colors cursor-pointer"
                      >
                        Guide
                      </button>
                      <button
                        type="button"
                        onClick={() => onLogTea(item.id)}
                        aria-label={`Log ${item.name}`}
                        className="w-9 h-9 rounded-xl bg-[#123F29] text-[#FAF5E8] flex items-center justify-center hover:bg-[#1F6844] transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}

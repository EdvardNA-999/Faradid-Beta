import React, { useMemo, useState } from 'react';
import { Clock, Search as SearchIcon, X } from 'lucide-react';
import { ARTICLES, CATEGORIES, SUGGESTED_TOPICS } from '../../data/content';
import type { CategoryId, DifficultyLevel } from '../../types';
import { DIFFICULTY_LABELS, formatReadTime, toPersianDigits } from '../../utils/persian';
import { ArticleArtwork } from '../ArticleArtwork';
import { MixedText } from '../MixedText';

interface SearchViewProps {
  recentSearches: string[];
  persianNumerals: boolean;
  language: 'fa' | 'en';
  onAddRecentSearch: (term: string) => void;
  onRemoveRecentSearch: (term: string) => void;
  onClearRecentSearches: () => void;
  onOpenArticle: (articleId: string) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  recentSearches,
  persianNumerals,
  language,
  onAddRecentSearch,
  onRemoveRecentSearch,
  onClearRecentSearches,
  onOpenArticle,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const isEn = language === 'en';

  const hasFilters =
    query.trim().length > 0 || categoryFilter !== 'all' || difficultyFilter !== 'all';

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter((art) => {
      if (categoryFilter !== 'all' && art.categoryId !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && art.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      const cat = CATEGORIES.find((c) => c.id === art.categoryId);
      const haystack = [
        art.title,
        art.subtitle,
        art.author,
        cat?.titleFa ?? '',
        cat?.titleEn ?? '',
        ...art.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, categoryFilter, difficultyFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onAddRecentSearch(query.trim());
    }
  };

  const applyTopic = (term: string) => {
    setQuery(term);
    onAddRecentSearch(term);
  };

  return (
    <div className="animate-fade-rise pb-8">
      <header className="px-5 pt-5 pb-3">
        <h1 className="text-[22px] font-bold text-[var(--text-forest)]">
          {isEn ? 'Explore & Search' : 'جستجو در فرادید'}
        </h1>
        <p className="text-[12.5px] text-[var(--text-muted)] mt-1">
          {isEn
            ? 'Search essays, definitions, or browse calmly by difficulty.'
            : 'میان مقاله‌ها، مفهوم‌ها و راهنماها بگردید.'}
        </p>

        {/* Friendly Prominent Search Input */}
        <form onSubmit={handleSubmit} className="mt-4 relative">
          <SearchIcon
            className="w-[18px] h-[18px] text-[var(--text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.8}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isEn ? 'Search a topic, e.g. encryption...' : 'جستجوی موضوع، مثل رمزنگاری یا DNS...'}
            className="w-full h-12 pr-11 pl-10 rounded-2xl border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-green)] outline-none transition-colors"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="پاک‌کردن جستجو"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-ink)] absolute left-2 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </header>

      {/* Interactive Filter Controls (Functional Buttons) */}
      <section className="pt-1 pb-4 space-y-2.5">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar px-5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-[12px] font-medium transition-colors whitespace-nowrap ${
              categoryFilter === 'all'
                ? 'bg-[var(--brand-forest)] text-[var(--text-on-brand)]'
                : 'bg-[var(--bg-recessed)] text-[var(--text-muted)] hover:text-[var(--text-ink)]'
            }`}
          >
            {isEn ? 'All topics' : 'همه موضوعات'}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-[12px] font-medium transition-colors whitespace-nowrap ${
                categoryFilter === cat.id
                  ? 'bg-[var(--brand-forest)] text-[var(--text-on-brand)]'
                  : 'bg-[var(--bg-recessed)] text-[var(--text-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              {isEn ? cat.titleEn : cat.titleFa}
            </button>
          ))}
        </div>

        {/* Difficulty Segmented Control */}
        <div className="px-5">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[var(--bg-recessed)]">
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficultyFilter(lvl)}
                className={`py-1.5 rounded-lg text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                  difficultyFilter === lvl
                    ? 'bg-[var(--bg-surface)] text-[var(--text-forest)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                }`}
              >
                {lvl === 'all' ? (isEn ? 'All' : 'همه سطوح') : DIFFICULTY_LABELS[lvl][language]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Default Discovery State: Recent Searches & Suggested Topics */}
      {!hasFilters ? (
        <div className="px-5 space-y-6 pt-2">
          {recentSearches.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-[13.5px] font-bold text-[var(--text-forest)]">
                  {isEn ? 'Recent Searches' : 'جستجوهای اخیر'}
                </h2>
                <button
                  type="button"
                  onClick={onClearRecentSearches}
                  className="text-[11.5px] text-[var(--text-muted)] hover:text-[var(--text-ink)]"
                >
                  {isEn ? 'Clear' : 'پاک‌کردن همه'}
                </button>
              </div>
              <div className="divide-y divide-[var(--border-hairline)]">
                {recentSearches.map((term) => (
                  <div key={term} className="flex items-center justify-between py-2">
                    <button
                      type="button"
                      onClick={() => applyTopic(term)}
                      className="flex items-center gap-2.5 text-[13px] text-[var(--text-ink)] hover:text-[var(--brand-green)] flex-1 text-start"
                    >
                      <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span>
                        <MixedText text={term} />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveRecentSearch(term)}
                      aria-label="حذف از تاریخچه جستجو"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-ink)]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-[13.5px] font-bold text-[var(--text-forest)] mb-3">
              {isEn ? 'Suggested Topics' : 'موضوعات پیشنهادی'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => applyTopic(topic)}
                  className="px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] text-[12.5px] text-[var(--text-ink)] hover:border-[var(--brand-green)] hover:text-[var(--text-forest)] transition-colors"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <MixedText text={topic} />
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* Filtered Results */
        <section className="px-5 pt-2">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[12px] text-[var(--text-muted)]">
              {toPersianDigits(results.length, persianNumerals)}{' '}
              {isEn ? 'matching articles' : 'مقاله یافت شد'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategoryFilter('all');
                setDifficultyFilter('all');
              }}
              className="text-[11.5px] font-medium text-[var(--brand-green)] hover:underline"
            >
              {isEn ? 'Reset filters' : 'بازنشانی فیلترها'}
            </button>
          </div>

          {results.length === 0 ? (
            <div
              className="rounded-[24px] p-6 text-center border border-[var(--border-hairline)]"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <svg viewBox="0 0 80 60" fill="none" className="w-20 h-16 mx-auto mb-3" aria-hidden="true">
                <circle cx="34" cy="30" r="18" fill="var(--brand-sage)" fillOpacity="0.45" />
                <circle cx="48" cy="32" r="12" fill="var(--accent-peach)" fillOpacity="0.65" />
                <path d="M22 44C32 34 48 34 58 44" stroke="var(--brand-forest)" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              <p className="text-[14px] font-bold text-[var(--text-forest)]">
                {ARTICLES.length === 0
                  ? isEn
                    ? 'No entries published yet'
                    : 'هنوز مدخلی برای جستجو منتشر نشده است'
                  : isEn
                    ? 'No matching results'
                    : 'نتیجه‌ای با این ترکیب پیدا نشد'}
              </p>
              <p className="text-[12px] text-[var(--text-muted)] mt-1 leading-[1.8]">
                {ARTICLES.length === 0
                  ? isEn
                    ? 'Once real articles are published, they will be searchable right here.'
                    : 'پس از انتشار نخستین مقاله‌های فرادید، جستجو در عنوان، متن و منابع فعال خواهد شد.'
                  : isEn
                    ? 'Try a shorter keyword or simplify the filters.'
                    : 'واژه‌ی کوتاه‌تری امتحان کنید یا فیلتر سطح و دسته‌بندی را ساده‌تر نمایید.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {results.map((art) => {
                const cat = CATEGORIES.find((c) => c.id === art.categoryId);
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => {
                      if (query.trim()) onAddRecentSearch(query.trim());
                      onOpenArticle(art.id);
                    }}
                    className="w-full text-start py-4 flex items-center gap-3.5 group"
                  >
                    <ArticleArtwork
                      article={art}
                      category={cat}
                      aspectClass="aspect-square"
                      roundedClass="rounded-2xl"
                      className="w-16 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <span>{cat ? (isEn ? cat.titleEn : cat.titleFa) : ''}</span>
                        <span aria-hidden="true">·</span>
                        <span>{DIFFICULTY_LABELS[art.difficulty][language]}</span>
                      </div>
                      <h3 className="mt-1 text-[13.5px] font-bold leading-[1.55] text-[var(--text-ink)] group-hover:text-[var(--text-forest)] line-clamp-2">
                        <MixedText text={art.title} />
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {formatReadTime(art.readTimeMin, persianNumerals, language)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

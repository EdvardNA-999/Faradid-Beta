import React from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { ARTICLES, CATEGORIES } from '../../data/content';
import type { CategoryId } from '../../types';
import { DIFFICULTY_LABELS, formatReadTime, toPersianDigits } from '../../utils/persian';
import { ArticleArtwork } from '../ArticleArtwork';
import { CategoryMotif } from '../CategoryMotifs';
import { MixedText } from '../MixedText';

interface EncyclopediaViewProps {
  selectedCategoryId: CategoryId | null;
  persianNumerals: boolean;
  language: 'fa' | 'en';
  onSelectCategory: (categoryId: CategoryId | null) => void;
  onOpenArticle: (articleId: string) => void;
}

export const EncyclopediaView: React.FC<EncyclopediaViewProps> = ({
  selectedCategoryId,
  persianNumerals,
  language,
  onSelectCategory,
  onOpenArticle,
}) => {
  const isEn = language === 'en';
  const formatCategoryStatus = (count: number, long = false) => {
    if (count === 0) return isEn ? 'Coming soon' : 'به‌زودی';
    if (long) {
      return `${toPersianDigits(count, persianNumerals)} ${isEn ? 'reference entries' : 'مدخل دانشنامه'}`;
    }
    return `${toPersianDigits(count, persianNumerals)} ${isEn ? 'entries' : 'مدخل'}`;
  };
  const selectedCategory = selectedCategoryId
    ? CATEGORIES.find((c) => c.id === selectedCategoryId)
    : undefined;

  if (selectedCategory) {
    const matching = ARTICLES.filter((a) => a.categoryId === selectedCategory.id);
    return (
      <div className="animate-fade-rise pb-8">
        <header className="px-4 pt-4 pb-3 flex items-center gap-2 sticky top-0 z-10 backdrop-blur-md bg-[var(--bg-canvas)]/90 border-b border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            aria-label="بازگشت به دسته‌بندی‌ها"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[var(--text-ink)] hover:bg-[var(--bg-recessed)]"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[16px] font-bold text-[var(--text-forest)] truncate">
              {isEn ? selectedCategory.titleEn : selectedCategory.titleFa}
            </h1>
            <p className="text-[11px] text-[var(--text-muted)]">
              {formatCategoryStatus(selectedCategory.articleCount, true)}
            </p>
          </div>
        </header>

        <div className="px-5 pt-5">
          <div
            className="rounded-[24px] p-5 flex items-center gap-4 border border-[var(--border-hairline)] paper-texture"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: selectedCategory.lightBg }}
            >
              <CategoryMotif categoryId={selectedCategory.id} className="w-16 h-16" />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-latin text-[var(--text-muted)] mb-1">
                {selectedCategory.titleEn}
              </p>
              <p className="text-[13.5px] leading-[1.8] text-[var(--text-ink)]">
                {isEn ? selectedCategory.summaryEn : selectedCategory.summaryFa}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-[14px] font-bold text-[var(--text-forest)] mb-3">
              {isEn ? 'Available Essays' : 'مقاله‌های این بخش'}
            </h2>
            {matching.length === 0 ? (
              <div
                className="rounded-[22px] p-6 text-center border border-[var(--border-hairline)]"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <p className="text-[14px] font-bold text-[var(--text-forest)]">
                  {isEn ? 'No entries yet' : 'هنوز مدخلی در این شاخه منتشر نشده است'}
                </p>
                <p className="text-[12px] text-[var(--text-muted)] mt-1.5 leading-[1.85]">
                  {isEn
                    ? 'Entries for this pillar are being drafted and will appear here once reviewed.'
                    : 'نخستین مدخل‌های این شاخه پس از نگارش و بازبینی تحریریه در اینجا منتشر خواهند شد.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {matching.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => onOpenArticle(art.id)}
                    className="w-full text-start rounded-[22px] p-3.5 border border-[var(--border-hairline)] transition-colors hover:border-[var(--border-strong)]"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <ArticleArtwork
                      article={art}
                      category={selectedCategory}
                      aspectClass="aspect-[16/10]"
                      roundedClass="rounded-[16px]"
                    />
                    <h3 className="mt-3 text-[15.5px] font-bold text-[var(--text-ink)] leading-[1.55]">
                      <MixedText text={art.title} />
                    </h3>
                    <p className="mt-1.5 text-[12.5px] leading-[1.8] text-[var(--text-muted)]">
                      <MixedText text={art.subtitle} />
                    </p>
                    <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <span>{DIFFICULTY_LABELS[art.difficulty][language]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatReadTime(art.readTimeMin, persianNumerals, language)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{toPersianDigits(art.updatedDate, persianNumerals)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-rise pb-8">
      <header className="px-5 pt-5 pb-4">
        <p className="text-[11.5px] text-[var(--brand-green)] font-medium">
          {isEn ? 'Structured Knowledge' : 'ساختار دانش'}
        </p>
        <h1 className="text-[22px] font-bold text-[var(--text-forest)] mt-0.5">
          {isEn ? 'Encyclopedia' : 'دانشنامه فرادید'}
        </h1>
        <p className="text-[13px] leading-[1.8] text-[var(--text-muted)] mt-1">
          {isEn
            ? 'Eight editorial pillars connecting security, privacy, math, and digital freedom.'
            : 'هشت شاخه اصلی برای فهم پیوسته و عمیقِ دنیای دیجیتال، هر کدام با هویت بصری اختصاصی.'}
        </p>
      </header>

      {/* Varied editorial rhythm: 1 wide spotlight + 2-col pair + 1 wide + 2-col pair + 2-col pair */}
      <div className="px-5 space-y-3.5">
        {/* Row 1: Wide spotlight — Digital Security */}
        {(() => {
          const cat = CATEGORIES[0];
          return (
            <button
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="w-full text-start rounded-[24px] p-4 flex items-center gap-4 border border-[var(--border-hairline)] transition-transform active:scale-[0.99] bg-[#E7EFE5] dark:bg-[#232E26]"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-latin text-[#29483D]/70 dark:text-[#D5E3D3]/70">
                  {cat.titleEn}
                </p>
                <h2 className="text-[17px] font-bold text-[#29483D] dark:text-[#D5E3D3] mt-0.5">
                  {cat.titleFa}
                </h2>
                <p className="text-[12px] leading-[1.7] text-[#29483D]/80 dark:text-[#D5E3D3]/80 mt-1">
                  {cat.summaryFa}
                </p>
                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-[#29483D] dark:text-[#D5E3D3]">
                  <span>{formatCategoryStatus(cat.articleCount)}</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </div>
              </div>
              <CategoryMotif categoryId={cat.id} className="w-[78px] h-[78px] shrink-0" />
            </button>
          );
        })()}

        {/* Row 2: Two balanced editorial tiles */}
        <div className="grid grid-cols-2 gap-3">
          {[CATEGORIES[1], CATEGORIES[2]].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="text-start rounded-[22px] p-3.5 border border-[var(--border-hairline)] flex flex-col justify-between min-h-[164px] transition-transform active:scale-[0.98]"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="flex items-start justify-between">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: cat.lightBg }}
                >
                  <CategoryMotif categoryId={cat.id} className="w-10 h-10" />
                </div>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {cat.articleCount > 0 ? toPersianDigits(cat.articleCount, persianNumerals) : isEn ? 'Soon' : 'به‌زودی'}
                </span>
              </div>
              <div className="mt-3">
                <h2 className="text-[14.5px] font-bold text-[var(--text-ink)]">
                  {isEn ? cat.titleEn : cat.titleFa}
                </h2>
                <p className="text-[11.5px] leading-[1.65] text-[var(--text-muted)] mt-1 line-clamp-2">
                  {isEn ? cat.summaryEn : cat.summaryFa}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Row 3: Wide spotlight — Cryptography */}
        {(() => {
          const cat = CATEGORIES[4];
          return (
            <button
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="w-full text-start rounded-[24px] p-4 flex items-center gap-4 border border-[var(--border-hairline)] transition-transform active:scale-[0.99] bg-[#F2ECE0] dark:bg-[#2B2821]"
            >
              <CategoryMotif categoryId={cat.id} className="w-[74px] h-[74px] shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-latin text-[#29483D]/70 dark:text-[#E7DEC9]/70">
                  {cat.titleEn}
                </p>
                <h2 className="text-[17px] font-bold text-[#29483D] dark:text-[#E7DEC9] mt-0.5">
                  {cat.titleFa}
                </h2>
                <p className="text-[12px] leading-[1.7] text-[#29483D]/80 dark:text-[#E7DEC9]/80 mt-1">
                  {cat.summaryFa}
                </p>
                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-[#29483D] dark:text-[#E7DEC9]">
                  <span>{formatCategoryStatus(cat.articleCount)}</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </div>
              </div>
            </button>
          );
        })()}

        {/* Row 4: VPN & Proxy + Open Source */}
        <div className="grid grid-cols-2 gap-3">
          {[CATEGORIES[3], CATEGORIES[5]].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="text-start rounded-[22px] p-3.5 border border-[var(--border-hairline)] flex flex-col justify-between min-h-[164px] transition-transform active:scale-[0.98]"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="flex items-start justify-between">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: cat.lightBg }}
                >
                  <CategoryMotif categoryId={cat.id} className="w-10 h-10" />
                </div>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {cat.articleCount > 0 ? toPersianDigits(cat.articleCount, persianNumerals) : isEn ? 'Soon' : 'به‌زودی'}
                </span>
              </div>
              <div className="mt-3">
                <h2 className="text-[14.5px] font-bold text-[var(--text-ink)]">
                  {isEn ? cat.titleEn : cat.titleFa}
                </h2>
                <p className="text-[11.5px] leading-[1.65] text-[var(--text-muted)] mt-1 line-clamp-2">
                  {isEn ? cat.summaryEn : cat.summaryFa}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Row 5: AI + Internet Freedom */}
        <div className="grid grid-cols-2 gap-3">
          {[CATEGORIES[6], CATEGORIES[7]].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="text-start rounded-[22px] p-3.5 border border-[var(--border-hairline)] flex flex-col justify-between min-h-[164px] transition-transform active:scale-[0.98] bg-[#F9EAE2] dark:bg-[#312421]"
            >
              <div className="flex items-start justify-between">
                <CategoryMotif categoryId={cat.id} className="w-11 h-11" />
                <span className="text-[11px] text-[#643225]/75 dark:text-[#F2CBC0]/75 tabular-nums">
                  {cat.articleCount > 0 ? toPersianDigits(cat.articleCount, persianNumerals) : isEn ? 'Soon' : 'به‌زودی'}
                </span>
              </div>
              <div className="mt-3">
                <h2 className="text-[14.5px] font-bold text-[#5F3124] dark:text-[#F2CBC0]">
                  {isEn ? cat.titleEn : cat.titleFa}
                </h2>
                <p className="text-[11.5px] leading-[1.65] text-[#5F3124]/80 dark:text-[#F2CBC0]/80 mt-1 line-clamp-2">
                  {isEn ? cat.summaryEn : cat.summaryFa}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

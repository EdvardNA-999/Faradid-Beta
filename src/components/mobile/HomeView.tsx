import React from 'react';
import { ArrowLeft, Bookmark, BookmarkCheck, Settings } from 'lucide-react';
import { ARTICLES, CATEGORIES, DISCOVERY_ATLAS_IMAGE } from '../../data/content';
import type { Article, CategoryId } from '../../types';
import { formatReadTime, getGreeting, toPersianDigits } from '../../utils/persian';
import { ArticleArtwork } from '../ArticleArtwork';
import { BrandMark } from '../BrandMark';
import { CategoryMotif } from '../CategoryMotifs';
import { MixedText } from '../MixedText';

interface HomeViewProps {
  bookmarks: string[];
  persianNumerals: boolean;
  language: 'fa' | 'en';
  readingProgress: Record<string, number>;
  onOpenArticle: (articleId: string) => void;
  onToggleBookmark: (articleId: string) => void;
  onOpenCategory: (categoryId: CategoryId) => void;
  onOpenSettings: () => void;
  onOpenSearch: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  bookmarks,
  persianNumerals,
  language,
  readingProgress,
  onOpenArticle,
  onToggleBookmark,
  onOpenCategory,
  onOpenSettings,
  onOpenSearch,
}) => {
  const greeting = getGreeting();
  const featured = ARTICLES.find((a) => a.isFeatured) ?? ARTICLES[0];
  const featuredCategory = CATEGORIES.find((c) => c.id === featured.categoryId);
  const recentArticles = ARTICLES.filter((a) => a.isRecent && a.id !== featured.id).slice(0, 3);
  const editorPicks = ARTICLES.filter((a) => a.isEditorPick && a.id !== featured.id).slice(0, 2);
  const popularCategories = CATEGORIES.slice(0, 5);
  const isEn = language === 'en';

  const getCategory = (id: CategoryId) => CATEGORIES.find((c) => c.id === id);

  const continueEntry = Object.entries(readingProgress)
    .filter(([, p]) => p > 5 && p < 98)
    .sort((a, b) => b[1] - a[1])[0];
  const continueArticle: Article | undefined = continueEntry
    ? ARTICLES.find((a) => a.id === continueEntry[0])
    : undefined;

  return (
    <div className="animate-fade-rise pb-8">
      {/* Compact Android Header */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark size={28} />
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-[19px] font-bold tracking-tight text-[var(--text-forest)] whitespace-nowrap">
              {isEn ? 'FARADID' : 'فرادید'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="تنظیمات"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[var(--text-ink)] hover:bg-[var(--bg-recessed)] transition-colors"
        >
          <Settings className="w-[19px] h-[19px]" strokeWidth={1.75} />
        </button>
      </header>

      {/* Warm Greeting & Short Editorial Intro */}
      <section className="px-5 pt-2 pb-5">
        <h1 className="text-[22px] font-bold leading-snug text-[var(--text-forest)]">
          {isEn ? 'Welcome back, curious reader' : greeting.title}
        </h1>
        <p className="mt-1.5 text-[13.5px] leading-[1.85] text-[var(--text-muted)]">
          {isEn
            ? 'Beyond the surface, deeper than information. Curated guides for calm digital literacy.'
            : greeting.subtitle}
        </p>
      </section>

      {/* Featured Article — Dominant Editorial Anchor */}
      <section className="px-5 pb-6">
        <div
          className="rounded-[24px] p-4 border border-[var(--border-hairline)] transition-colors"
          style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--shadow-soft)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)]">
              <span className="font-medium text-[var(--brand-green)]">
                {isEn ? 'Featured Essay' : 'مقاله برگزیده'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{featuredCategory ? (isEn ? featuredCategory.titleEn : featuredCategory.titleFa) : ''}</span>
            </div>
            <button
              type="button"
              onClick={() => onToggleBookmark(featured.id)}
              aria-label={bookmarks.includes(featured.id) ? 'حذف نشان' : 'نشان‌کردن مقاله'}
              className="w-9 h-9 -m-1.5 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-forest)] hover:bg-[var(--bg-recessed)] transition-colors"
            >
              {bookmarks.includes(featured.id) ? (
                <BookmarkCheck className="w-[18px] h-[18px] text-[var(--brand-green)]" />
              ) : (
                <Bookmark className="w-[18px] h-[18px]" strokeWidth={1.7} />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenArticle(featured.id)}
            className="block w-full text-start group"
          >
            <ArticleArtwork
              article={featured}
              category={featuredCategory}
              aspectClass="aspect-[4/3]"
              roundedClass="rounded-[18px]"
            />
            <h2 className="mt-4 text-[18px] font-bold leading-[1.55] text-[var(--text-ink)] group-hover:text-[var(--text-forest)] transition-colors">
              <MixedText text={featured.title} />
            </h2>
            <p className="mt-2 text-[13px] leading-[1.85] text-[var(--text-muted)] line-clamp-2">
              <MixedText text={featured.subtitle} />
            </p>
            <div className="mt-3.5 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11.5px] text-[var(--text-muted)]">
              <div className="flex items-center gap-1.5">
                <span>{featured.author}</span>
                <span aria-hidden="true">·</span>
                <span>{formatReadTime(featured.readTimeMin, persianNumerals, language)}</span>
              </div>
              <span className="inline-flex items-center gap-1 font-medium text-[var(--text-forest)] whitespace-nowrap">
                {isEn ? 'Read' : 'خواندن'}
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Continue Reading strip if user has progress */}
      {continueArticle && continueEntry && (
        <section className="px-5 pb-6">
          <button
            type="button"
            onClick={() => onOpenArticle(continueArticle.id)}
            className="w-full text-start rounded-[20px] p-3.5 border border-[var(--border-hairline)] flex items-center gap-3 transition-colors hover:border-[var(--border-strong)]"
            style={{ backgroundColor: 'var(--bg-recessed)' }}
          >
            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 flex items-center justify-center bg-[var(--bg-surface)]">
              <CategoryMotif categoryId={continueArticle.categoryId} className="w-10 h-10" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>{isEn ? 'Continue reading' : 'ادامه مطالعه'}</span>
                <span>{toPersianDigits(continueEntry[1], persianNumerals)}٪</span>
              </div>
              <p className="text-[13px] font-semibold text-[var(--text-ink)] truncate mt-0.5">
                <MixedText text={continueArticle.title} />
              </p>
              <div className="mt-2 h-1 rounded-full bg-[var(--border-hairline)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{ width: `${continueEntry[1]}%`, backgroundColor: 'var(--brand-green)' }}
                />
              </div>
            </div>
          </button>
        </section>
      )}

      {/* Illustrated Discovery Section */}
      <section className="px-5 pb-7">
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="text-[15px] font-bold text-[var(--text-forest)]">
            {isEn ? 'Atlas of Discovery' : 'بخش کاوش مصور'}
          </h3>
          <span className="text-[11px] text-[var(--text-muted)]">
            {isEn ? 'Interactive Map' : 'راهنمای تصویری'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onOpenArticle('packet-atlas')}
          className="w-full text-start rounded-[22px] overflow-hidden border border-[var(--border-hairline)] transition-colors hover:border-[var(--border-strong)]"
          style={{ backgroundColor: '#F3EEE1' }}
        >
          <div className="aspect-[16/9] overflow-hidden bg-[var(--bg-recessed)]">
            <img
              src={DISCOVERY_ATLAS_IMAGE}
              alt="اطلس تصویری سفر بسته‌های داده در شبکه جهانی"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover risograph-img"
            />
          </div>
          <div
            className="p-4 border-t border-[var(--border-hairline)]"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div className="text-[11px] text-[var(--accent-coral-ink)] font-medium mb-1">
              {isEn ? 'Networks & Web · 6 min read' : 'شبکه و اینترنت · ۶ دقیقه مطالعه'}
            </div>
            <p className="text-[14.5px] font-bold text-[var(--text-ink)] leading-relaxed">
              اطلس یک کلیک: پیام شما در ۰.۲ ثانیه چه سفری می‌کند؟
            </p>
          </div>
        </button>
      </section>

      {/* Popular Knowledge Topics — Horizontal Scroller */}
      <section className="pb-7">
        <div className="px-5 flex items-baseline justify-between mb-3">
          <h3 className="text-[15px] font-bold text-[var(--text-forest)]">
            {isEn ? 'Popular Topics' : 'موضوعات پرطرفدار'}
          </h3>
          <button
            type="button"
            onClick={onOpenSearch}
            className="text-[11.5px] font-medium text-[var(--brand-green)] hover:underline whitespace-nowrap"
          >
            {isEn ? 'Explore all' : 'مشاهده همه'}
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar px-5 pb-1">
          {popularCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onOpenCategory(cat.id)}
              className="shrink-0 w-[132px] text-start rounded-[20px] p-3 border border-[var(--border-hairline)] transition-transform active:scale-[0.98]"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-2.5"
                style={{ backgroundColor: cat.lightBg }}
              >
                <CategoryMotif categoryId={cat.id} className="w-9 h-9" />
              </div>
              <p className="text-[12.5px] font-bold text-[var(--text-ink)] truncate">
                {isEn ? cat.titleEn : cat.titleFa}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                {toPersianDigits(cat.articleCount, persianNumerals)} {isEn ? 'entries' : 'مدخل'}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Recently Published — Editorial List Composition */}
      <section className="px-5 pb-7">
        <div className="flex items-baseline justify-between mb-2">
          <h3 className="text-[15px] font-bold text-[var(--text-forest)]">
            {isEn ? 'Recently Published' : 'تازه‌ترین انتشارها'}
          </h3>
          <span className="text-[11px] text-[var(--text-muted)]">
            {isEn ? 'Winter 2026' : 'آذر ۱۴۰۵'}
          </span>
        </div>
        <div className="divide-y divide-[var(--border-hairline)]">
          {recentArticles.map((art) => {
            const cat = getCategory(art.categoryId);
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => onOpenArticle(art.id)}
                className="w-full text-start py-4 flex items-center gap-3.5 group"
              >
                <ArticleArtwork
                  article={art}
                  category={cat}
                  aspectClass="aspect-square"
                  roundedClass="rounded-2xl"
                  className="w-[74px] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                    <span>{cat ? (isEn ? cat.titleEn : cat.titleFa) : ''}</span>
                    <span aria-hidden="true">·</span>
                    <span>{toPersianDigits(art.publishedDate, persianNumerals)}</span>
                  </div>
                  <h4 className="mt-1 text-[14px] font-bold leading-[1.55] text-[var(--text-ink)] group-hover:text-[var(--text-forest)] transition-colors line-clamp-2">
                    <MixedText text={art.title} />
                  </h4>
                  <p className="mt-1 text-[11.5px] text-[var(--text-muted)]">
                    {formatReadTime(art.readTimeMin, persianNumerals, language)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editor's Recommendations — Soft Tinted Editorial Band */}
      <section className="px-5">
        <div
          className="rounded-[24px] p-4 paper-texture border border-[var(--border-hairline)]"
          style={{ backgroundColor: 'var(--bg-recessed)' }}
        >
          <div className="flex items-baseline justify-between mb-3.5">
            <h3 className="text-[15px] font-bold text-[var(--text-forest)]">
              {isEn ? "Editor's Picks" : 'پیشنهاد سردبیر'}
            </h3>
            <span className="text-[11px] text-[var(--text-muted)]">
              {isEn ? 'Curated pair' : 'دو انتخاب خواندنی'}
            </span>
          </div>
          <div className="space-y-3">
            {editorPicks.map((art, index) => {
              const cat = getCategory(art.categoryId);
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onOpenArticle(art.id)}
                  className="w-full text-start p-3.5 rounded-[18px] transition-colors flex items-start gap-3"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <span className="text-[17px] font-bold text-[var(--brand-green)] leading-none pt-1 shrink-0 tabular-nums">
                    {toPersianDigits(`0${index + 1}`, persianNumerals)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[13.5px] font-bold text-[var(--text-ink)] leading-[1.55]">
                      <MixedText text={art.title} />
                    </h4>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <span>{cat ? (isEn ? cat.titleEn : cat.titleFa) : ''}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatReadTime(art.readTimeMin, persianNumerals, language)}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

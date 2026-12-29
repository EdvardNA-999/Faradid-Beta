import React from 'react';
import { ArrowLeft, Bookmark, BookmarkCheck, Settings } from 'lucide-react';
import { ARTICLES, CATEGORIES } from '../../data/content';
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
  const isEn = language === 'en';
  const featured = ARTICLES.find((a) => a.isFeatured) ?? ARTICLES[0] ?? null;
  const featuredCategory = featured
    ? CATEGORIES.find((c) => c.id === featured.categoryId)
    : undefined;
  const recentArticles = featured
    ? ARTICLES.filter((a) => a.isRecent && a.id !== featured.id).slice(0, 3)
    : [];
  const editorPicks = featured
    ? ARTICLES.filter((a) => a.isEditorPick && a.id !== featured.id).slice(0, 2)
    : [];
  const popularCategories = CATEGORIES.slice(0, 5);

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
          {isEn ? 'Welcome to FARADID' : greeting.title}
        </h1>
        <p className="mt-1.5 text-[13.5px] leading-[1.85] text-[var(--text-muted)]">
          {isEn
            ? 'Beyond the surface, deeper than information. Calm digital literacy in Persian.'
            : greeting.subtitle}
        </p>
      </section>

      {/* Calm Empty State when zero articles are published */}
      {!featured && (
        <section className="px-5 pb-7">
          <div
            className="rounded-[24px] p-6 border border-[var(--border-hairline)] text-center paper-texture"
            style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--shadow-soft)' }}
          >
            <div className="flex justify-center mb-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-recessed)' }}
              >
                <BrandMark size={38} />
              </div>
            </div>
            <h2 className="text-[17px] font-bold text-[var(--text-forest)] leading-snug">
              {isEn ? 'First entries are coming soon' : 'نخستین مدخل‌ها به‌زودی منتشر می‌شوند'}
            </h2>
            <p className="mt-2.5 text-[13px] leading-[1.9] text-[var(--text-muted)]">
              {isEn
                ? 'FARADID is in open beta. Real, sourced Persian articles on digital security, privacy, and technology are currently being drafted and reviewed.'
                : 'فرادید در مرحلهٔ بتای عمومی است. مقاله‌های مستند و بررسی‌شده در حوزهٔ امنیت دیجیتال، حریم خصوصی و آگاهی فناورانه در حال نگارش و بازبینی هستند.'}
            </p>
            <button
              type="button"
              onClick={onOpenSearch}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[var(--brand-forest)] text-[var(--text-on-brand)] text-[12.5px] font-semibold inline-flex items-center gap-1.5"
            >
              <span>{isEn ? 'Browse topics' : 'مرور موضوعات دانشنامه'}</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Featured Article — Shown only when real articles exist */}
      {featured && (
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
      )}

      {/* Continue Reading strip if user has real progress */}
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

      {/* Knowledge Pillars — Horizontal Scroller */}
      <section className="pb-7">
        <div className="px-5 flex items-baseline justify-between mb-3">
          <h3 className="text-[15px] font-bold text-[var(--text-forest)]">
            {isEn ? 'Knowledge Pillars' : 'شاخه‌های دانشنامه'}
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
                {cat.articleCount > 0
                  ? `${toPersianDigits(cat.articleCount, persianNumerals)} ${isEn ? 'entries' : 'مدخل'}`
                  : isEn
                    ? 'Coming soon'
                    : 'به‌زودی'}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Recently Published — Only shown when real recent articles exist */}
      {recentArticles.length > 0 && (
        <section className="px-5 pb-7">
          <div className="flex items-baseline justify-between mb-2">
            <h3 className="text-[15px] font-bold text-[var(--text-forest)]">
              {isEn ? 'Recently Published' : 'تازه‌ترین انتشارها'}
            </h3>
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
      )}

      {/* Editor's Picks — Only shown when real editor picks exist */}
      {editorPicks.length > 0 && (
        <section className="px-5">
          <div
            className="rounded-[24px] p-4 paper-texture border border-[var(--border-hairline)]"
            style={{ backgroundColor: 'var(--bg-recessed)' }}
          >
            <div className="flex items-baseline justify-between mb-3.5">
              <h3 className="text-[15px] font-bold text-[var(--text-forest)]">
                {isEn ? "Editor's Picks" : 'پیشنهاد سردبیر'}
              </h3>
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
      )}
    </div>
  );
};

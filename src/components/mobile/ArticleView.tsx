import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FolderPlus,
  List,
  Type,
} from 'lucide-react';
import { ARTICLES, CATEGORIES } from '../../data/content';
import type { Article, FontSizeOption, UserCollection } from '../../types';
import { DIFFICULTY_LABELS, formatReadTime, formatSize, toPersianDigits } from '../../utils/persian';
import { ArticleArtwork } from '../ArticleArtwork';
import { ArticleDiagram } from '../ArticleDiagrams';
import { MixedText } from '../MixedText';

interface ArticleViewProps {
  article: Article | null;
  isBookmarked: boolean;
  isOffline: boolean;
  fontSize: FontSizeOption;
  comfortableSpacing: boolean;
  justifiedText: boolean;
  persianNumerals: boolean;
  distractionFree: boolean;
  language: 'fa' | 'en';
  collections: UserCollection[];
  initialProgress: number;
  onBack: () => void;
  onToggleBookmark: (id: string) => void;
  onToggleOffline: (id: string) => void;
  onUpdateProgress: (id: string, progress: number) => void;
  onChangeFontSize: (size: FontSizeOption) => void;
  onToggleArticleInCollection: (collectionId: string, articleId: string) => void;
  onOpenArticle: (articleId: string) => void;
}

const FONT_SIZE_CLASSES: Record<FontSizeOption, string> = {
  sm: 'text-[13.5px]',
  md: 'text-[14.5px]',
  lg: 'text-[15.5px]',
  xl: 'text-[17px]',
};

const FONT_SIZE_LABELS: { id: FontSizeOption; label: string }[] = [
  { id: 'sm', label: 'کوچک' },
  { id: 'md', label: 'متوسط' },
  { id: 'lg', label: 'بزرگ' },
  { id: 'xl', label: 'بزرگ‌تر' },
];

export const ArticleView: React.FC<ArticleViewProps> = ({
  article,
  isBookmarked,
  isOffline,
  fontSize,
  comfortableSpacing,
  justifiedText,
  persianNumerals,
  distractionFree,
  language,
  collections,
  initialProgress,
  onBack,
  onToggleBookmark,
  onToggleOffline,
  onUpdateProgress,
  onChangeFontSize,
  onToggleArticleInCollection,
  onOpenArticle,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollPct, setScrollPct] = useState(initialProgress || 8);
  const [tocOpen, setTocOpen] = useState(false);
  const [refsOpen, setRefsOpen] = useState(true);
  const [showTextSheet, setShowTextSheet] = useState(false);
  const [showCollectionSheet, setShowCollectionSheet] = useState(false);

  const category = article ? CATEGORIES.find((c) => c.id === article.categoryId) : undefined;
  const isEn = language === 'en';

  const headings = useMemo(
    () =>
      article
        ? article.blocks.filter(
            (b): b is { type: 'heading'; id: string; text: string } => b.type === 'heading',
          )
        : [],
    [article],
  );

  const relatedArticles = useMemo(
    () =>
      article
        ? article.relatedIds
            .map((id) => ARTICLES.find((a) => a.id === id))
            .filter((a): a is Article => Boolean(a))
        : [],
    [article],
  );

  if (!article) {
    return (
      <div className="relative h-full flex flex-col bg-[var(--bg-canvas)] animate-fade-rise">
        <header className="shrink-0 z-20 backdrop-blur-md bg-[var(--bg-canvas)]/92 border-b border-[var(--border-hairline)]">
          <div className="px-2.5 h-[54px] flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="بازگشت"
              className="w-11 h-11 rounded-full flex items-center justify-center text-[var(--text-ink)] hover:bg-[var(--bg-recessed)]"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <span className="text-[15px] font-bold text-[var(--text-forest)]">
              {isEn ? 'Entry unavailable' : 'مدخل در دسترس نیست'}
            </span>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center p-6">
          <div
            className="w-full rounded-[24px] p-6 border border-[var(--border-hairline)] text-center"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <h1 className="text-[16px] font-bold text-[var(--text-forest)]">
              {isEn ? 'No entry published yet' : 'هنوز مدخلی منتشر نشده است'}
            </h1>
            <p className="mt-2 text-[13px] leading-[1.85] text-[var(--text-muted)]">
              {isEn
                ? 'This entry is not available or has been removed. Return to the encyclopedia to browse upcoming topics.'
                : 'این مدخل در دسترس نیست یا هنوز منتشر نشده است. می‌توانید به خانه یا دانشنامه بازگردید.'}
            </p>
            <button
              type="button"
              onClick={onBack}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[var(--brand-forest)] text-[var(--text-on-brand)] text-[12.5px] font-semibold"
            >
              {isEn ? 'Go back' : 'بازگشت'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) return;
    const pct = Math.min(100, Math.max(5, Math.round((el.scrollTop / max) * 100)));
    setScrollPct(pct);
    onUpdateProgress(article.id, pct);
  };

  const jumpToHeading = (headingId: string) => {
    setTocOpen(false);
    const target = scrollRef.current?.querySelector(`[data-heading-id="${headingId}"]`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const lineHeightClass = comfortableSpacing ? 'leading-[2.0]' : 'leading-[1.75]';
  const alignClass = justifiedText ? 'text-justify' : 'text-start';

  return (
    <div className="relative h-full flex flex-col bg-[var(--bg-canvas)] animate-fade-rise">
      {/* Compact Sticky Reading Top Bar */}
      <header className="shrink-0 z-20 backdrop-blur-md bg-[var(--bg-canvas)]/92 border-b border-[var(--border-hairline)]">
        <div className="px-2.5 h-[54px] flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="بازگشت"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[var(--text-ink)] hover:bg-[var(--bg-recessed)]"
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                setShowCollectionSheet(false);
                setShowTextSheet((v) => !v);
              }}
              aria-label="تنظیم اندازه متن"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                showTextSheet
                  ? 'bg-[var(--bg-recessed)] text-[var(--text-forest)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              <Type className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowTextSheet(false);
                setShowCollectionSheet((v) => !v);
              }}
              aria-label="افزودن به مجموعه"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-ink)]"
            >
              <FolderPlus className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => onToggleOffline(article.id)}
              aria-label={isOffline ? 'حذف نسخه آفلاین' : 'ذخیره آفلاین'}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                isOffline
                  ? 'text-[var(--brand-green)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              {isOffline ? <Check className="w-[18px] h-[18px]" /> : <Download className="w-[18px] h-[18px]" />}
            </button>
            <button
              type="button"
              onClick={() => onToggleBookmark(article.id)}
              aria-label={isBookmarked ? 'حذف نشان' : 'نشان‌کردن'}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                isBookmarked
                  ? 'text-[var(--brand-green)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-[19px] h-[19px]" />
              ) : (
                <Bookmark className="w-[19px] h-[19px]" />
              )}
            </button>
          </div>
        </div>

        {/* Reading Progress Hairline */}
        <div className="h-[2.5px] w-full bg-transparent">
          <div
            className="h-full transition-all duration-150"
            style={{ width: `${scrollPct}%`, backgroundColor: 'var(--brand-green)' }}
          />
        </div>
      </header>

      {/* Scrollable Article Content */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto phone-scroll px-5 pt-5 pb-12"
      >
        {/* Quiet unboxed metadata header */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-[var(--text-muted)] mb-2.5">
          <span className="font-medium text-[var(--brand-green)]">
            {category ? (isEn ? category.titleEn : category.titleFa) : ''}
          </span>
          <span aria-hidden="true">·</span>
          <span>{DIFFICULTY_LABELS[article.difficulty][language]}</span>
          <span aria-hidden="true">·</span>
          <span>{formatReadTime(article.readTimeMin, persianNumerals, language)}</span>
        </div>

        <h1 className="text-[22px] font-bold leading-[1.48] text-[var(--text-forest)]">
          <MixedText text={article.title} />
        </h1>
        <p className="mt-3 text-[14px] leading-[1.85] text-[var(--text-muted)]">
          <MixedText text={article.subtitle} />
        </p>

        {/* Byline & Dates */}
        {!distractionFree && (
          <div className="mt-4 py-3 border-y border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--text-muted)]">
            <div>
              <span className="font-semibold text-[var(--text-ink)]">{article.author}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{article.authorRole}</span>
            </div>
            <div>
              <span>انتشار: {toPersianDigits(article.publishedDate, persianNumerals)}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>به‌روزرسانی: {toPersianDigits(article.updatedDate, persianNumerals)}</span>
            </div>
          </div>
        )}

        {/* Hero Artwork */}
        <figure className="mt-5 mb-6">
          <ArticleArtwork
            article={article}
            category={category}
            aspectClass="aspect-[4/3]"
            roundedClass="rounded-[22px]"
          />
          <figcaption className="mt-2 text-[11.5px] text-[var(--text-muted)] text-center">
            {article.imageAlt}
          </figcaption>
        </figure>

        {/* Collapsible Table of Contents */}
        {headings.length > 0 && !distractionFree && (
          <div
            className="mb-6 rounded-[18px] border border-[var(--border-hairline)] overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <button
              type="button"
              onClick={() => setTocOpen((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-[12.5px] font-semibold text-[var(--text-forest)]"
            >
              <span className="inline-flex items-center gap-2">
                <List className="w-4 h-4 text-[var(--brand-green)]" />
                فهرست مطالب ({toPersianDigits(headings.length, persianNumerals)} بخش)
              </span>
              {tocOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {tocOpen && (
              <div className="px-4 pb-3 pt-1 border-t border-[var(--border-hairline)] space-y-1.5">
                {headings.map((h, i) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => jumpToHeading(h.id)}
                    className="w-full text-start py-1.5 flex items-baseline gap-2.5 text-[12.5px] text-[var(--text-ink)] hover:text-[var(--brand-green)] transition-colors"
                  >
                    <span className="text-[11px] text-[var(--brand-green)] tabular-nums">
                      {toPersianDigits(`0${i + 1}`, persianNumerals)}
                    </span>
                    <span>{h.text}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Structured Article Body */}
        <article className={`space-y-5 text-[var(--text-ink)] ${FONT_SIZE_CLASSES[fontSize]} ${lineHeightClass}`}>
          {article.blocks.map((block, index) => {
            switch (block.type) {
              case 'heading':
                return (
                  <h2
                    key={index}
                    data-heading-id={block.id}
                    className="pt-3 text-[17.5px] font-bold text-[var(--text-forest)] scroll-mt-16"
                  >
                    {block.text}
                  </h2>
                );

              case 'paragraph':
                return (
                  <p key={index} className={alignClass}>
                    <MixedText text={block.text} />
                  </p>
                );

              case 'definition':
                return (
                  <div
                    key={index}
                    className="rounded-[20px] p-4 border border-[var(--border-hairline)]"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <div className="flex items-baseline justify-between gap-2 mb-1.5">
                      <span className="text-[14px] font-bold text-[var(--text-forest)]">
                        تعریف: {block.term}
                      </span>
                      <span className="text-[11px] font-latin text-[var(--text-muted)]" dir="ltr">
                        {block.termEn}
                      </span>
                    </div>
                    <p className="text-[13px] leading-[1.85] text-[var(--text-ink)]">
                      <MixedText text={block.body} />
                    </p>
                  </div>
                );

              case 'note':
                return (
                  <div
                    key={index}
                    className="rounded-[20px] p-4 bg-[#F9EAE2]/70 dark:bg-[#322622] border border-[#E99B83]/40 dark:border-[#D98F79]/30"
                  >
                    <p className="text-[12px] font-bold text-[#7C3522] dark:text-[#F1C2B3] mb-1">
                      {block.label}
                    </p>
                    <p className="text-[13px] leading-[1.85] text-[#4E2D24] dark:text-[#EFECE3]">
                      <MixedText text={block.body} />
                    </p>
                  </div>
                );

              case 'quote':
                return (
                  <blockquote
                    key={index}
                    className="my-6 py-5 border-y border-[var(--border-strong)] text-center px-2"
                  >
                    <p className="text-[15.5px] font-medium leading-[1.9] text-[var(--text-forest)]">
                      «{block.text}»
                    </p>
                    <footer className="mt-2.5 text-[11.5px] text-[var(--text-muted)]">
                      {block.attribution}
                    </footer>
                  </blockquote>
                );

              case 'diagram':
                return (
                  <figure
                    key={index}
                    className="rounded-[20px] p-4 border border-[var(--border-hairline)]"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <ArticleDiagram diagramId={block.diagramId} />
                    <figcaption className="mt-2.5 text-[11.5px] text-[var(--text-muted)] text-center">
                      {block.caption}
                    </figcaption>
                  </figure>
                );

              case 'list':
                return (
                  <ul key={index} className="space-y-2.5 pr-4">
                    {block.items.map((item, idx) => (
                      <li key={idx} className="relative text-[13.5px] leading-[1.85] pr-3">
                        <span
                          aria-hidden="true"
                          className="absolute right-0 top-[11px] w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: 'var(--brand-green)' }}
                        />
                        <MixedText text={item} />
                      </li>
                    ))}
                  </ul>
                );
            }
          })}
        </article>

        {/* Offline Footprint Hint */}
        {isOffline && (
          <div className="mt-6 py-2.5 px-3.5 rounded-xl bg-[var(--bg-recessed)] text-[11.5px] text-[var(--text-muted)] text-center">
            نسخه آفلاین این مقاله روی دستگاه ذخیره شده است ({formatSize(article.sizeKb, persianNumerals)})
          </div>
        )}

        {/* References & Sources */}
        {!distractionFree && article.references.length > 0 && (
          <section className="mt-8 pt-5 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setRefsOpen((v) => !v)}
              className="w-full flex items-center justify-between text-[14px] font-bold text-[var(--text-forest)]"
            >
              <span>منابع و مآخذ ({toPersianDigits(article.references.length, persianNumerals)})</span>
              {refsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {refsOpen && (
              <ol className="mt-3 space-y-3">
                {article.references.map((ref, idx) => (
                  <li
                    key={idx}
                    className="p-3 rounded-2xl border border-[var(--border-hairline)] text-left"
                    dir="ltr"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <p className="text-[12px] font-semibold font-latin text-[var(--text-ink)]">
                      {idx + 1}. {ref.title}
                    </p>
                    <p className="text-[11px] font-latin text-[var(--text-muted)] mt-0.5">
                      {ref.author} · {ref.source} ({ref.year})
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="mt-8 pt-5 border-t border-[var(--border-hairline)]">
            <h3 className="text-[14px] font-bold text-[var(--text-forest)] mb-3">
              مقاله‌های مرتبط
            </h3>
            <div className="space-y-3">
              {relatedArticles.map((rel) => {
                const relCat = CATEGORIES.find((c) => c.id === rel.categoryId);
                return (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onOpenArticle(rel.id)}
                    className="w-full text-start p-3 rounded-[18px] border border-[var(--border-hairline)] flex items-center gap-3 hover:border-[var(--border-strong)] transition-colors"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <ArticleArtwork
                      article={rel}
                      category={relCat}
                      aspectClass="aspect-square"
                      roundedClass="rounded-xl"
                      className="w-14 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-[var(--text-ink)] line-clamp-2 leading-[1.5]">
                        <MixedText text={rel.title} />
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-1">
                        {formatReadTime(rel.readTimeMin, persianNumerals, language)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Font Size Quick Sheet */}
      {showTextSheet && (
        <div className="absolute inset-x-0 bottom-0 z-30 p-4 animate-sheet-up">
          <div
            className="rounded-[24px] p-4 border border-[var(--border-strong)]"
            style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--shadow-editorial)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[13.5px] font-bold text-[var(--text-forest)]">اندازه قلم مطالعه</span>
              <button
                type="button"
                onClick={() => setShowTextSheet(false)}
                className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-ink)]"
              >
                بستن
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[var(--bg-recessed)]">
              {FONT_SIZE_LABELS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeFontSize(opt.id)}
                  className={`py-2 rounded-lg text-[12px] font-medium transition-colors ${
                    fontSize === opt.id
                      ? 'bg-[var(--brand-forest)] text-[var(--text-on-brand)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add to Collection Sheet */}
      {showCollectionSheet && (
        <div className="absolute inset-x-0 bottom-0 z-30 p-4 animate-sheet-up">
          <div
            className="rounded-[24px] p-4 border border-[var(--border-strong)]"
            style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--shadow-editorial)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[13.5px] font-bold text-[var(--text-forest)]">افزودن به مجموعه</span>
              <button
                type="button"
                onClick={() => setShowCollectionSheet(false)}
                className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-ink)]"
              >
                بستن
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {collections.map((col) => {
                const included = col.articleIds.includes(article.id);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => onToggleArticleInCollection(col.id, article.id)}
                    className="w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between border border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
                    style={{ backgroundColor: included ? 'var(--bg-recessed)' : 'transparent' }}
                  >
                    <span className="text-[13px] font-medium text-[var(--text-ink)]">{col.name}</span>
                    {included && <Check className="w-4 h-4 text-[var(--brand-green)]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

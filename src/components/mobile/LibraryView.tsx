import React, { useState } from 'react';
import { Bookmark, Plus, Trash2, X } from 'lucide-react';
import { ARTICLES, CATEGORIES } from '../../data/content';
import type { ReadingHistoryItem, UserCollection } from '../../types';
import { formatReadTime, formatSize, toPersianDigits } from '../../utils/persian';
import { ArticleArtwork } from '../ArticleArtwork';
import { MixedText } from '../MixedText';

type LibraryTab = 'saved' | 'offline' | 'continue' | 'history' | 'collections';

interface LibraryViewProps {
  bookmarks: string[];
  offlineIds: string[];
  readingProgress: Record<string, number>;
  history: ReadingHistoryItem[];
  collections: UserCollection[];
  persianNumerals: boolean;
  language: 'fa' | 'en';
  onOpenArticle: (articleId: string) => void;
  onToggleBookmark: (articleId: string) => void;
  onToggleOffline: (articleId: string) => void;
  onCreateCollection: (name: string, description: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  onClearHistory: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  bookmarks,
  offlineIds,
  readingProgress,
  history,
  collections,
  persianNumerals,
  language,
  onOpenArticle,
  onToggleBookmark,
  onToggleOffline,
  onCreateCollection,
  onDeleteCollection,
  onClearHistory,
}) => {
  const [activeTab, setActiveTab] = useState<LibraryTab>('saved');
  const [creatingCollection, setCreatingCollection] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [expandedCollectionId, setExpandedCollectionId] = useState<string | null>(
    collections[0]?.id ?? null,
  );

  const isEn = language === 'en';
  const savedArticles = ARTICLES.filter((a) => bookmarks.includes(a.id));
  const offlineArticles = ARTICLES.filter((a) => offlineIds.includes(a.id));
  const continueArticles = Object.entries(readingProgress)
    .filter(([, p]) => p > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id, pct]) => ({ article: ARTICLES.find((a) => a.id === id), pct }))
    .filter((item): item is { article: (typeof ARTICLES)[number]; pct: number } => Boolean(item.article));

  const totalOfflineKb = offlineArticles.reduce((sum, a) => sum + a.sizeKb, 0);

  const tabs: { id: LibraryTab; label: string }[] = [
    { id: 'saved', label: isEn ? 'Saved' : 'نشان‌شده' },
    { id: 'offline', label: isEn ? 'Offline' : 'آفلاین' },
    { id: 'continue', label: isEn ? 'Reading' : 'ادامه مطالعه' },
    { id: 'history', label: isEn ? 'History' : 'تاریخچه' },
    { id: 'collections', label: isEn ? 'Collections' : 'مجموعه‌ها' },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateCollection(newName.trim(), newDesc.trim() || 'مجموعه شخصی مطالعه');
    setNewName('');
    setNewDesc('');
    setCreatingCollection(false);
  };

  return (
    <div className="animate-fade-rise pb-8">
      <header className="px-5 pt-5 pb-3">
        <p className="text-[11.5px] text-[var(--brand-green)] font-medium">
          {isEn ? 'Curated Archive' : 'آرشیو شخصی'}
        </p>
        <h1 className="text-[22px] font-bold text-[var(--text-forest)] mt-0.5">
          {isEn ? 'Personal Library' : 'کتابخانه من'}
        </h1>
        <p className="text-[12.5px] text-[var(--text-muted)] mt-1">
          {toPersianDigits(savedArticles.length, persianNumerals)} مقاله نشان‌شده ·{' '}
          {toPersianDigits(offlineArticles.length, persianNumerals)} نسخه آفلاین ·{' '}
          {toPersianDigits(collections.length, persianNumerals)} مجموعه
        </p>
      </header>

      {/* Clean Segment Selector */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar px-5 pb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-[12px] font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[var(--brand-forest)] text-[var(--text-on-brand)]'
                : 'bg-[var(--bg-recessed)] text-[var(--text-muted)] hover:text-[var(--text-ink)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="px-5">
        {/* Saved Tab */}
        {activeTab === 'saved' && (
          <div className="space-y-3">
            {savedArticles.length === 0 ? (
              <EmptyNotice
                title="هنوز مقاله‌ای نشان نشده"
                body="هنگام خواندن مقاله‌ها با دکمه نشان می‌توانید آن‌ها را اینجا نگه دارید."
              />
            ) : (
              savedArticles.map((art) => {
                const cat = CATEGORIES.find((c) => c.id === art.categoryId);
                return (
                  <div
                    key={art.id}
                    className="rounded-[20px] p-3 border border-[var(--border-hairline)] flex items-center gap-3"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenArticle(art.id)}
                      className="flex items-center gap-3 flex-1 min-w-0 text-start"
                    >
                      <ArticleArtwork
                        article={art}
                        category={cat}
                        aspectClass="aspect-square"
                        roundedClass="rounded-xl"
                        className="w-16 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] text-[var(--text-muted)]">{cat?.titleFa}</p>
                        <h3 className="text-[13.5px] font-bold text-[var(--text-ink)] line-clamp-2 leading-[1.5] mt-0.5">
                          <MixedText text={art.title} />
                        </h3>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {formatReadTime(art.readTimeMin, persianNumerals, language)}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(art.id)}
                      aria-label="حذف از نشان‌شده‌ها"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--brand-green)] hover:bg-[var(--bg-recessed)] shrink-0"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Offline Tab */}
        {activeTab === 'offline' && (
          <div className="space-y-3">
            <div
              className="rounded-2xl px-4 py-3 border border-[var(--border-hairline)] flex items-center justify-between text-[12px]"
              style={{ backgroundColor: 'var(--bg-recessed)' }}
            >
              <span className="text-[var(--text-muted)]">فضای استفاده‌شده آفلاین</span>
              <span className="font-bold text-[var(--text-forest)] tabular-nums">
                {formatSize(totalOfflineKb, persianNumerals)}
              </span>
            </div>
            {offlineArticles.length === 0 ? (
              <EmptyNotice
                title="فهرست آفلاین خالی است"
                body="مقاله‌های محبوبتان را ذخیره کنید تا بدون اینترنت هم در دسترس باشند."
              />
            ) : (
              offlineArticles.map((art) => {
                const cat = CATEGORIES.find((c) => c.id === art.categoryId);
                return (
                  <div
                    key={art.id}
                    className="rounded-[20px] p-3 border border-[var(--border-hairline)] flex items-center gap-3"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenArticle(art.id)}
                      className="flex items-center gap-3 flex-1 min-w-0 text-start"
                    >
                      <ArticleArtwork
                        article={art}
                        category={cat}
                        aspectClass="aspect-square"
                        roundedClass="rounded-xl"
                        className="w-14 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[13.5px] font-bold text-[var(--text-ink)] line-clamp-1">
                          <MixedText text={art.title} />
                        </h3>
                        <p className="text-[11px] text-[var(--text-muted)] mt-1">
                          {formatSize(art.sizeKb, persianNumerals)} · آماده خواندن بدون اینترنت
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleOffline(art.id)}
                      aria-label="حذف نسخه آفلاین"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent-coral-ink)] shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Continue Reading Tab */}
        {activeTab === 'continue' && (
          <div className="space-y-3">
            {continueArticles.length === 0 ? (
              <EmptyNotice
                title="مقاله‌ای در حال مطالعه نیست"
                body="هر مقاله‌ای که باز کنید پیشرفت مطالعه‌اش اینجا ثبت می‌شود."
              />
            ) : (
              continueArticles.map(({ article: art, pct }) => {
                const cat = CATEGORIES.find((c) => c.id === art.categoryId);
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => onOpenArticle(art.id)}
                    className="w-full text-start rounded-[20px] p-3.5 border border-[var(--border-hairline)]"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>{cat?.titleFa}</span>
                      <span className="tabular-nums font-medium text-[var(--brand-green)]">
                        {toPersianDigits(pct, persianNumerals)}٪ خوانده شده
                      </span>
                    </div>
                    <h3 className="text-[14px] font-bold text-[var(--text-ink)] mt-1.5 leading-[1.55]">
                      <MixedText text={art.title} />
                    </h3>
                    <div className="mt-3 h-1.5 rounded-full bg-[var(--bg-recessed)] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: 'var(--brand-green)' }}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* Reading History Tab */}
        {activeTab === 'history' && (
          <div>
            {history.length > 0 && (
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-[11.5px] text-[var(--text-muted)] hover:text-[var(--text-ink)]"
                >
                  پاک‌کردن تاریخچه
                </button>
              </div>
            )}
            {history.length === 0 ? (
              <EmptyNotice
                title="تاریخچه مطالعه خالی است"
                body="مقاله‌هایی که می‌خوانید بر اساس زمان اینجا مرتب می‌شوند."
              />
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {history.map((item) => {
                  const art = ARTICLES.find((a) => a.id === item.articleId);
                  if (!art) return null;
                  return (
                    <button
                      key={`${item.articleId}-${item.timestamp}`}
                      type="button"
                      onClick={() => onOpenArticle(art.id)}
                      className="w-full text-start py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <h3 className="text-[13.5px] font-semibold text-[var(--text-ink)] truncate">
                          <MixedText text={art.title} />
                        </h3>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {toPersianDigits(item.timestamp, persianNumerals)} ·{' '}
                          {toPersianDigits(item.progress, persianNumerals)}٪
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Collections Tab */}
        {activeTab === 'collections' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setCreatingCollection(true)}
              className="w-full py-3 rounded-2xl border border-dashed border-[var(--border-strong)] flex items-center justify-center gap-2 text-[13px] font-medium text-[var(--text-forest)] hover:bg-[var(--bg-recessed)] transition-colors"
            >
              <Plus className="w-4 h-4" />
              ساخت مجموعه جدید
            </button>

            {creatingCollection && (
              <form
                onSubmit={handleCreate}
                className="rounded-[20px] p-4 border border-[var(--border-strong)] space-y-2.5 animate-fade-rise"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-bold text-[var(--text-forest)]">
                    مجموعه تازه
                  </span>
                  <button
                    type="button"
                    onClick={() => setCreatingCollection(false)}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--text-muted)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="نام مجموعه، مثلاً منابع شبکه‌شناسی"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-hairline)] text-[13px] bg-[var(--bg-canvas)] text-[var(--text-ink)] outline-none focus:border-[var(--brand-green)]"
                />
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="توضیح کوتاه (اختیاری)"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-hairline)] text-[13px] bg-[var(--bg-canvas)] text-[var(--text-ink)] outline-none focus:border-[var(--brand-green)]"
                />
                <button
                  type="submit"
                  className="w-full h-10 rounded-xl bg-[var(--brand-forest)] text-[var(--text-on-brand)] text-[13px] font-semibold"
                >
                  ذخیره مجموعه
                </button>
              </form>
            )}

            {collections.length === 0 && !creatingCollection && (
              <EmptyNotice
                title="هنوز مجموعه‌ای نساخته‌اید"
                body="با دکمهٔ بالا می‌توانید برای دسته‌بندی مطالب خواندنی خود مجموعه بسازید."
              />
            )}

            {collections.map((col) => {
              const expanded = expandedCollectionId === col.id;
              const items = ARTICLES.filter((a) => col.articleIds.includes(a.id));
              return (
                <div
                  key={col.id}
                  className="rounded-[22px] border border-[var(--border-hairline)] overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="p-4 flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedCollectionId(expanded ? null : col.id)}
                      className="text-start flex-1 min-w-0"
                    >
                      <h3 className="text-[14.5px] font-bold text-[var(--text-forest)]">
                        {col.name}
                      </h3>
                      <p className="text-[12px] text-[var(--text-muted)] mt-0.5 leading-[1.7]">
                        {col.description}
                      </p>
                      <p className="text-[11px] text-[var(--brand-green)] mt-1.5 tabular-nums">
                        {toPersianDigits(items.length, persianNumerals)} مقاله ·{' '}
                        {toPersianDigits(col.createdAt, persianNumerals)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCollection(col.id)}
                      aria-label="حذف مجموعه"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent-coral-ink)]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {expanded && (
                    <div className="px-4 pb-3 pt-1 border-t border-[var(--border-hairline)] space-y-2">
                      {items.length === 0 ? (
                        <p className="text-[12px] text-[var(--text-muted)] py-2">
                          هنوز مقاله‌ای به این مجموعه افزوده نشده است. از داخل صفحه مقاله می‌توانید آن را اضافه کنید.
                        </p>
                      ) : (
                        items.map((art) => (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => onOpenArticle(art.id)}
                            className="w-full text-start py-1.5 text-[12.5px] font-medium text-[var(--text-ink)] hover:text-[var(--brand-green)] flex items-center justify-between"
                          >
                            <span className="truncate">
                              <MixedText text={art.title} />
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const EmptyNotice: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <div
    className="rounded-[22px] p-6 text-center border border-[var(--border-hairline)]"
    style={{ backgroundColor: 'var(--bg-surface)' }}
  >
    <p className="text-[14px] font-bold text-[var(--text-forest)]">{title}</p>
    <p className="text-[12px] text-[var(--text-muted)] mt-1.5 leading-[1.8]">{body}</p>
  </div>
);

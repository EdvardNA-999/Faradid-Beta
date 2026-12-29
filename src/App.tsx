import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Bookmark,
  BookOpen,
  Compass,
  Home,
  Moon,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { ArticleView } from './components/mobile/ArticleView';
import { EncyclopediaView } from './components/mobile/EncyclopediaView';
import { HomeView } from './components/mobile/HomeView';
import { LibraryView } from './components/mobile/LibraryView';
import { PhoneFrame } from './components/mobile/PhoneFrame';
import { SearchView } from './components/mobile/SearchView';
import { SettingsView } from './components/mobile/SettingsView';
import { BrandIdentityTab } from './components/studio/BrandIdentityTab';
import { ColorTypeTab } from './components/studio/ColorTypeTab';
import { ComponentsTab } from './components/studio/ComponentsTab';
import { ARTICLES, INITIAL_COLLECTIONS } from './data/content';
import type {
  AppScreen,
  CategoryId,
  FaradidState,
  FontSizeOption,
  LanguageMode,
  StudioTab,
  ThemeMode,
} from './types';
import { toPersianDigits } from './utils/persian';

const STORAGE_KEY = 'faradid_app_state_v1';

const DEFAULT_STATE: FaradidState = {
  themeMode: 'light',
  fontSize: 'md',
  comfortableSpacing: true,
  justifiedText: false,
  persianNumerals: true,
  distractionFree: false,
  language: 'fa',
  bookmarks: [],
  offlineIds: [],
  readingProgress: {},
  history: [],
  recentSearches: [],
  collections: INITIAL_COLLECTIONS,
  notifications: {
    weeklyDigest: true,
    newArticles: true,
    readingReminders: false,
    editorialNotes: true,
  },
};

const VALID_ARTICLE_IDS = new Set(ARTICLES.map((a) => a.id));

function loadInitialState(): FaradidState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<FaradidState>;
    const bookmarks = Array.isArray(parsed.bookmarks)
      ? parsed.bookmarks.filter((id) => VALID_ARTICLE_IDS.has(id))
      : [];
    const offlineIds = Array.isArray(parsed.offlineIds)
      ? parsed.offlineIds.filter((id) => VALID_ARTICLE_IDS.has(id))
      : [];
    const readingProgress: Record<string, number> = {};
    if (parsed.readingProgress && typeof parsed.readingProgress === 'object') {
      for (const [id, pct] of Object.entries(parsed.readingProgress)) {
        if (VALID_ARTICLE_IDS.has(id) && typeof pct === 'number') {
          readingProgress[id] = pct;
        }
      }
    }
    const history = Array.isArray(parsed.history)
      ? parsed.history.filter((h) => h && VALID_ARTICLE_IDS.has(h.articleId))
      : [];
    const collections = Array.isArray(parsed.collections)
      ? parsed.collections.map((c) => ({
          ...c,
          articleIds: Array.isArray(c.articleIds)
            ? c.articleIds.filter((id) => VALID_ARTICLE_IDS.has(id))
            : [],
        }))
      : DEFAULT_STATE.collections;

    return {
      ...DEFAULT_STATE,
      ...parsed,
      bookmarks,
      offlineIds,
      readingProgress,
      history,
      collections,
      notifications: {
        ...DEFAULT_STATE.notifications,
        ...(parsed.notifications ?? {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const SCREEN_META: Record<AppScreen, { label: string; note: string }> = {
  home: {
    label: 'خانه',
    note: 'صفحه نخست با ضرباهنگ ویراستاری متنوع، مقاله برگزیده، بخش کاوش مصور، تازه‌ترین انتشارها و پیشنهاد سردبیر.',
  },
  encyclopedia: {
    label: 'دانشنامه',
    note: 'هشت شاخه موضوعی با هویت رنگی لطیف و تصویرسازی‌های هندسی اختصاصی، بدون شبکه‌های تکراری آیکون‌محور.',
  },
  article: {
    label: 'مقاله',
    note: 'تجربه محوری مطالعه با نوار پیشرفت، فهرست مطالب، بلوک‌های تعریف و یادداشت، نمودارهای برداری و منابع دانشگاهی.',
  },
  search: {
    label: 'جستجو',
    note: 'جستجوی صمیمی و لحظه‌ای با تاریخچه اخیر، موضوعات پیشنهادی و فیلتر دسته‌بندی و سطح دشواری.',
  },
  library: {
    label: 'کتابخانه',
    note: 'فضای شخصی خواننده شامل نشان‌شده‌ها، نسخه‌های آفلاین، ادامه مطالعه، تاریخچه و ساخت مجموعه‌های تازه.',
  },
  settings: {
    label: 'تنظیمات',
    note: 'مدیریت تم روشن/تاریک/سیستم، اندازه قلم زنده، ترجیحات مطالعه، حافظه آفلاین و اعلان‌ها.',
  },
};

export default function App() {
  const [studioTab, setStudioTab] = useState<StudioTab>('app');
  const [state, setState] = useState<FaradidState>(loadInitialState);
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [prevScreen, setPrevScreen] = useState<AppScreen>('home');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(ARTICLES[0]?.id ?? null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );
  const toastTimerRef = useRef<number | null>(null);

  const isDark =
    state.themeMode === 'dark' || (state.themeMode === 'system' && systemDark);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota failures gracefully
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  const navigateScreen = useCallback(
    (screen: AppScreen) => {
      if (screen !== 'article' && screen !== 'settings') {
        setPrevScreen(screen);
      }
      if (screen !== 'encyclopedia') {
        setSelectedCategoryId(null);
      }
      setActiveScreen(screen);
    },
    [],
  );

  const openArticle = useCallback(
    (articleId: string) => {
      if (activeScreen !== 'article') {
        setPrevScreen(activeScreen);
      }
      setActiveArticleId(articleId);
      setActiveScreen('article');
      setState((prev) => {
        const currentProgress = prev.readingProgress[articleId] ?? 8;
        const filtered = prev.history.filter((h) => h.articleId !== articleId);
        return {
          ...prev,
          readingProgress: {
            ...prev.readingProgress,
            [articleId]: currentProgress,
          },
          history: [
            { articleId, timestamp: 'همین الان', progress: currentProgress },
            ...filtered,
          ].slice(0, 12),
        };
      });
    },
    [activeScreen],
  );

  const toggleBookmark = useCallback(
    (articleId: string) => {
      setState((prev) => {
        const exists = prev.bookmarks.includes(articleId);
        showToast(exists ? 'از نشان‌شده‌ها حذف شد' : 'در نشان‌شده‌ها ذخیره شد');
        return {
          ...prev,
          bookmarks: exists
            ? prev.bookmarks.filter((id) => id !== articleId)
            : [articleId, ...prev.bookmarks],
        };
      });
    },
    [showToast],
  );

  const toggleOffline = useCallback(
    (articleId: string) => {
      setState((prev) => {
        const exists = prev.offlineIds.includes(articleId);
        showToast(exists ? 'نسخه آفلاین حذف شد' : 'برای مطالعه آفلاین ذخیره شد');
        return {
          ...prev,
          offlineIds: exists
            ? prev.offlineIds.filter((id) => id !== articleId)
            : [articleId, ...prev.offlineIds],
        };
      });
    },
    [showToast],
  );

  const updateProgress = useCallback((articleId: string, progress: number) => {
    setState((prev) => {
      const existing = prev.readingProgress[articleId] ?? 0;
      if (Math.abs(progress - existing) < 3) return prev;
      return {
        ...prev,
        readingProgress: {
          ...prev.readingProgress,
          [articleId]: progress,
        },
        history: prev.history.map((h) =>
          h.articleId === articleId ? { ...h, progress } : h,
        ),
      };
    });
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setState((prev) => ({ ...prev, themeMode: mode }));
  }, []);

  const setFontSize = useCallback((size: FontSizeOption) => {
    setState((prev) => ({ ...prev, fontSize: size }));
  }, []);

  const setLanguage = useCallback((language: LanguageMode) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const togglePref = useCallback(
    (key: 'comfortableSpacing' | 'justifiedText' | 'persianNumerals' | 'distractionFree') => {
      setState((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    [],
  );

  const toggleNotification = useCallback((key: keyof FaradidState['notifications']) => {
    setState((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: !prev.notifications[key] },
    }));
  }, []);

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      recentSearches: [clean, ...prev.recentSearches.filter((t) => t !== clean)].slice(0, 6),
    }));
  }, []);

  const removeRecentSearch = useCallback((term: string) => {
    setState((prev) => ({
      ...prev,
      recentSearches: prev.recentSearches.filter((t) => t !== term),
    }));
  }, []);

  const clearRecentSearches = useCallback(() => {
    setState((prev) => ({ ...prev, recentSearches: [] }));
  }, []);

  const createCollection = useCallback(
    (name: string, description: string) => {
      const id = `col-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        collections: [
          {
            id,
            name,
            description,
            articleIds: [],
            createdAt: 'امروز',
          },
          ...prev.collections,
        ],
      }));
      showToast('مجموعه تازه ساخته شد');
    },
    [showToast],
  );

  const deleteCollection = useCallback(
    (collectionId: string) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.filter((c) => c.id !== collectionId),
      }));
      showToast('مجموعه حذف شد');
    },
    [showToast],
  );

  const toggleArticleInCollection = useCallback(
    (collectionId: string, articleId: string) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) => {
          if (c.id !== collectionId) return c;
          const has = c.articleIds.includes(articleId);
          showToast(has ? 'از مجموعه برداشته شد' : 'به مجموعه افزوده شد');
          return {
            ...c,
            articleIds: has
              ? c.articleIds.filter((id) => id !== articleId)
              : [...c.articleIds, articleId],
          };
        }),
      }));
    },
    [showToast],
  );

  const clearHistory = useCallback(() => {
    setState((prev) => ({ ...prev, history: [] }));
    showToast('تاریخچه مطالعه پاک شد');
  }, [showToast]);

  const clearOffline = useCallback(() => {
    setState((prev) => ({ ...prev, offlineIds: [] }));
    showToast('حافظه آفلاین پاک‌سازی شد');
  }, [showToast]);

  const activeArticle =
    (activeArticleId ? ARTICLES.find((a) => a.id === activeArticleId) : undefined) ??
    ARTICLES[0] ??
    null;

  const studioNavItems: { id: StudioTab; label: string }[] = [
    { id: 'app', label: 'پیش‌نمایش اپ' },
    { id: 'brand', label: 'هویت برند' },
    { id: 'tokens', label: 'رنگ و تایپوگرافی' },
    { id: 'components', label: 'کامپوننت‌ها' },
  ];

  const screenButtons: {
    id: AppScreen;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'خانه', icon: Home },
    { id: 'encyclopedia', label: 'دانشنامه', icon: Compass },
    { id: 'article', label: 'مقاله', icon: BookOpen },
    { id: 'search', label: 'جستجو', icon: Search },
    { id: 'library', label: 'کتابخانه', icon: Bookmark },
    { id: 'settings', label: 'تنظیمات', icon: Settings },
  ];

  const isNative = Capacitor.isNativePlatform();

  const mobileApp = (
    <PhoneFrame
      activeScreen={activeScreen}
      language={state.language}
      persianNumerals={state.persianNumerals}
      toastMessage={toastMessage}
      nativeMode={isNative}
      onNavigate={navigateScreen}
    >
      {activeScreen === 'home' && (
        <HomeView
          bookmarks={state.bookmarks}
          persianNumerals={state.persianNumerals}
          language={state.language}
          readingProgress={state.readingProgress}
          onOpenArticle={openArticle}
          onToggleBookmark={toggleBookmark}
          onOpenCategory={(catId) => {
            setSelectedCategoryId(catId);
            setPrevScreen('encyclopedia');
            setActiveScreen('encyclopedia');
          }}
          onOpenSettings={() => {
            setPrevScreen('home');
            setActiveScreen('settings');
          }}
          onOpenSearch={() => navigateScreen('search')}
        />
      )}

      {activeScreen === 'encyclopedia' && (
        <EncyclopediaView
          selectedCategoryId={selectedCategoryId}
          persianNumerals={state.persianNumerals}
          language={state.language}
          onSelectCategory={setSelectedCategoryId}
          onOpenArticle={openArticle}
        />
      )}

      {activeScreen === 'article' && (
        <ArticleView
          article={activeArticle}
          isBookmarked={activeArticle ? state.bookmarks.includes(activeArticle.id) : false}
          isOffline={activeArticle ? state.offlineIds.includes(activeArticle.id) : false}
          fontSize={state.fontSize}
          comfortableSpacing={state.comfortableSpacing}
          justifiedText={state.justifiedText}
          persianNumerals={state.persianNumerals}
          distractionFree={state.distractionFree}
          language={state.language}
          collections={state.collections}
          initialProgress={activeArticle ? (state.readingProgress[activeArticle.id] ?? 10) : 0}
          onBack={() => setActiveScreen(prevScreen === 'article' ? 'home' : prevScreen)}
          onToggleBookmark={toggleBookmark}
          onToggleOffline={toggleOffline}
          onUpdateProgress={updateProgress}
          onChangeFontSize={setFontSize}
          onToggleArticleInCollection={toggleArticleInCollection}
          onOpenArticle={openArticle}
        />
      )}

      {activeScreen === 'search' && (
        <SearchView
          recentSearches={state.recentSearches}
          persianNumerals={state.persianNumerals}
          language={state.language}
          onAddRecentSearch={addRecentSearch}
          onRemoveRecentSearch={removeRecentSearch}
          onClearRecentSearches={clearRecentSearches}
          onOpenArticle={openArticle}
        />
      )}

      {activeScreen === 'library' && (
        <LibraryView
          bookmarks={state.bookmarks}
          offlineIds={state.offlineIds}
          readingProgress={state.readingProgress}
          history={state.history}
          collections={state.collections}
          persianNumerals={state.persianNumerals}
          language={state.language}
          onOpenArticle={openArticle}
          onToggleBookmark={toggleBookmark}
          onToggleOffline={toggleOffline}
          onCreateCollection={createCollection}
          onDeleteCollection={deleteCollection}
          onClearHistory={clearHistory}
        />
      )}

      {activeScreen === 'settings' && (
        <SettingsView
          state={state}
          onBack={() => setActiveScreen(prevScreen === 'settings' ? 'home' : prevScreen)}
          onSetTheme={setThemeMode}
          onSetFontSize={setFontSize}
          onSetLanguage={setLanguage}
          onTogglePref={togglePref}
          onToggleNotification={toggleNotification}
          onClearOffline={clearOffline}
        />
      )}
    </PhoneFrame>
  );

  if (isNative) {
    return mobileApp;
  }

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-200 paper-texture"
      style={{ backgroundColor: 'var(--bg-studio)', color: 'var(--text-ink)' }}
    >
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 h-16 px-5 lg:px-10 border-b border-[var(--border-hairline)] backdrop-blur-md bg-[var(--bg-canvas)]/88 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => setStudioTab('app')}
          className="flex items-center gap-2.5 text-[18px] font-extrabold text-[var(--text-forest)] whitespace-nowrap shrink-0"
        >
          <BrandMark size={26} />
          <span>فرادید</span>
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="بخش‌های سامانه طراحی" className="hidden md:flex items-center gap-7">
          {studioNavItems.map((tab) => {
            const active = studioTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStudioTab(tab.id)}
                className={`relative py-1 text-[13.5px] whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'font-bold text-[var(--text-forest)]'
                    : 'font-medium text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                }`}
              >
                {tab.label}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] rounded-full"
                    style={{ backgroundColor: 'var(--brand-green)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary theme toggle */}
        <button
          type="button"
          onClick={() => setThemeMode(isDark ? 'light' : 'dark')}
          className="h-9 px-3.5 rounded-xl border border-[var(--border-hairline)] text-[12.5px] font-medium text-[var(--text-ink)] hover:border-[var(--border-strong)] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          {isDark ? <Sun className="w-4 h-4 text-[#DBC789]" /> : <Moon className="w-4 h-4 text-[#29483D]" />}
          <span>{isDark ? 'تم روشن' : 'تم تاریک'}</span>
        </button>
      </header>

      {/* Mobile Tab Strip (only on narrow screens) */}
      <div className="md:hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 flex gap-1.5 overflow-x-auto no-scrollbar">
        {studioNavItems.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStudioTab(tab.id)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap ${
              studioTab === tab.id
                ? 'bg-[var(--brand-forest)] text-[var(--text-on-brand)]'
                : 'text-[var(--text-muted)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {studioTab === 'app' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Editorial Companion Column */}
            <aside className="lg:col-span-5 space-y-6 order-2 lg:order-1">
              <div>
                <p className="text-[12.5px] font-medium text-[var(--brand-green)] mb-2">
                  دانشنامه دیجیتال فارسی · Android / Jetpack Compose
                </p>
                <h1 className="text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold leading-[1.32] text-[var(--text-forest)]">
                  فراتر از سطح، عمیق‌تر از اطلاعات
                </h1>
                <p className="mt-3 text-[14.5px] leading-[1.9] text-[var(--text-muted)]">
                  نمونه تعاملی کامل اپلیکیشن اندروید <strong className="text-[var(--text-ink)]">فرادید</strong> با زبان طراحی گرم و آکادمیک، راست‌به‌چپ اصیل، تایپوگرافی <span className="ltr-term">Vazirmatn</span> و تصویرسازی‌های ریزوگراف. از دکمه‌های زیر برای جابه‌جایی سریع میان هر شش صفحه استفاده کنید.
                </p>
              </div>

              {/* Screen Jumper */}
              <div
                className="rounded-[24px] p-5 border border-[var(--border-hairline)]"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[13px] font-bold text-[var(--text-forest)]">
                    جابه‌جایی بین صفحه‌ها
                  </span>
                  <span className="text-[11.5px] text-[var(--text-muted)]">
                    {toPersianDigits(6, true)} صفحه تعاملی
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {screenButtons.map((btn) => {
                    const Icon = btn.icon;
                    const active = activeScreen === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => navigateScreen(btn.id)}
                        className={`h-11 px-3 rounded-xl border text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[var(--brand-forest)] text-[var(--text-on-brand)] border-transparent'
                            : 'bg-[var(--bg-canvas)] text-[var(--text-ink)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{btn.label}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-4 pt-3 border-t border-[var(--border-hairline)] text-[12.5px] leading-[1.85] text-[var(--text-muted)]">
                  <strong className="text-[var(--text-ink)]">{SCREEN_META[activeScreen].label}:</strong>{' '}
                  {SCREEN_META[activeScreen].note}
                </p>
              </div>

              {/* Quick Reading Entry Jump */}
              <div
                className="rounded-[24px] p-5 border border-[var(--border-hairline)] space-y-3"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <p className="text-[13px] font-bold text-[var(--text-forest)]">
                  مدخل‌های منتشرشده
                </p>
                {ARTICLES.length === 0 ? (
                  <p className="text-[12.5px] leading-[1.85] text-[var(--text-muted)]">
                    نخستین مدخل‌های فرادید در دست نگارش و بازبینی هستند و به‌زودی منتشر می‌شوند.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {ARTICLES.slice(0, 4).map((art) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => openArticle(art.id)}
                        className="w-full py-2.5 text-start flex items-center justify-between gap-2 text-[12.5px] hover:text-[var(--brand-green)] transition-colors"
                      >
                        <span
                          className={`truncate ${
                            activeScreen === 'article' && activeArticleId === art.id
                              ? 'font-bold text-[var(--brand-green)]'
                              : 'text-[var(--text-ink)]'
                          }`}
                        >
                          {art.title}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)] shrink-0 tabular-nums">
                          {toPersianDigits(art.readTimeMin, state.persianNumerals)} د
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Live Preference Summary */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--text-muted)] px-1">
                <span>تم: {state.themeMode === 'light' ? 'روشن' : state.themeMode === 'dark' ? 'تاریک' : 'سیستم'}</span>
                <span aria-hidden="true">·</span>
                <span>{toPersianDigits(state.bookmarks.length, state.persianNumerals)} نشان‌شده</span>
                <span aria-hidden="true">·</span>
                <span>{toPersianDigits(state.offlineIds.length, state.persianNumerals)} آفلاین</span>
                <span aria-hidden="true">·</span>
                <span>{toPersianDigits(state.collections.length, state.persianNumerals)} مجموعه</span>
              </div>
            </aside>

            {/* Interactive Android Phone Column */}
            <div className="lg:col-span-7 flex justify-center order-1 lg:order-2 lg:sticky lg:top-24">
              {mobileApp}
            </div>
          </div>
        )}

        {studioTab === 'brand' && <BrandIdentityTab />}
        {studioTab === 'tokens' && <ColorTypeTab />}
        {studioTab === 'components' && <ComponentsTab />}
      </main>
    </div>
  );
}

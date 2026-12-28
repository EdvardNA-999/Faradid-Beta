import React from 'react';
import { Bookmark, Compass, Home, Search, Wifi } from 'lucide-react';
import type { AppScreen } from '../../types';
import { toPersianDigits } from '../../utils/persian';

interface PhoneFrameProps {
  activeScreen: AppScreen;
  language: 'fa' | 'en';
  persianNumerals: boolean;
  toastMessage: string | null;
  nativeMode?: boolean;
  onNavigate: (screen: AppScreen) => void;
  children: React.ReactNode;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  activeScreen,
  language,
  persianNumerals,
  toastMessage,
  nativeMode = false,
  onNavigate,
  children,
}) => {
  const showBottomNav = activeScreen !== 'article' && activeScreen !== 'settings';
  const isEn = language === 'en';

  const navItems: { id: AppScreen; label: string; icon: React.FC<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'home', label: isEn ? 'Home' : 'خانه', icon: Home },
    { id: 'encyclopedia', label: isEn ? 'Index' : 'دانشنامه', icon: Compass },
    { id: 'search', label: isEn ? 'Search' : 'جستجو', icon: Search },
    { id: 'library', label: isEn ? 'Library' : 'کتابخانه', icon: Bookmark },
  ];

  const innerContent = (
    <div
      className={
        nativeMode
          ? 'relative w-full h-dvh overflow-hidden flex flex-col paper-texture'
          : 'relative w-full h-full rounded-[36px] overflow-hidden flex flex-col paper-texture'
      }
      style={{
        backgroundColor: 'var(--bg-canvas)',
        paddingTop: nativeMode ? 'env(safe-area-inset-top)' : undefined,
      }}
      dir="rtl"
    >
      {/* Minimal Android status bar (preview only) */}
      {!nativeMode && (
        <div className="shrink-0 h-8 px-6 flex items-center justify-between text-[11px] font-medium text-[var(--text-ink)] select-none">
          <span className="tabular-nums">{toPersianDigits('14:35', persianNumerals)}</span>
          <div
            className="w-[72px] h-[18px] rounded-full bg-black/85 mx-auto"
            aria-hidden="true"
          />
          <div className="flex items-center gap-1.5 opacity-80" dir="ltr">
            <Wifi className="w-3 h-3" />
            <span className="w-4 h-2.5 rounded-[3px] border border-current relative inline-flex items-center p-[1px]">
              <span className="w-[75%] h-full bg-current rounded-[1px]" />
            </span>
          </div>
        </div>
      )}

      {/* Main Scrollable Screen Area */}
      <div className="flex-1 min-h-0 relative overflow-hidden">
        {activeScreen === 'article' ? (
          <div className="h-full">{children}</div>
        ) : (
          <div className="h-full overflow-y-auto phone-scroll">{children}</div>
        )}

        {/* In-app Persian Toast */}
        {toastMessage && (
          <div className="absolute bottom-4 inset-x-4 z-40 flex justify-center pointer-events-none animate-fade-rise">
            <div className="px-4 py-2 rounded-full bg-[#29483D] text-[#FDFBF6] dark:bg-[#EFECE3] dark:text-[#171B18] text-[12px] font-medium shadow-lg">
              {toastMessage}
            </div>
          </div>
        )}
      </div>

      {/* Android Material 3 Inspired Bottom Navigation */}
      {showBottomNav && (
        <nav
          aria-label="ناوبری اصلی اپلیکیشن"
          className="shrink-0 border-t border-[var(--border-hairline)] backdrop-blur-md bg-[var(--bg-surface)]/92"
          style={{ paddingBottom: nativeMode ? 'env(safe-area-inset-bottom)' : undefined }}
        >
            <div className="grid grid-cols-4 h-[64px] px-2 items-center">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="h-[52px] flex flex-col items-center justify-center gap-1 rounded-2xl transition-colors"
                  >
                    <span
                      className="w-12 h-7 rounded-full flex items-center justify-center transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--brand-sage)' : 'transparent',
                        color: active ? 'var(--brand-forest)' : 'var(--text-muted)',
                      }}
                    >
                      <Icon
                        className="w-[19px] h-[19px]"
                        strokeWidth={active ? 2.2 : 1.75}
                      />
                    </span>
                    <span
                      className={`text-[10.5px] leading-none whitespace-nowrap ${
                        active ? 'font-bold text-[var(--text-forest)]' : 'font-medium text-[var(--text-muted)]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            {/* Android Gesture Pill (preview only) */}
            {!nativeMode && (
              <div className="h-3.5 flex items-center justify-center">
                <div className="w-24 h-1 rounded-full bg-[var(--border-strong)] opacity-60" />
              </div>
            )}
          </nav>
        )}

        {/* Gesture pill / bottom safe area on full-screen views */}
        {!showBottomNav && (
          <div
            className="shrink-0 flex items-center justify-center"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              height: nativeMode ? 'env(safe-area-inset-bottom)' : '16px',
            }}
          >
            {!nativeMode && (
              <div className="w-24 h-1 rounded-full bg-[var(--border-strong)] opacity-60" />
            )}
          </div>
        )}
      </div>
  );

  if (nativeMode) {
    return innerContent;
  }

  return (
    <div
      className="relative mx-auto w-full max-w-[392px] h-[804px] max-h-[calc(100vh-116px)] min-h-[620px] rounded-[46px] p-[11px] flex flex-col shrink-0 transition-shadow duration-200"
      style={{
        backgroundColor: 'var(--phone-frame)',
        boxShadow: 'var(--shadow-editorial)',
        border: '1px solid var(--phone-bezel)',
      }}
    >
      {innerContent}
    </div>
  );
};

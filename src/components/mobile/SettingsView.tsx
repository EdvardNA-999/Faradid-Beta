import React, { useState } from 'react';
import { ArrowRight, Check, Moon, Smartphone, Sun, Trash2 } from 'lucide-react';
import { ARTICLES } from '../../data/content';
import type { FaradidState, FontSizeOption, LanguageMode, ThemeMode } from '../../types';
import { formatSize, toPersianDigits } from '../../utils/persian';
import { BrandMark } from '../BrandMark';

interface SettingsViewProps {
  state: FaradidState;
  onBack: () => void;
  onSetTheme: (mode: ThemeMode) => void;
  onSetFontSize: (size: FontSizeOption) => void;
  onSetLanguage: (lang: LanguageMode) => void;
  onTogglePref: (
    key: 'comfortableSpacing' | 'justifiedText' | 'persianNumerals' | 'distractionFree',
  ) => void;
  onToggleNotification: (key: keyof FaradidState['notifications']) => void;
  onClearOffline: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  onBack,
  onSetTheme,
  onSetFontSize,
  onSetLanguage,
  onTogglePref,
  onToggleNotification,
  onClearOffline,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const offlineArticles = ARTICLES.filter((a) => state.offlineIds.includes(a.id));
  const offlineKb = offlineArticles.reduce((sum, a) => sum + a.sizeKb, 0);

  const themeOptions: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: 'روشن', icon: <Sun className="w-4 h-4" /> },
    { id: 'dark', label: 'تاریک', icon: <Moon className="w-4 h-4" /> },
    { id: 'system', label: 'سیستم', icon: <Smartphone className="w-4 h-4" /> },
  ];

  const fontOptions: { id: FontSizeOption; label: string; sample: string }[] = [
    { id: 'sm', label: 'کوچک', sample: 'آ' },
    { id: 'md', label: 'متوسط', sample: 'آ' },
    { id: 'lg', label: 'بزرگ', sample: 'آ' },
    { id: 'xl', label: 'درشت', sample: 'آ' },
  ];

  return (
    <div className="animate-fade-rise pb-10">
      <header className="px-3 pt-4 pb-3 flex items-center gap-2 sticky top-0 z-10 backdrop-blur-md bg-[var(--bg-canvas)]/92 border-b border-[var(--border-hairline)]">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[var(--text-ink)] hover:bg-[var(--bg-recessed)]"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
        <h1 className="text-[17px] font-bold text-[var(--text-forest)]">تنظیمات و ترجیحات</h1>
      </header>

      <div className="px-5 pt-5 space-y-6">
        {/* Theme Section */}
        <section>
          <h2 className="text-[12.5px] font-bold text-[var(--text-forest)] mb-2.5">ظاهر و تم</h2>
          <div className="grid grid-cols-3 gap-2">
            {themeOptions.map((opt) => {
              const active = state.themeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSetTheme(opt.id)}
                  className={`py-3 rounded-2xl border flex flex-col items-center gap-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? 'border-[var(--brand-green)] bg-[var(--bg-surface)] text-[var(--text-forest)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-muted)]'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Font Size */}
        <section>
          <h2 className="text-[12.5px] font-bold text-[var(--text-forest)] mb-2.5">اندازه قلم مطالعه</h2>
          <div
            className="rounded-[22px] p-3.5 border border-[var(--border-hairline)]"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[var(--bg-recessed)]">
              {fontOptions.map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSetFontSize(opt.id)}
                  className={`py-2 rounded-lg text-[11.5px] font-medium flex flex-col items-center gap-0.5 transition-colors ${
                    state.fontSize === opt.id
                      ? 'bg-[var(--brand-forest)] text-[var(--text-on-brand)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <span style={{ fontSize: `${12 + idx * 2}px` }}>{opt.sample}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
            <p
              className="mt-3 pt-3 border-t border-[var(--border-hairline)] text-[var(--text-ink)] leading-[1.85]"
              style={{
                fontSize:
                  state.fontSize === 'sm'
                    ? '13px'
                    : state.fontSize === 'md'
                      ? '14.5px'
                      : state.fontSize === 'lg'
                        ? '15.5px'
                        : '17px',
              }}
            >
              فرادید برای خواندن آرام و عمیق در شب و روز طراحی شده است.
            </p>
          </div>
        </section>

        {/* Reading Preferences */}
        <section>
          <h2 className="text-[12.5px] font-bold text-[var(--text-forest)] mb-2.5">ترجیحات مطالعه</h2>
          <div
            className="rounded-[22px] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <ToggleRow
              title="فاصله خطوط راحت‌تر"
              subtitle="افزایش ارتفاع خط در متن‌های بلند"
              checked={state.comfortableSpacing}
              onToggle={() => onTogglePref('comfortableSpacing')}
            />
            <ToggleRow
              title="هم‌ترازی دوطرفه متن"
              subtitle="تراز کردن سطرهای پاراگراف در مقاله"
              checked={state.justifiedText}
              onToggle={() => onTogglePref('justifiedText')}
            />
            <ToggleRow
              title="نمایش ارقام فارسی"
              subtitle="تبدیل خودکار اعداد در سراسر اپ"
              checked={state.persianNumerals}
              onToggle={() => onTogglePref('persianNumerals')}
            />
            <ToggleRow
              title="حالت مطالعه بی‌حواس‌پرتی"
              subtitle="پنهان‌کردن تاریخ و منابع هنگام خواندن"
              checked={state.distractionFree}
              onToggle={() => onTogglePref('distractionFree')}
            />
          </div>
        </section>

        {/* Language */}
        <section>
          <h2 className="text-[12.5px] font-bold text-[var(--text-forest)] mb-2.5">زبان رابط</h2>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'fa' as LanguageMode, label: 'فارسی (پیش‌فرض)' },
              { id: 'en' as LanguageMode, label: 'English labels' },
            ].map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onSetLanguage(lang.id)}
                className={`py-2.5 px-3 rounded-2xl border text-[12.5px] font-medium flex items-center justify-center gap-1.5 ${
                  state.language === lang.id
                    ? 'border-[var(--brand-green)] bg-[var(--bg-surface)] text-[var(--text-forest)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-muted)]'
                }`}
              >
                {state.language === lang.id && <Check className="w-3.5 h-3.5" />}
                <span>{lang.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Offline Storage */}
        <section>
          <h2 className="text-[12.5px] font-bold text-[var(--text-forest)] mb-2.5">حافظه آفلاین</h2>
          <div
            className="rounded-[22px] p-4 border border-[var(--border-hairline)]"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13.5px] font-semibold text-[var(--text-ink)]">
                  {toPersianDigits(offlineArticles.length, state.persianNumerals)} مقاله ذخیره‌شده
                </p>
                <p className="text-[11.5px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                  {formatSize(offlineKb, state.persianNumerals)} از حافظه دستگاه
                </p>
              </div>
              {!confirmClear ? (
                <button
                  type="button"
                  disabled={offlineArticles.length === 0}
                  onClick={() => setConfirmClear(true)}
                  className="px-3 py-2 rounded-xl text-[12px] font-medium border border-[var(--border-hairline)] text-[var(--accent-coral-ink)] disabled:opacity-40 flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  پاک‌سازی
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearOffline();
                      setConfirmClear(false);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[var(--accent-coral)] text-[#231915] text-[11.5px] font-bold"
                  >
                    تایید
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2.5 py-1.5 rounded-xl text-[11.5px] text-[var(--text-muted)]"
                  >
                    انصراف
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section>
          <h2 className="text-[12.5px] font-bold text-[var(--text-forest)] mb-2.5">اعلان‌ها</h2>
          <div
            className="rounded-[22px] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <ToggleRow
              title="خلاصه هفتگی فرادید"
              subtitle="هر پنج‌شنبه صبح یک نامه کوتاه"
              checked={state.notifications.weeklyDigest}
              onToggle={() => onToggleNotification('weeklyDigest')}
            />
            <ToggleRow
              title="انتشار مقاله‌های تازه"
              subtitle="اطلاع هنگام افزودن مدخل جدید"
              checked={state.notifications.newArticles}
              onToggle={() => onToggleNotification('newArticles')}
            />
            <ToggleRow
              title="یادآور ادامه مطالعه"
              subtitle="مرور آرام مقاله‌های نیمه‌تمام"
              checked={state.notifications.readingReminders}
              onToggle={() => onToggleNotification('readingReminders')}
            />
          </div>
        </section>

        {/* About FARADID */}
        <section>
          <div
            className="rounded-[24px] p-5 border border-[var(--border-hairline)] text-center paper-texture"
            style={{ backgroundColor: 'var(--bg-recessed)' }}
          >
            <div className="flex justify-center mb-3">
              <BrandMark size={42} />
            </div>
            <h3 className="text-[17px] font-bold text-[var(--text-forest)]">فرادید · FARADID</h3>
            <p className="text-[12.5px] text-[var(--text-muted)] mt-1">
              فراتر از سطح، عمیق‌تر از اطلاعات
            </p>
            <p className="text-[11.5px] text-[var(--text-muted)] mt-3 leading-[1.8]">
              دانشنامه دیجیتال مستقل برای یادگیری آرام، علمی و صمیمی مفاهیم امنیت دیجیتال، حریم خصوصی، شبکه و فناوری.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

interface ToggleRowProps {
  title: string;
  subtitle: string;
  checked: boolean;
  onToggle: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ title, subtitle, checked, onToggle }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onToggle}
    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start"
  >
    <div className="min-w-0">
      <p className="text-[13px] font-semibold text-[var(--text-ink)]">{title}</p>
      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{subtitle}</p>
    </div>
    <span
      className="w-11 h-6 rounded-full p-0.5 flex items-center shrink-0 transition-colors"
      style={{
        backgroundColor: checked ? 'var(--brand-green)' : 'var(--border-strong)',
        justifyContent: checked ? 'flex-start' : 'flex-end',
      }}
    >
      <span className="w-5 h-5 rounded-full bg-[#FDFBF6] shadow-xs transition-transform" />
    </span>
  </button>
);

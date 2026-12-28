import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CATEGORIES } from '../../data/content';

interface Swatch {
  name: string;
  role: string;
  lightHex: string;
  darkHex: string;
}

const CORE_SWATCHES: Swatch[] = [
  { name: 'Warm Cream', role: 'پس‌زمینه اصلی (۶۰٪)', lightHex: '#F8F5ED', darkHex: '#171B18' },
  { name: 'Paper Surface', role: 'سطوح کارت و مقاله', lightHex: '#FDFBF6', darkHex: '#1F2420' },
  { name: 'Soft Sage', role: 'بستر انتخاب و هویت ملایم', lightHex: '#B8CDB5', darkHex: '#38493C' },
  { name: 'Fresh Green', role: 'رنگ اصلی تعامل و برند', lightHex: '#6D9477', darkHex: '#7BA485' },
  { name: 'Deep Forest', role: 'تیترهای اصلی و دکمه تأکید', lightHex: '#29483D', darkHex: '#C8DAC6' },
  { name: 'Muted Coral', role: 'تأکید گرم و یادداشت‌ها', lightHex: '#E99B83', darkHex: '#D98F79' },
  { name: 'Soft Peach', role: 'سطوح ثانویه گرم', lightHex: '#F3D2B9', darkHex: '#47362D' },
  { name: 'Pale Yellow', role: 'روشنایی و بخش کاوش', lightHex: '#F1DEA0', darkHex: '#CBB878' },
  { name: 'Warm Ink', role: 'متن اصلی بدنه', lightHex: '#343A35', darkHex: '#EDEAE1' },
  { name: 'Soft Gray', role: 'فراداده و زیرنویس', lightHex: '#656B64', darkHex: '#A4ABA2' },
];

export const ColorTypeTab: React.FC = () => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [modeView, setModeView] = useState<'both' | 'light' | 'dark'>('both');

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-12 animate-fade-rise">
      {/* Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12.5px] font-medium text-[var(--brand-green)] mb-2">
            رنگ، تم و تایپوگرافی
          </p>
          <h1 className="text-[clamp(1.9rem,3vw,2.6rem)] font-bold text-[var(--text-forest)]">
            پالت گرم و نظام نوشتاری فارسی
          </h1>
          <p className="mt-2 text-[14.5px] text-[var(--text-muted)] max-w-2xl leading-[1.85]">
            تم تاریک فرادید یک معکوس‌سازی مکانیکی نیست؛ بلکه با زغال‌سنگ گرم، سبز جنگلی ملایم و متن کرم نرم، همان صمیمیت کاغذی تم روشن را در شب حفظ می‌کند.
          </p>
        </div>

        {/* Mode inspection toggle */}
        <div className="flex gap-1 p-1 rounded-xl bg-[var(--bg-recessed)] border border-[var(--border-hairline)]">
          {(
            [
              { id: 'both', label: 'مقایسه روشن و تاریک' },
              { id: 'light', label: 'فقط روشن' },
              { id: 'dark', label: 'فقط تاریک' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setModeView(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap ${
                modeView === opt.id
                  ? 'bg-[var(--brand-forest)] text-[var(--text-on-brand)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* 60-30-10 Balance Strip */}
      <section>
        <div className="h-4 rounded-full overflow-hidden flex border border-[var(--border-hairline)]">
          <div style={{ width: '60%', backgroundColor: '#F8F5ED' }} title="۶۰٪ پس‌زمینه کرم" />
          <div style={{ width: '30%', backgroundColor: '#B8CDB5' }} title="۳۰٪ سطوح ساختاری" />
          <div style={{ width: '6%', backgroundColor: '#29483D' }} title="تاکید اصلی" />
          <div style={{ width: '4%', backgroundColor: '#E99B83' }} title="تاکید گرم" />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-6 text-[12px] text-[var(--text-muted)]">
          <span>۶۰٪ بوم خنثی کرم / زغال گرم</span>
          <span>۳۰٪ سطوح ساختاری و سیج ملایم</span>
          <span>۱۰٪ رنگ‌های تأکید (سبز جنگلی و مرجانی)</span>
        </div>
      </section>

      {/* Swatches */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {CORE_SWATCHES.map((swatch) => (
          <div
            key={swatch.name}
            className="rounded-[22px] overflow-hidden border border-[var(--border-hairline)]"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div className="grid h-24" style={{ gridTemplateColumns: modeView === 'both' ? '1fr 1fr' : '1fr' }}>
              {(modeView === 'both' || modeView === 'light') && (
                <button
                  type="button"
                  onClick={() => copyHex(swatch.lightHex)}
                  className="relative group flex items-end justify-start p-2.5"
                  style={{ backgroundColor: swatch.lightHex }}
                  title={`کپی ${swatch.lightHex}`}
                >
                  <span className="text-[10px] font-code px-1.5 py-0.5 rounded bg-black/45 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    {copiedHex === swatch.lightHex ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                    {swatch.lightHex}
                  </span>
                </button>
              )}
              {(modeView === 'both' || modeView === 'dark') && (
                <button
                  type="button"
                  onClick={() => copyHex(swatch.darkHex)}
                  className="relative group flex items-end justify-start p-2.5"
                  style={{ backgroundColor: swatch.darkHex }}
                  title={`کپی ${swatch.darkHex}`}
                >
                  <span className="text-[10px] font-code px-1.5 py-0.5 rounded bg-white/80 text-black opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    {copiedHex === swatch.darkHex ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                    {swatch.darkHex}
                  </span>
                </button>
              )}
            </div>
            <div className="p-3.5">
              <p className="text-[13px] font-bold font-latin text-[var(--text-ink)]" dir="ltr">
                {swatch.name}
              </p>
              <p className="text-[11.5px] text-[var(--text-muted)] mt-0.5">{swatch.role}</p>
              <div className="mt-2 pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between text-[10.5px] font-code text-[var(--text-muted)]">
                <span>{swatch.lightHex}</span>
                <span>{swatch.darkHex}</span>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Side-by-Side Theme Preview Cards */}
      <section className="grid md:grid-cols-2 gap-6">
        <div
          className="rounded-[28px] p-7 border border-[#E0D8C8]"
          style={{ backgroundColor: '#F8F5ED', color: '#343A35' }}
        >
          <p className="text-[11.5px] font-medium text-[#6D9477]">تم روشن · Light Mode</p>
          <h3 className="mt-2 text-[20px] font-bold text-[#29483D]">
            آرامش کاغذ کرم در روشنایی روز
          </h3>
          <p className="mt-2 text-[14px] leading-[1.9] text-[#5C625B]">
            کنتراست نرم میان جوهر گرم (<span className="font-code">#343A35</span>) و کاغذ کرم (<span className="font-code">#F8F5ED</span>) خستگی چشم را هنگام خواندن مقاله‌های طولانی به حداقل می‌رساند.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <span className="px-4 py-2 rounded-xl bg-[#29483D] text-[#FDFBF6] text-[12.5px] font-semibold">
              شروع مطالعه
            </span>
            <span className="text-[12px] text-[#656B64]">۷ دقیقه مطالعه · مقدماتی</span>
          </div>
        </div>

        <div
          className="rounded-[28px] p-7 border border-[#343C36]"
          style={{ backgroundColor: '#171B18', color: '#EDEAE1' }}
        >
          <p className="text-[11.5px] font-medium text-[#7BA485]">تم تاریک · Dark Mode</p>
          <h3 className="mt-2 text-[20px] font-bold text-[#C8DAC6]">
            گرمای زغال‌سنگ و سبز مه‌آلود در شب
          </h3>
          <p className="mt-2 text-[14px] leading-[1.9] text-[#A4ABA2]">
            بدون سیاهی مطلق یا سفید زننده؛ سطوح <span className="font-code">#1F2420</span> و متن کرم نرم (<span className="font-code">#EDEAE1</span>) حس یک نشریه چاپی شبانه را تداعی می‌کنند.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <span className="px-4 py-2 rounded-xl bg-[#B8CDB5] text-[#171B18] text-[12.5px] font-semibold">
              شروع مطالعه
            </span>
            <span className="text-[12px] text-[#A4ABA2]">۷ دقیقه مطالعه · مقدماتی</span>
          </div>
        </div>
      </section>

      {/* Category Color Identities */}
      <section>
        <h2 className="text-[20px] font-bold text-[var(--text-forest)] mb-4">
          هویت رنگی هشت شاخه دانشنامه
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="rounded-[20px] p-4 border border-[var(--border-hairline)] flex items-center justify-between"
              style={{ backgroundColor: cat.lightBg }}
            >
              <div>
                <p className="text-[14px] font-bold" style={{ color: cat.lightInk }}>
                  {cat.titleFa}
                </p>
                <p className="text-[11px] font-latin opacity-75 mt-0.5" style={{ color: cat.lightInk }}>
                  {cat.titleEn}
                </p>
              </div>
              <span
                className="w-7 h-7 rounded-full border border-black/10 shrink-0"
                style={{ backgroundColor: cat.lightAccent }}
                title={cat.lightAccent}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Typography Specimen */}
      <section
        className="rounded-[28px] p-8 border border-[var(--border-hairline)] space-y-6"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-[20px] font-bold text-[var(--text-forest)]">
            نظام تایپوگرافی دوزبانه (Vazirmatn + Inter)
          </h2>
          <p className="text-[12.5px] text-[var(--text-muted)]">
            ارقام فارسی: ۰ ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹
          </p>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          <TypeRow
            label="عنوان نمایشی · 28px Bold"
            sample={<span className="text-[26px] md:text-[28px] font-bold text-[var(--text-forest)]">فراتر از سطح، عمیق‌تر از اطلاعات</span>}
          />
          <TypeRow
            label="عنوان مقاله · 22px Bold"
            sample={<span className="text-[22px] font-bold text-[var(--text-ink)]">رمزنگاری سرتاسری در گفتگوهای روزمره</span>}
          />
          <TypeRow
            label="تیتر بخش · 17px Bold"
            sample={<span className="text-[17px] font-bold text-[var(--text-forest)]">تفاوت پروتکل <span className="ltr-term">TLS 1.3</span> با <span className="ltr-term">E2EE</span> چیست؟</span>}
          />
          <TypeRow
            label="متن بدنه · 15px Regular / 1.85"
            sample={
              <span className="text-[15px] leading-[1.85] text-[var(--text-ink)]">
                هرگاه پیامی از طریق <span className="ltr-term">End-to-End Encryption</span> ارسال می‌شود، حتی سرور میزبان نیز تنها رشته‌ای ناخوانا می‌بیند و کنترل کلید در دست فرستنده و گیرنده باقی می‌ماند.
              </span>
            }
          />
          <TypeRow
            label="فراداده · 12px Regular"
            sample={
              <span className="text-[12px] text-[var(--text-muted)]">
                حریم خصوصی · ۱۴ آذر ۱۴۰۵ · ۷ دقیقه مطالعه · مقدماتی
              </span>
            }
          />
        </div>
      </section>
    </div>
  );
};

const TypeRow: React.FC<{ label: string; sample: React.ReactNode }> = ({ label, sample }) => (
  <div className="py-5 grid md:grid-cols-12 gap-3 items-baseline">
    <p className="md:col-span-3 text-[11.5px] font-code text-[var(--text-muted)]" dir="ltr">
      {label}
    </p>
    <div className="md:col-span-9">{sample}</div>
  </div>
);

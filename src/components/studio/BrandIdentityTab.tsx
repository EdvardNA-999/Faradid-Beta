import React from 'react';
import { BrandMark } from '../BrandMark';

export const BrandIdentityTab: React.FC = () => {
  const pillars = [
    {
      num: '۰۱',
      title: 'گرم و دعوت‌کننده',
      desc: 'دانش نباید خشک، هراس‌انگیز یا سرد به نظر برسد. زبان و رنگ فرادید شبیه نشستن کنار میز یک استاد خوش‌صحبت است.',
    },
    {
      num: '۰۲',
      title: 'معتبر و سنجیده',
      desc: 'ادعاها با منابع دانشگاهی، تعریف‌های شفاف و تفکیک دقیق میان واقعیت فنی و برداشت‌های رایج همراه می‌شوند.',
    },
    {
      num: '۰۳',
      title: 'کنجکاوی‌آفرین',
      desc: 'هر مقاله به‌جای پایان‌بندی بسته، دریچه‌ای برای پرسش تازه و کشف پیوندهای عمیق‌تر میان مفاهیم می‌گشاید.',
    },
    {
      num: '۰۴',
      title: 'آرام و فارسی‌محور',
      desc: 'چیدمان راست‌به‌چپ، تایپوگرافی خوانا و فاصله‌گذاری سخاوتمندانه از چشم خواننده در مطالعه‌های طولانی مراقبت می‌کند.',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10 animate-fade-rise">
      {/* Intro Hero */}
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div
          className="lg:col-span-7 rounded-[28px] p-8 md:p-10 border border-[var(--border-hairline)] flex flex-col justify-between paper-texture"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <div>
            <p className="text-[12.5px] font-medium text-[var(--brand-green)] mb-3">
              هویت بصری و نشان فرادید
            </p>
            <h1 className="text-[clamp(2rem,3.5vw,3rem)] font-bold text-[var(--text-forest)] leading-[1.3]">
              فرادید — فراتر از سطح، عمیق‌تر از اطلاعات
            </h1>
            <p className="mt-4 text-[15px] leading-[1.9] text-[var(--text-muted)] max-w-xl">
              نشان فرادید بر پایه استعاره‌ی <strong className="text-[var(--text-ink)]">«افق لایه‌لایه»</strong> طراحی شده است: سه قوس هندسی هم‌مرکز که از یک نقطه کانونی گرم به سوی بیرون گشوده می‌شوند. این فرم بی‌آنکه به کلیشه‌های تکراری کتاب، مغز، لامپ، سپر یا چشم تکیه کند، حس دیدنِ لایه‌های عمیق‌تر و کنجکاوی روشنفکرانه را القا می‌کند.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[var(--border-hairline)] grid sm:grid-cols-3 gap-4 text-[13px]">
            <div>
              <p className="text-[var(--text-muted)]">نام فارسی</p>
              <p className="font-bold text-[var(--text-forest)] mt-0.5 text-[16px]">فرادید</p>
            </div>
            <div>
              <p className="text-[var(--text-muted)]">نام لاتین</p>
              <p className="font-bold font-latin text-[var(--text-forest)] mt-0.5 text-[15px]" dir="ltr">
                FARADID
              </p>
            </div>
            <div>
              <p className="text-[var(--text-muted)]">رویکرد</p>
              <p className="font-semibold text-[var(--text-ink)] mt-0.5">دانشنامه گرم و آکادمیک</p>
            </div>
          </div>
        </div>

        {/* Construction Grid Showcase */}
        <div
          className="lg:col-span-5 rounded-[28px] p-8 border border-[var(--border-hairline)] flex flex-col items-center justify-center relative"
          style={{ backgroundColor: '#F8F5ED' }}
        >
          <div
            className="w-56 h-56 rounded-[32px] border border-dashed border-[#29483D]/30 flex items-center justify-center relative"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(41,72,61,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(41,72,61,0.06) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            <BrandMark size={136} />
          </div>
          <p className="mt-5 text-[12px] text-[#5C645D]">
            شبکه هندسی <span className="font-latin">48×48</span> · حداقل فضای امن برابر با ۱ واحد قوس خارجی
          </p>
        </div>
      </section>

      {/* Lockup Variations */}
      <section className="grid md:grid-cols-3 gap-5">
        <div
          className="rounded-[24px] p-8 border border-[var(--border-hairline)] flex flex-col items-center justify-center gap-4"
          style={{ backgroundColor: '#F8F5ED' }}
        >
          <div className="flex items-center gap-3">
            <BrandMark size={44} />
            <div className="text-right">
              <p className="text-[22px] font-extrabold text-[#29483D] leading-none">فرادید</p>
              <p className="text-[11px] font-latin tracking-[0.18em] text-[#6D9477] mt-1">FARADID</p>
            </div>
          </div>
          <span className="text-[11.5px] text-[#656B64]">نسخه اصلی روی پس‌زمینه کرم گرم</span>
        </div>

        <div
          className="rounded-[24px] p-8 border border-[#2C3E35] flex flex-col items-center justify-center gap-4"
          style={{ backgroundColor: '#29483D' }}
        >
          <div className="flex items-center gap-3">
            <BrandMark size={44} inverted />
            <div className="text-right">
              <p className="text-[22px] font-extrabold text-[#F8F5ED] leading-none">فرادید</p>
              <p className="text-[11px] font-latin tracking-[0.18em] text-[#B8CDB5] mt-1">FARADID</p>
            </div>
          </div>
          <span className="text-[11.5px] text-[#B8CDB5]">نسخه معکوس روی سبز جنگلی</span>
        </div>

        <div
          className="rounded-[24px] p-8 border border-[#343C36] flex flex-col items-center justify-center gap-4"
          style={{ backgroundColor: '#191D1A' }}
        >
          <div className="flex items-center gap-3 text-[#EFECE3]">
            <BrandMark size={44} monochrome />
            <div className="text-right">
              <p className="text-[22px] font-extrabold leading-none">فرادید</p>
              <p className="text-[11px] font-latin tracking-[0.18em] opacity-75 mt-1">FARADID</p>
            </div>
          </div>
          <span className="text-[11.5px] text-[#A4ABA2]">نسخه تک‌رنگ برای حالت تاریک و چاپ</span>
        </div>
      </section>

      {/* Voice & Principles */}
      <section>
        <h2 className="text-[22px] font-bold text-[var(--text-forest)] mb-5">
          ستون‌های شخصیت برند
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map((p) => (
            <div
              key={p.num}
              className="rounded-[24px] p-6 border border-[var(--border-hairline)]"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <span className="text-[20px] font-bold text-[var(--brand-green)] tabular-nums">
                {p.num}
              </span>
              <h3 className="mt-3 text-[16px] font-bold text-[var(--text-ink)]">{p.title}</h3>
              <p className="mt-2 text-[13px] leading-[1.85] text-[var(--text-muted)]">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Do & Don't */}
      <section className="grid md:grid-cols-2 gap-5">
        <div
          className="rounded-[24px] p-6 border border-[var(--border-hairline)]"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <h3 className="text-[15px] font-bold text-[var(--brand-green)] mb-3">کاربردهای پیشنهادی</h3>
          <ul className="space-y-2.5 text-[13.5px] text-[var(--text-ink)] leading-[1.8]">
            <li>استفاده از نشان بر روی سطوح کاغذی گرم، سفید شکسته یا سبز جنگلی عمیق.</li>
            <li>حفظ فاصله آزاد اطراف لوگو در نوار بالایی و صفحه درباره ما.</li>
            <li>ترکیب تایپ‌فیس <span className="ltr-term">Vazirmatn</span> با واژه لاتین <span className="ltr-term">FARADID</span> در حالت‌های رسمی.</li>
          </ul>
        </div>
        <div
          className="rounded-[24px] p-6 border border-[var(--border-hairline)]"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <h3 className="text-[15px] font-bold text-[var(--accent-coral-ink)] mb-3">پرهیزهای بصری</h3>
          <ul className="space-y-2.5 text-[13.5px] text-[var(--text-ink)] leading-[1.8]">
            <li>استفاده از سایه‌های سنگین، افکت نئون یا شیشه‌سازی افراطی روی نشان.</li>
            <li>جایگزینی رنگ‌های گرم طبیعی با پالت‌های تاریک و تند سایبری.</li>
            <li>افزودن نشان‌های تزئینی شلوغ یا آیکون‌های تکراری کنار لوگو.</li>
          </ul>
        </div>
      </section>
    </div>
  );
};

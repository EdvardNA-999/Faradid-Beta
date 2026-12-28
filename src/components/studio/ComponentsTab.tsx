import React, { useState } from 'react';
import { Bookmark, Check, Copy, Search } from 'lucide-react';

const COMPOSE_COLOR_CODE = `// ui/theme/Color.kt — FARADID Material 3 Tokens
val WarmCream = Color(0xFFF8F5ED)
val PaperSurface = Color(0xFFFDFBF6)
val SoftSage = Color(0xFFB8CDB5)
val FreshGreen = Color(0xFF6D9477)
val DeepForest = Color(0xFF29483D)
val MutedCoral = Color(0xFFE99B83)
val SoftPeach = Color(0xFFF3D2B9)
val PaleYellow = Color(0xFFF1DEA0)
val WarmInk = Color(0xFF343A35)

val FaradidLightScheme = lightColorScheme(
    primary = DeepForest,
    onPrimary = PaperSurface,
    primaryContainer = SoftSage,
    onPrimaryContainer = DeepForest,
    secondary = FreshGreen,
    tertiary = MutedCoral,
    background = WarmCream,
    surface = PaperSurface,
    onBackground = WarmInk,
    onSurface = WarmInk,
    surfaceVariant = Color(0xFFF1ECE1),
    outline = Color(0xFFE0D8C8)
)

val FaradidDarkScheme = darkColorScheme(
    primary = SoftSage,
    onPrimary = Color(0xFF171B18),
    primaryContainer = Color(0xFF38493C),
    secondary = Color(0xFF7BA485),
    tertiary = Color(0xFFD98F79),
    background = Color(0xFF171B18),
    surface = Color(0xFF1F2420),
    onBackground = Color(0xFFEDEAE1),
    onSurface = Color(0xFFEDEAE1),
    outline = Color(0xFF343C36)
)`;

const COMPOSE_TYPE_CODE = `// ui/theme/Type.kt — Vazirmatn (FA) + Inter (EN)
val Vazirmatn = FontFamily(
    Font(R.font.vazirmatn_regular, FontWeight.Normal),
    Font(R.font.vazirmatn_medium, FontWeight.Medium),
    Font(R.font.vazirmatn_bold, FontWeight.Bold)
)

val FaradidShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

val FaradidTypography = Typography(
    headlineLarge = TextStyle(
        fontFamily = Vazirmatn,
        fontWeight = FontWeight.Bold,
        fontSize = 26.sp,
        lineHeight = 38.sp
    ),
    titleMedium = TextStyle(
        fontFamily = Vazirmatn,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 26.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = Vazirmatn,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 28.sp
    )
)`;

export const ComponentsTab: React.FC = () => {
  const [filterDemo, setFilterDemo] = useState<'all' | 'beginner' | 'advanced'>('all');
  const [toggleDemo, setToggleDemo] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCode = (id: string, code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10 animate-fade-rise">
      <section>
        <p className="text-[12.5px] font-medium text-[var(--brand-green)] mb-2">
          سیستم کامپوننت و مشخصات اندروید
        </p>
        <h1 className="text-[clamp(1.9rem,3vw,2.6rem)] font-bold text-[var(--text-forest)]">
          سازگار با Material 3 و Jetpack Compose
        </h1>
        <p className="mt-2 text-[14.5px] text-[var(--text-muted)] max-w-2xl leading-[1.85]">
          هر مؤلفه از اصول ارگونومی انگشت شست (حداقل فضای لمس <span className="ltr-term">44dp</span>)، انحنای کنترل‌شده گوشه‌ها و کنتراست دسترس‌پذیر پیروی می‌کند تا خروجی نهایی شبیه قالب خام متریال نباشد.
        </p>
      </section>

      {/* Live Component Specimens */}
      <section className="grid md:grid-cols-2 gap-6">
        {/* Buttons & Controls */}
        <div
          className="rounded-[24px] p-6 border border-[var(--border-hairline)] space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <h2 className="text-[15.5px] font-bold text-[var(--text-forest)]">دکمه‌ها و فیلترهای تعاملی</h2>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              className="px-5 py-2.5 rounded-xl bg-[var(--brand-forest)] text-[var(--text-on-brand)] text-[13px] font-semibold"
            >
              شروع مطالعه
            </button>
            <button
              type="button"
              className="px-5 py-2.5 rounded-xl bg-[var(--brand-sage)] text-[var(--brand-forest)] text-[13px] font-semibold"
            >
              ذخیره آفلاین
            </button>
            <button
              type="button"
              className="px-5 py-2.5 rounded-xl border border-[var(--border-strong)] text-[var(--text-ink)] text-[13px] font-medium"
            >
              جزئیات منبع
            </button>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)]">
            <p className="text-[11.5px] text-[var(--text-muted)] mb-2">کنترل بخش‌بندی‌شده (نمونه زنده)</p>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-recessed)]">
              {(
                [
                  { id: 'all', label: 'همه سطوح' },
                  { id: 'beginner', label: 'مقدماتی' },
                  { id: 'advanced', label: 'پیشرفته' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterDemo(tab.id)}
                  className={`py-2 rounded-lg text-[12px] font-medium transition-colors ${
                    filterDemo === tab.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-forest)] shadow-xs'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between">
            <div>
              <p className="text-[13px] font-semibold text-[var(--text-ink)]">فاصله خطوط راحت مطالعه</p>
              <p className="text-[11.5px] text-[var(--text-muted)]">سوئیچ استاندارد با حداقل ارتفاع لمس ۴۸dp</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={toggleDemo}
              onClick={() => setToggleDemo((v) => !v)}
              className="w-12 h-6.5 rounded-full p-0.5 flex items-center transition-colors"
              style={{
                backgroundColor: toggleDemo ? 'var(--brand-green)' : 'var(--border-strong)',
                justifyContent: toggleDemo ? 'flex-start' : 'flex-end',
              }}
            >
              <span className="w-5.5 h-5.5 rounded-full bg-[#FDFBF6] shadow-xs" />
            </button>
          </div>
        </div>

        {/* Callouts & Search Field */}
        <div
          className="rounded-[24px] p-6 border border-[var(--border-hairline)] space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <h2 className="text-[15.5px] font-bold text-[var(--text-forest)]">بلوک‌های دانشنامه</h2>
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              readOnly
              value="رمزنگاری سرتاسری"
              className="w-full h-11 pr-10 pl-4 rounded-2xl border border-[var(--border-hairline)] text-[13px] bg-[var(--bg-canvas)] text-[var(--text-ink)]"
            />
          </div>

          <div
            className="rounded-[18px] p-4 border border-[var(--border-hairline)]"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-[13px] font-bold text-[var(--text-forest)]">تعریف: فراداده</span>
              <span className="text-[11px] font-latin text-[var(--text-muted)]">Metadata</span>
            </div>
            <p className="text-[12.5px] leading-[1.8] text-[var(--text-muted)]">
              داده‌های پیرامونی پیام مانند زمان ارسال و حجم، مستقل از محتوای رمزنگاری‌شده.
            </p>
          </div>

          <div className="rounded-[18px] p-4 bg-[#F9EAE2]/70 dark:bg-[#322622] border border-[#E99B83]/40 dark:border-[#D98F79]/30">
            <p className="text-[12px] font-bold text-[#7C3522] dark:text-[#F1C2B3] mb-1">یادداشت تحریریه</p>
            <p className="text-[12.5px] leading-[1.8] text-[#4E2D24] dark:text-[#EFECE3]">
              بدون نوار ضخیم کنار کارت؛ تفکیک بصری با سطح رنگی ملایم و خط مویی لطیف انجام می‌شود.
            </p>
          </div>
        </div>
      </section>

      {/* Shape & Radius Scale */}
      <section
        className="rounded-[24px] p-6 border border-[var(--border-hairline)]"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <div className="flex items-baseline justify-between mb-5">
          <h2 className="text-[15.5px] font-bold text-[var(--text-forest)]">مقیاس گوشه‌ها و فاصله‌گذاری</h2>
          <span className="text-[11.5px] font-latin text-[var(--text-muted)]">Base unit: 4dp</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { name: 'Small · 12dp', radius: '12px', use: 'دکمه‌ها و فیلترها' },
            { name: 'Medium · 18dp', radius: '18px', use: 'بلوک‌های تعریف و عکس' },
            { name: 'Large · 24dp', radius: '24px', use: 'کارت مقاله و دسته‌ها' },
            { name: 'Extra Large · 28dp', radius: '28px', use: 'پانل‌ها و برگه‌های پایین' },
          ].map((item) => (
            <div key={item.name} className="text-center">
              <div
                className="h-20 border border-[var(--border-strong)] flex items-center justify-center bg-[var(--bg-recessed)]"
                style={{ borderRadius: item.radius }}
              >
                <Bookmark className="w-5 h-5 text-[var(--brand-green)]" />
              </div>
              <p className="text-[12px] font-code text-[var(--text-ink)] mt-2.5">{item.name}</p>
              <p className="text-[11.5px] text-[var(--text-muted)] mt-0.5">{item.use}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Kotlin / Jetpack Compose Code Specs */}
      <section className="grid lg:grid-cols-2 gap-6">
        <CodeCard
          title="Color.kt — طرح رنگ روشن و تاریک"
          code={COMPOSE_COLOR_CODE}
          copied={copiedId === 'color'}
          onCopy={() => copyCode('color', COMPOSE_COLOR_CODE)}
        />
        <CodeCard
          title="Type.kt & Shapes.kt"
          code={COMPOSE_TYPE_CODE}
          copied={copiedId === 'type'}
          onCopy={() => copyCode('type', COMPOSE_TYPE_CODE)}
        />
      </section>
    </div>
  );
};

const CodeCard: React.FC<{
  title: string;
  code: string;
  copied: boolean;
  onCopy: () => void;
}> = ({ title, code, copied, onCopy }) => (
  <div className="rounded-[24px] overflow-hidden border border-[var(--border-hairline)] bg-[#1B211D] text-[#EFECE3]">
    <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
      <span className="text-[12px] font-code text-[#B8CDB5]" dir="ltr">
        {title}
      </span>
      <button
        type="button"
        onClick={onCopy}
        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] flex items-center gap-1.5 transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-[#B8CDB5]" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{copied ? 'کپی شد' : 'کپی'}</span>
      </button>
    </div>
    <pre className="p-4 text-[11.5px] leading-[1.7] font-code overflow-x-auto no-scrollbar">
      {code}
    </pre>
  </div>
);

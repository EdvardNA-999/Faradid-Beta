import React from 'react';
import type { DiagramId } from '../types';

interface ArticleDiagramProps {
  diagramId: DiagramId;
}

export const ArticleDiagram: React.FC<ArticleDiagramProps> = ({ diagramId }) => {
  switch (diagramId) {
    case 'e2ee-flow':
      return (
        <svg viewBox="0 0 340 128" fill="none" className="w-full h-auto" role="img" aria-label="نمودار رمزنگاری سرتاسری">
          <rect x="6" y="18" width="84" height="90" rx="14" fill="var(--brand-sage)" fillOpacity="0.45" />
          <rect x="128" y="28" width="84" height="70" rx="14" fill="var(--accent-peach)" fillOpacity="0.55" />
          <rect x="250" y="18" width="84" height="90" rx="14" fill="var(--brand-sage)" fillOpacity="0.45" />

          <line x1="92" y1="63" x2="126" y2="63" stroke="var(--brand-forest)" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="214" y1="63" x2="248" y2="63" stroke="var(--brand-forest)" strokeWidth="2" strokeDasharray="4 3" />

          <circle cx="48" cy="46" r="10" fill="var(--brand-forest)" />
          <circle cx="170" cy="52" r="9" fill="var(--accent-coral)" />
          <circle cx="292" cy="46" r="10" fill="var(--brand-forest)" />

          <text x="48" y="76" textAnchor="middle" fill="var(--text-ink)" fontSize="10.5" fontWeight="600" fontFamily="Vazirmatn">فرستنده</text>
          <text x="48" y="92" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontFamily="Vazirmatn">کلید خصوصی</text>

          <text x="170" y="74" textAnchor="middle" fill="var(--text-ink)" fontSize="10" fontWeight="600" fontFamily="Vazirmatn">سرور واسط</text>
          <text x="170" y="88" textAnchor="middle" fill="var(--text-muted)" fontSize="8.2" fontFamily="Vazirmatn">متن ناخوانا</text>

          <text x="292" y="76" textAnchor="middle" fill="var(--text-ink)" fontSize="10.5" fontWeight="600" fontFamily="Vazirmatn">گیرنده</text>
          <text x="292" y="92" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontFamily="Vazirmatn">گشودن با کلید</text>

          <path d="M98 118C145 104 195 104 242 118" stroke="var(--brand-green)" strokeWidth="1.8" strokeLinecap="round" />
          <text x="170" y="123" textAnchor="middle" fill="var(--text-forest)" fontSize="8.5" fontFamily="Vazirmatn">مسیر رمزگذاری‌شده از مبدأ تا مقصد</text>
        </svg>
      );

    case 'packet-journey':
      return (
        <svg viewBox="0 0 340 120" fill="none" className="w-full h-auto" role="img" aria-label="سفر بسته‌های داده در اینترنت">
          <path d="M36 70C95 20 155 105 215 44C248 16 282 40 306 66" stroke="var(--brand-green)" strokeWidth="2.4" strokeDasharray="5 4" />
          <circle cx="36" cy="70" r="14" fill="var(--accent-yellow)" fillOpacity="0.8" />
          <circle cx="114" cy="48" r="10" fill="var(--brand-sage)" />
          <circle cx="192" cy="64" r="10" fill="var(--accent-peach)" />
          <circle cx="256" cy="34" r="10" fill="var(--brand-sage)" />
          <circle cx="306" cy="66" r="14" fill="var(--brand-forest)" />

          <text x="36" y="102" textAnchor="middle" fill="var(--text-ink)" fontSize="9.5" fontWeight="600" fontFamily="Vazirmatn">دستگاه شما</text>
          <text x="114" y="80" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontFamily="Vazirmatn">روتر خانگی</text>
          <text x="192" y="92" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontFamily="Inter">ISP</text>
          <text x="256" y="64" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontFamily="Inter">IXP</text>
          <text x="304" y="102" textAnchor="middle" fill="var(--text-ink)" fontSize="9.5" fontWeight="600" fontFamily="Vazirmatn">سرور مقصد</text>
        </svg>
      );

    case 'asymmetric-keys':
      return (
        <svg viewBox="0 0 340 124" fill="none" className="w-full h-auto" role="img" aria-label="رمزنگاری کلید عمومی و خصوصی">
          <rect x="14" y="18" width="128" height="86" rx="16" fill="var(--accent-yellow)" fillOpacity="0.45" />
          <rect x="198" y="18" width="128" height="86" rx="16" fill="var(--brand-sage)" fillOpacity="0.5" />
          <circle cx="78" cy="48" r="12" stroke="var(--accent-yellow-ink)" strokeWidth="2.5" />
          <circle cx="78" cy="48" r="4" fill="var(--accent-yellow-ink)" />
          <rect x="250" y="36" width="24" height="24" rx="5" fill="var(--brand-forest)" />
          <circle cx="262" cy="48" r="4.5" fill="var(--bg-surface)" />

          <path d="M148 50H190" stroke="var(--brand-forest)" strokeWidth="2" strokeLinecap="round" />
          <path d="M184 44L190 50L184 56" stroke="var(--brand-forest)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="170" y="40" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontFamily="Vazirmatn">قفل پیام</text>

          <text x="78" y="76" textAnchor="middle" fill="var(--text-ink)" fontSize="10.5" fontWeight="600" fontFamily="Vazirmatn">کلید عمومی</text>
          <text x="78" y="92" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontFamily="Vazirmatn">قابل اشتراک‌گذاری</text>

          <text x="262" y="76" textAnchor="middle" fill="var(--text-ink)" fontSize="10.5" fontWeight="600" fontFamily="Vazirmatn">کلید خصوصی</text>
          <text x="262" y="92" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontFamily="Vazirmatn">نزد صاحب پیام</text>
        </svg>
      );

    case 'zero-trust-layers':
      return (
        <svg viewBox="0 0 340 124" fill="none" className="w-full h-auto" role="img" aria-label="لایه‌های اعتماد صفر">
          <rect x="18" y="10" width="304" height="104" rx="20" fill="var(--brand-sage)" fillOpacity="0.28" stroke="var(--border-strong)" strokeDasharray="4 4" />
          <rect x="52" y="24" width="236" height="76" rx="16" fill="var(--accent-peach)" fillOpacity="0.4" />
          <rect x="92" y="38" width="156" height="48" rx="12" fill="var(--brand-forest)" />
          <text x="170" y="22" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontFamily="Vazirmatn">احراز هویت پیوسته و دستگاه</text>
          <text x="170" y="35" textAnchor="middle" fill="var(--text-ink)" fontSize="8.5" fontFamily="Vazirmatn">حداقل دسترسی مجاز</text>
          <text x="170" y="66" textAnchor="middle" fill="var(--text-on-brand)" fontSize="10.5" fontWeight="600" fontFamily="Vazirmatn">داده‌ی حساس</text>
        </svg>
      );

    case 'vpn-tunnel':
      return (
        <svg viewBox="0 0 340 112" fill="none" className="w-full h-auto" role="img" aria-label="ساختار تونل VPN">
          <rect x="74" y="24" width="192" height="54" rx="27" fill="var(--brand-sage)" fillOpacity="0.5" stroke="var(--brand-green)" strokeWidth="2" />
          <rect x="94" y="36" width="152" height="30" rx="15" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
          <circle cx="38" cy="51" r="16" fill="var(--accent-yellow)" />
          <circle cx="302" cy="51" r="16" fill="var(--accent-coral)" />
          <text x="38" y="84" textAnchor="middle" fill="var(--text-ink)" fontSize="9.5" fontWeight="600" fontFamily="Vazirmatn">کاربر</text>
          <text x="170" y="55" textAnchor="middle" fill="var(--text-forest)" fontSize="10" fontWeight="600" fontFamily="Vazirmatn">تونل رمزگذاری‌شده</text>
          <text x="170" y="96" textAnchor="middle" fill="var(--text-muted)" fontSize="8.5" fontFamily="Vazirmatn">پوشش ترافیک در برابر شنود میان‌راهی</text>
          <text x="302" y="84" textAnchor="middle" fill="var(--text-ink)" fontSize="9.5" fontWeight="600" fontFamily="Vazirmatn">وب‌سایت</text>
        </svg>
      );

    case 'llm-tokens':
      return (
        <svg viewBox="0 0 340 114" fill="none" className="w-full h-auto" role="img" aria-label="فرآیند تبدیل متن به توکن در مدل‌های زبانی">
          <rect x="16" y="34" width="60" height="38" rx="10" fill="var(--accent-peach)" />
          <rect x="88" y="34" width="52" height="38" rx="10" fill="var(--accent-yellow)" />
          <rect x="152" y="34" width="44" height="38" rx="10" fill="var(--brand-sage)" />
          <rect x="208" y="34" width="54" height="38" rx="10" fill="var(--accent-coral)" fillOpacity="0.6" />
          <rect x="274" y="34" width="50" height="38" rx="10" fill="var(--brand-forest)" />
          <text x="46" y="57" textAnchor="middle" fill="var(--text-ink)" fontSize="10" fontFamily="Vazirmatn">متن</text>
          <text x="114" y="57" textAnchor="middle" fill="var(--text-ink)" fontSize="10" fontFamily="Vazirmatn">توکن</text>
          <text x="174" y="57" textAnchor="middle" fill="var(--text-ink)" fontSize="10" fontFamily="Vazirmatn">بردار</text>
          <text x="235" y="57" textAnchor="middle" fill="var(--text-ink)" fontSize="10" fontFamily="Vazirmatn">توجه</text>
          <text x="299" y="57" textAnchor="middle" fill="var(--text-on-brand)" fontSize="10" fontFamily="Vazirmatn">پاسخ</text>
          <text x="170" y="96" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontFamily="Vazirmatn">تکه‌تکه‌سازی معنایی پیش از پیش‌بینی واژه‌ی بعدی</text>
        </svg>
      );
  }
};

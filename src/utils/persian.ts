const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number, enabled = true): string {
  const str = String(input);
  if (!enabled) return str;
  return str.replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function formatReadTime(minutes: number, persianNumerals = true, lang: 'fa' | 'en' = 'fa'): string {
  if (lang === 'en') return `${minutes} min read`;
  return `${toPersianDigits(minutes, persianNumerals)} دقیقه مطالعه`;
}

export function formatSize(kb: number, persianNumerals = true): string {
  if (kb >= 1024) {
    const mb = (kb / 1024).toFixed(1);
    return `${toPersianDigits(mb, persianNumerals)} مگابایت`;
  }
  return `${toPersianDigits(kb, persianNumerals)} کیلوبایت`;
}

export function getGreeting(): { title: string; subtitle: string } {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      title: 'صبح بخیر، کنجکاوِ عزیز',
      subtitle: 'فهرست امروز برای نگاهی آرام‌تر و عمیق‌تر به دنیای دیجیتال آماده است.',
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      title: 'ظهر بخیر، هم‌سفر دانش',
      subtitle: 'یک مقاله دقیق و کوتاه می‌تواند تصویر امروز شما از فناوری را روشن‌تر کند.',
    };
  }
  return {
    title: 'شب بخیر، خواننده‌ی گرامی',
    subtitle: 'در این لحظه‌های آرام، فراتر از سطح و عمیق‌تر از تیترهای روز بخوانید.',
  };
}

export const DIFFICULTY_LABELS: Record<'beginner' | 'intermediate' | 'advanced', { fa: string; en: string }> = {
  beginner: { fa: 'مقدماتی', en: 'Beginner' },
  intermediate: { fa: 'میانی', en: 'Intermediate' },
  advanced: { fa: 'پیشرفته', en: 'Advanced' },
};

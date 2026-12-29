---
id: asymmetric-math
title: "معمای کلید عمومی: چگونه دو غریبه بی‌دردسر راز مشترک می‌سازند؟"
subtitle: از قفل‌های باز و ساعت‌های هم‌نهشتی تا پایه ریاضی TLS 1.3 که هر روز بی‌صدا وب را سرپا نگه می‌دارد.
categoryId: cryptography
author: سارا بهرامی
authorRole: مدرس ریاضیات کاربردی
difficulty: intermediate
readTimeMin: 9
publishedDate: ۶ آذر ۱۴۰۵
updatedDate: ۲۰ آذر ۱۴۰۵
image: images/article-cryptography.jpg
imageAlt: تصویرسازی ریزوگراف هندسی درباره کلید عمومی و ریاضیات رمزنگاری
imageScale: true
isEditorPick: true
isRecent: true
tags:
  - رمزنگاری
  - RSA
  - TLS 1.3
  - کلید عمومی
relatedIds:
  - e2ee-calm-guide
  - packet-atlas
references:
  - title: New Directions in Cryptography
    author: Whitfield Diffie & Martin Hellman
    year: "1976"
    source: IEEE Transactions on Information Theory
  - title: Serious Cryptography (2nd Ed.)
    author: Jean-Philippe Aumasson
    year: "2024"
    source: No Starch Press
---

اگر دو نفر تاکنون یکدیگر را ندیده‌اند، چگونه می‌توانند در یک اتاق شلوغ جعبه‌ای را طوری قفل کنند که فقط یکی از آن‌ها بتواند بازش کند؟ رمزنگاری نامتقارن یکی از شاعرانه‌ترین پاسخ‌های ریاضیات قرن بیستم به این پرسش است.

## یک جفت کلید به جای یک رمز {#sec-two-keys}

:::definition term="تابع یک‌طرفه" termEn="One-Way Function"
عملیاتی ریاضی که انجام آن در یک جهت بسیار ساده است، اما بازگشت از خروجی به ورودی بدون داشتن یک تکه اطلاعات مخفی (تله‌در) سال‌ها زمان می‌برد.
:::

:::diagram id="asymmetric-keys"
شکل ۱ — نقش متفاوت کلید عمومی و کلید خصوصی در تبادل پیام امن.
:::

در پروتکل‌های مدرن مانند TLS 1.3، رمزنگاری نامتقارن تنها برای توافق بر سر یک کلید موقت سریع به کار می‌رود. پس از دست‌تکان‌دادن اولیه، ادامه گفتگو با الگوریتم متقارن بسیار سریع‌تری مانند AES-256 انجام می‌شود.

:::note label="نگاه تاریخی"
ایده کلید عمومی در دهه ۱۹۷۰ میلادی توسط دیفی، هلمن و مرکل به جهان عمومی معرفی شد و مسیر تجارت الکترونیک و آزادی ارتباطات را برای همیشه تغییر داد.
:::

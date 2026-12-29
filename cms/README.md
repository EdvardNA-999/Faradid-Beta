# راهنمای راه‌اندازی و نگهداری پنل تحریریهٔ فرادید (Sveltia CMS)

این سند راهنمای گام‌به‌گام مالک مخزن و نویسندگان برای استفاده امن از **Sveltia CMS** (نسخهٔ پین‌شده و خودمیزبان `5.26.2`) در کنار مخزن خصوصی `EdvardNA-999/Faradid-Beta` است.

---

## ۱. خلاصهٔ معماری

- **همه چیز در یک مخزن:** هیچ مخزن جداگانه، پایگاه‌داده، سرویس پولی یا پنل ادمین اختصاصی اضافه نشده است.
- **یک Cloudflare Worker واحد:** هم فایل‌های ثابت پنل ادمین (`cms/admin/`) از طریق Workers Static Assets و هم مسیرهای ورود GitHub (`/auth` و `/callback`) روی **یک دامنه و یک دیپلوی** اجرا می‌شوند (`run_worker_first: true`).
- **جداسازی کامل از اپلیکیشن و APK:** پنل مدیریت در `cms/admin/` قرار دارد (خارج از `public/` و `src/`). در هر بیلد، CI بررسی می‌کند که هیچ فایلی از CMS داخل `dist/` و APK اندروید نباشد.
- **خودمیزبان‌بودن (مناسب برای شرایط ایران):** نسخهٔ پین‌شدهٔ `@sveltia/cms@5.26.2` همراه با بستهٔ زبان فارسی (`fa.json`)، آیکون‌ها و فونت **Vazirmatn** درون `cms/admin/` قرار گرفته‌اند تا هیچ درخواستی به CDNهای خارجی (`unpkg.com`، `cdn.jsdelivr.net`، `fonts.googleapis.com`) ارسال نشود.
- **دسته‌بندی‌ها و موضوعات (`categories.json` و `topics.json`):** عمداً فقط از طریق کد مدیریت می‌شوند؛ چون شناسهٔ دسته‌بندی‌ها به رنگ‌ها، آیکون‌ها و نمودارهای داخلی اپ متصل است و تغییر بی‌احتیاط آن‌ها می‌تواند رابط کاربری یا اعتبارسنجی را بشکند.

---

## ۲. راهنمای نویسندگان (کار روزمره)

1. نشانی پنل تحریریه را باز کنید و روی **ورود با GitHub** کلیک کنید.
2. از منوی **مقاله‌ها (Articles)** می‌توانید مقالهٔ جدید بسازید یا مقاله‌ای را ویرایش کنید.
3. هنگام ذخیره، مقاله مستقیم در `main` منتشر نمی‌شود؛ به‌صورت یک **شاخه و Pull Request پیش‌نویس** ثبت می‌شود (به دلیل فعال‌بودن `publish_mode: editorial_workflow`).
4. برای درج بلوک‌های ویژهٔ فرادید، در ویرایشگر متن از دکمهٔ **درج (+)** استفاده کنید:
   - **تعریف اصطلاح (`:::definition`)**
   - **یادداشت تحریریه (`:::note`)**
   - **نقل‌قول (`:::quote`)**
   - **نمودار درون‌برنامه‌ای (`:::diagram`)** — با انتخاب از فهرست ۶ نمودار موجود.
   - حالت **ویرایش خام Markdown** نیز همیشه در دسترس است.
5. **راهنمای تصویر کاور:**
   - قالب پیشنهادی: **WebP** (پشتیبانی‌شده: `.webp`، `.jpg`، `.jpeg`، `.png`).
   - حجم پیشنهادی: **کمتر از ۳۰۰ کیلوبایت** برای کوچک ماندن حجم APK (سقف سخت‌گیرانه در اعتبارسنجی: **۱٫۵ مگابایت**).
   - فایل‌های **SVG مجاز نیستند** (برای جلوگیری از اسکریپت‌های ناامن داخل SVG).
   - تصاویر در `public/images/` ذخیره می‌شوند و در فرانت‌متر به‌صورت `images/<filename>` ثبت می‌شوند.
   - نوشتن **متن جایگزین (`imageAlt`)** برای همهٔ مقاله‌ها الزامی است.

---

## ۳. راه‌اندازی مالک (گام‌به‌گام)

### گام ۱: ساخت GitHub App (پیشنهادی — حداقل دسترسی)

به جای OAuth App کلاسیک (که دسترسی گستردهٔ `repo` به تمام مخازن خصوصی شما می‌دهد)، یک **GitHub App** اختصاصی بسازید:

1. به **GitHub → Settings → Developer settings → GitHub Apps → New GitHub App** بروید.
2. نام: مثلاً `FARADID CMS`.
3. **Homepage URL**: نشانی Worker خود (مثلاً `https://cms.example.org` یا `https://faradid-cms.<your-subdomain>.workers.dev`).
4. **Callback URL**: دقیقاً همان نشانی به‌همراه `/callback`:
   `https://faradid-cms.<your-subdomain>.workers.dev/callback`
5. گزینهٔ **Expire user authorization tokens** را فعال نگه دارید.
6. بخش **Repository permissions**:
   - **Contents:** `Read and write`
   - **Pull requests:** `Read and write`
   - **Metadata:** `Read-only` (پیش‌فرض)
   - سایر دسترسی‌ها: `No access`
7. بخش **Where can this GitHub App be installed?**: گزینهٔ **Only on this account** را انتخاب کنید.
8. پس از ساخت:
   - **Client ID** را یادداشت کنید.
   - با زدن **Generate a new client secret**، مقدار **Client Secret** را کپی کنید (فقط یک‌بار نمایش داده می‌شود و هرگز نباید در مخزن ذخیره شود).
   - از بخش **Install App**، اپلیکیشن را **فقط روی مخزن `EdvardNA-999/Faradid-Beta`** نصب کنید.

> نکته دربارهٔ OAuth App کلاسیک: اگر به‌جای GitHub App از OAuth App استفاده کنید، برای مخزن خصوصی به `scope=repo` نیاز دارد که دسترسی بسیار گسترده‌تری به حساب می‌دهد؛ لذا GitHub App امن‌تر است.

---

### گام ۲: تنظیم نشانی دامنه در فایل‌های مخزن

پیش از دیپلوی، مقدار `YOUR-SUBDOMAIN` (یا دامنهٔ اختصاصی خودتان) را در این دو فایل جایگزین کنید:

1. **`wrangler.jsonc`**:
   - مقدار `"ALLOWED_DOMAINS"` را دقیقاً برابر نام میزبان Worker بگذارید (بدون `https://` و بدون `*`). مثال:
     `"ALLOWED_DOMAINS": "cms.faradid.example"`
   - اگر دامنهٔ اختصاصی دارید، بخش `routes` را از حالت کامنت خارج و تنظیم کنید.
2. **`cms/admin/config.yml`**:
   - مقدار `base_url` را دقیقاً برابر نشانی Worker بگذارید. مثال:
     `base_url: https://cms.faradid.example`

---

### گام ۳: دیپلوی Worker و ثبت Secrets در Cloudflare

در ریشهٔ مخزن (جایی که `wrangler.jsonc` قرار دارد)، این دستورها را اجرا کنید:

```bash
npx wrangler login
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
# فقط اگر از GitHub App استفاده می‌کنید تا scope=repo ارسال نشود:
npx wrangler secret put GITHUB_OAUTH_SCOPE
# مقدار را برابر none وارد کنید
npx wrangler deploy
```

> بررسی امنیتی: فایل `wrangler.jsonc` فقط پوشهٔ `./cms/admin` را به عنوان `assets.directory` منتشر می‌کند. هرگز آن را به `.` تغییر ندهید.

---

### گام ۴: تنظیم Branch Protection در GitHub

در مخزن `EdvardNA-999/Faradid-Beta`:
**Settings → Branches → Add branch protection rule** برای شاخهٔ `main`:

- فعال کردن **Require a pull request before merging**
- فعال کردن **Require approvals** (حداقل ۱ تأیید)
- فعال کردن **Require review from Code Owners** (فایل `.github/CODEOWNERS` پوشه‌های `cms/`، `.github/`، `scripts/`، `wrangler.jsonc`، `content/categories.json` و `content/topics.json` را محافظت می‌کند)
- فعال کردن **Require status checks to pass before merging** و انتخاب جاب **`validate`** از گردش‌کار `Validate Content & Build`
- غیرفعال کردن **Force pushes** و **Allow deletions**

---

## ۴. فهرست کنترل امنیتی (۸ محور)

1. **هویت:** ورود تنها با حساب شخصی GitHub (با Passkey یا 2FA فعال). از حساب مشترک و Personal Access Token (PAT) استفاده نکنید. هیچ توکن یا رمزی در مخزن قرار نگیرد.
2. **حداقل دسترسی:** GitHub App فقط روی مخزن `EdvardNA-999/Faradid-Beta` با دسترسی `Contents` و `Pull requests` نصب می‌شود. نویسندگان فقط می‌توانند شاخه و پیش‌نویس (PR) بسازند و حق Merge در `main` ندارند.
3. **حفاظت شاخه و CODEOWNERS:** شاخهٔ `main` تنها با PR تأییدشده توسط مالک و قبولی بررسی خودکار `validate` به‌روز می‌شود.
4. **امنیت Auth Worker:**
   - `ALLOWED_DOMAINS` به دامنهٔ دقیق Worker محدود است (در صورت نبودن، Worker به شکل fail-closed خطا می‌دهد).
   - `GITHUB_CLIENT_SECRET` فقط به‌عنوان Cloudflare Worker Secret نگهداری می‌شود.
   - کوکی CSRF از نوع `__Host-` با `HttpOnly; Secure; SameSite=Lax` و مقایسهٔ constant-time است.
   - ارسال توکن از popup به پنجرهٔ اصلی با `postMessage` فقط به **exact origin** انجام می‌شود (هرگز `'*'`).
   - **چرخاندن یا ابطال (Rotation / Revocation):** در GitHub App یک Client Secret جدید بسازید، با `npx wrangler secret put GITHUB_CLIENT_SECRET` جایگزین کنید، سپس Secret قبلی را از GitHub پاک کنید. برای ابطال فوری یک نویسنده، دسترسی او را از Collaborators مخزن حذف کنید.
5. **زنجیرهٔ تأمین (Supply Chain):**
   - `@sveltia/cms@5.26.2` پین و خودمیزبان است (مشخصات و هش SHA-256 نسخهٔ اصلی و نسخهٔ بومی‌سازی‌شده در `cms/admin/vendor/PROVENANCE.json` ثبت شده‌اند).
   - هدرهای سخت‌گیرانهٔ امنیتی (CSP بدون اسکریپت/فونت/آنالیتیکس شخص ثالث، `nosniff`، `X-Frame-Options: DENY`، `no-referrer`، `Permissions-Policy`، `HSTS` و `X-Robots-Tag: noindex`).
   - توضیح صادقانه دربارهٔ CSP:
     - `'wasm-unsafe-eval'` فقط برای تبدیل اختیاری WebP درون مرورگر (`webp_enc.wasm`) نگه داشته شده است.
     - `style-src 'unsafe-inline'` روی صفحهٔ ادمین برای استایل‌های داخلی Svelte/Sveltia لازم است؛ روی `/callback` فقط یک `nonce` یک‌بارمصرف اعمال می‌شود.
6. **ایمنی محتوا:** اسکریپت `scripts/build-content.mjs` تگ‌های خام HTML و `<script>`، ویژگی‌های `on*=`، پیوندهای خطرناک (`javascript:`، `data:`، `vbscript:`، `file:`)، لینک‌های ناامن `http://`، فایل‌های `.svg` و تصاویر بزرگ‌تر از ۱٫۵ مگابایت را در زمان بیلد و PR رد می‌کند.
7. **ممیزی و بازیابی:**
   - تمام تغییرات محتوا از طریق Pull Request و Commit قابل ردیابی هستند.
   - **بازگردانی (Rollback):** در GitHub روی PR ادغام‌شده دکمهٔ **Revert** را بزنید تا تغییر در یک PR جدید برگردانده شود؛ یا از دستور `git revert <commit>` استفاده کنید.
   - **کدهای بازیابی آفلاین GitHub:** از **Settings → Password and authentication → Recovery codes** کدهای ۲FA را در جای آفلاین و امن نگهداری کنید.
8. **ارزیابی Cloudflare Access (اختیاری):**
   - **هزینه:** تا ۵۰ کاربر رایگان در طرح Zero Trust Free (اما نیازمند فعال‌سازی سرویس Zero Trust و تنظیم کارت بانکی در برخی حساب‌ها است).
   - **پیچیدگی:** یک لایهٔ ورود اضافه (ایمیل/OTP یا IdP) پیش از باز شدن پنل ایجاد می‌کند. همچنین باید مراقب بود که مسیرهای `/auth` و `/callback` هنگام بازگشت از GitHub با ریدایرکت Access تداخل نکنند.
   - **توصیه:** با توجه به اینکه مخزن خصوصی است، ورود GitHub + 2FA/Passkey اجباری است و `ALLOWED_DOMAINS` + `CODEOWNERS` + Branch Protection فعال هستند، در گام اول نیازی به Cloudflare Access نیست. اگر در آینده تعداد نویسندگان زیاد شد یا پنل روی دامنهٔ عمومی پرتردد قرار گرفت، می‌توانید Cloudflare Access را به‌صورت اختیاری روی مسیر `/` اضافه کنید.

---

## ۵. محدودیت‌های شناخته‌شدهٔ Sveltia CMS (مستندشده و شفاف)

- **اعتبارسنجی سمت سرور در لحظهٔ ذخیره:** Sveltia فیلدهای ساده و regex شناسه را در مرورگر چک می‌کند، اما بررسی‌های عمیق (مثل وجود فایل تصویر، نبودن `relatedIds` نامعتبر یا تکراری، نبودن تگ خام HTML و اندازهٔ تصویر) در **GitHub Actions (`validate-content.yml`)** روی هر PR انجام می‌شود.
- **بازنویسی فایل Markdown:** هنگام ذخیرهٔ مجدد یک مقالهٔ قدیمی، Sveltia ممکن است ترتیب کلیدهای frontmatter یا سبک کوتیشن YAML را کمی تغییر دهد. `output.omit_empty_optional_fields: true` برای حداقل‌کردن این تغییرات تنظیم شده است.
- **تنظیم زبان فارسی:** فایل `fa.json` به‌صورت بومی داخل `cms/admin/vendor/locales/` قرار دارد و `init-flag.js` در اولین بازدید زبان پیش‌فرض را فارسی (`fa`) قرار می‌دهد. کاربر می‌تواند از تنظیمات Sveltia زبان را عوض کند.
- **آزمایش نیازمند حساب واقعی:** راه‌اندازی GitHub App، دیپلوی روی Cloudflare، اولین ورود واقعی مرورگر به `/auth` و فعال‌سازی Branch Protection باید توسط مالک مخزن انجام شوند.

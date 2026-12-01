# HelloWorld — صفحه انگولار روی GitHub Pages

یک پروژه تک صفحهای Angular (Standalone Component) که با GitHub Actions بیلد میشود و روی GitHub Pages + دامین شخصی منتشر میشود.

## ساختار مهم

| فایل | نقش |
| --- | --- |
| `src/index.html` | قالب HTML اصلی |
| `src/main.ts` | بوت استرپ برنامه |
| `src/app/app.component.ts` | خود صفحه (قالب + استایل + منطق ساده با Signal) |
| `src/styles.css` | استایل سراسری |
| `public/CNAME` | دامین شما: `www.skynetiran.ir` |
| `public/favicon.svg` | آیکون صفحه |
| `.github/workflows/deploy.yml` | بیلد و انتشار خودکار |

> `baseHref: "./"` در `angular.json` تنظیم شده تا هم آدرس `https://ali-jalili-es.github.io/HelloWorld/` و هم دامین شخصی bạn (ریشه `/`) کار کند.

## 1) اجرای محلی

در ترمینال VS Code:

```bash
npm install
npm start
```

سپس http://localhost:4200 را باز کنید.

برای تست بیلد نهایی:

```bash
npm run build
```

خروجی در `dist/hello-world/browser` قرار میگیرد.

## 2) آمادهسازی GitHub

1. دامین `www.skynetiran.ir` در فایل `public/CNAME` تنظیم شده است (اگر دامینتان عوض شد، همانجا ویرایش کنید).
2. در GitHub: **Settings → Pages → Build and deployment → Source** را روی **GitHub Actions** بگذارید.
3. کد را آپلود کنید:

```bash
git add .
git commit -m "Add Angular app and deploy workflow"
git push
```

(اگر شاخه فعلی `master` است هم مشکلی نیست؛ workflow هر دو `main` و `master` را پوشش میدهد.)

پس از push، تب **Actions** در GitHub را ببینید. بعد از سبز شدن، صفحه روی:

`https://ali-jalili-es.github.io/HelloWorld/`

در دسترس است.

## 3) اتصال دامین شخصی

چون دامین شما `www.skynetiran.ir` است، نزد ثبتکننده دامین ( registrar ) یک رکورد بسازید:

- نام/Host: `www`
- نوع: `CNAME`
- مقدار/Value: `ali-jalili-es.github.io`

(اگر بخواهید `skynetiran.ir` بدون `www` هم باز شود، چهار رکورد `A` با مقادیر `185.199.108.153`، `185.199.109.153`، `185.199.110.153`، `185.199.111.153` اضافه کنید و در GitHub گزینه ریدایرکت ریشه به `www` را فعال کنید. فعلاً برای همان دامین `www` کافی است.)

سپس در GitHub: **Settings → Pages → Custom domain** مقدار `www.skynetiran.ir` را وارد و Save کنید و گزینه **Enforce HTTPS** را فعال نمایید.

> دامین وارد شده در تنظیمات Pages و محتوای فایل `public/CNAME` باید دقیقاً یکی باشند (`www.skynetiran.ir`). propagations DNS معمولاً چند دقیقه تا ۴۸ ساعت طول میکشد.

## نکات

- هر بار که کدی push کنید، GitHub Actions بهطور خودکار صفحه را دوباره بیلد و منتشر میکند.
- اگر بعداً Router اضافه کردید، حتماً فایل `404.html` معادل `index.html` هم قرار دهید تا مسیرها مستقیم باز شوند.
- برای تغییر نام پروژه، `outputPath` در `angular.json` و مسیر `path` در workflow را هم هماهنگ کنید.

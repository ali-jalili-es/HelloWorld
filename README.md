# HelloWorld — پنل انگولار روی GitHub Pages

یک پروژه تک صفحهای Angular (Standalone Component) که با GitHub Actions بیلد میشود و روی GitHub Pages + دامین شخصی منتشر میشود. صفحه اکنون یک پنل کنترل دستگاهها است.

## ساختار مهم

| فایل | نقش |
| --- | --- |
| `src/index.html` | قالب HTML اصلی |
| `src/main.ts` | بوت استرپ برنامه + `provideHttpClient` |
| `src/app/app.component.ts` | صفحه پنل (قالب + استایل + منطق با Signal) |
| `src/app/api.service.ts` | سرویس فراخوانی API دستگاهها (status / control) |
| `src/styles.css` | استایل سراسری |
| `public/CNAME` | دامین شما: `www.skynetiran.ir` |
| `public/favicon.svg` | آیکون صفحه |
| `.github/workflows/deploy.yml` | بیلد و انتشار خودکار |
| `firmware/relay-controller/relay-controller.ino` | برنامه Arduino/ESP8266 (رلهها + لمسها) |

> `baseHref: "./"` در `angular.json` تنظیم شده تا هم آدرس `https://ali-jalili-es.github.io/HelloWorld/` و هم دامین شخصی شما (ریشه `/`) کار کند.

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

## 2) انتشار روی GitHub

1. دامین `www.skynetiran.ir` در فایل `public/CNAME` تنظیم شده است (اگر دامینتان عوض شد، همانجا ویرایش کنید).
2. در GitHub: **Settings → Pages → Build and deployment → Source** را روی **GitHub Actions** بگذارید.
3. کد را آپلود کنید:

```bash
git add .
git commit -m "Add device control panel"
git push
```

(اگر شاخه فعلی `master` است هم مشکلی نیست؛ workflow هر دو `main` و `master` را پوشش میدهد.)

پس از سبز شدن تب **Actions**، صفحه روی `https://www.skynetiran.ir` در دسترس است.

## 3) اتصال دامین شخصی

نزد ثبتکننده دامین `skynetiran.ir` یک رکورد بسازید:

- نام/Host: `www`
- نوع: `CNAME`
- مقدار/Value: `ali-jalili-es.github.io`

اگر بخواهید `skynetiran.ir` بدون `www` هم باز شود، چهار رکورد `A` با مقادیر `185.199.108.153`، `185.199.109.153`، `185.199.110.153`، `185.199.111.153` اضافه کنید و در GitHub گزینه ریدایرکت ریشه به `www` را فعال نمایید.

سپس در GitHub: **Settings → Pages → Custom domain** مقدار `www.skynetiran.ir` را وارد، Save و **Enforce HTTPS** را فعال کنید. دامین تنظیمات Pages و محتوای فایل `public/CNAME` باید دقیقاً یکی باشند.

## 4) پنل کنترل و API دستگاهها

سرویس `src/app/api.service.ts` دو endpoint را صدا میزند:

| متد | آدرس | بدنه / پاسخ |
| --- | --- | --- |
| `GET` | `{IP}/status` | پاسخ: `{ "pump": true, "motor": false, "speed": false }` |
| `POST` | `{IP}/control` | بدنه: `{ "device": "pump", "on": true }` |

رفتار کلیدها:

- **ریفرش وضعیت**: `GET /status` را صدا میزند و وضعیت تمام کلیدها را بروز میکند.
- **زدن یک کلید**: `POST /control` با شناسه همان دستگاه و وضعیت معکوس ارسال میشود. فقط بعد از پاسخ موفق، وضعیت آن کلید و تم آن بروز میشود. اگر پاسخ شامل ساختار `status` باشد، تمام کلیدها از روی آن تنظیم میشوند.
- شناسهها: `pump` (پمپ)، `motor` (موتور)، `speed` (سرعت).

### کنترل لمسی محلی (روی NodeMCU)

سه ماژول لمسی هم میتوانند همان رلهها را تاگل کنند. قرارداد API تغییری نمیکند:

| دستگاه | پین رله | پین لمس |
| --- | --- | --- |
| پمپ | `D1` | `D6` |
| موتور | `D2` | `D7` |
| سرعت | `D5` | `D0` |

هم فرمان وب و هم لمس از تابع واحد `setDevice` در فریمور میگذرند، پس منبع حقیقت همیشه `devices[].on` است و `GET /status` وضعیت درست را برمیگرداند. دیبونس ۹۰ms با `millis()` انجام میشود (بدون `delay()` تا سرور HTTP متوقف نشود).

اگر ماژول لمسیتان حالت **لچ** دارد (با هر لمس خروجیاش میماند)، فلگ `TOUCH_LATCH_MODE` را در اسکچ `true` کنید؛ پیشفرض `false` برای ماژول لحظهای TTP223 است.

صفحه بعد از وارد کردن IP، هر ۳ ثانیه بهطور خودکار `GET /status` میزند تا تغییرات لمسی هم دیده شوند؛ دکمهها در این بین غیرفعال نمیشوند.

اگر API دستگاهتان مسیر یا شکل دیگری دارد، `STATUS_PATH`، `CONTROL_PATH` و بدنه متدها را در `api.service.ts` عوض کنید.

### دو نکته مهم قبل از تست

1. **CORS:** رابط وب دستگاه باید هدر `Access-Control-Allow-Origin` را برای دامین `https://www.skynetiran.ir` (یا `*`) بفرستد، وگرنه مرورگر پاسخ را مسدود میکند.
2. **Mixed content:** چون صفحه شما روی HTTPS است، مرورگر اجازه نمیدهد از آنجا `http://192.168.x.x` را صدا بزنید. راهحلها: دستگاه را با HTTPS معتبر راهاندازی کنید، صفحه را از همان شبکه محلی (`ng serve`) باز کنید، یا از یک تونل HTTPS (Cloudflare Tunnel / ngrok) استفاده نمایید.

## نکات

- هر بار که کدی push کنید، GitHub Actions بهطور خودکار صفحه را دوباره بیلد و منتشر میکند.
- اگر بعداً Router اضافه کردید، حتماً فایل `404.html` معادل `index.html` هم قرار دهید تا مسیرها مستقیم باز شوند.
- `package-lock.json` را کامیت کنید تا CI دقیقاً همان نسخهها را نصب نماید.

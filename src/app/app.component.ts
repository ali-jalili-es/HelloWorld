import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="page">
      <header class="nav">
        <a class="brand" href="./">
          <span class="brand-mark">A</span>
          HelloWorld
        </a>
        <span class="pill">Angular {{ angularVersion }}</span>
      </header>

      <section class="hero">
        <p class="eyebrow">اولین پروژه من روی GitHub Pages</p>
        <h1>صفحهای ساده،<br><span>کاملاً انگولاری.</span></h1>
        <p class="lead">
          این صفحه با Angular ساخته شده، توسط GitHub Actions بیلد میشود و
          روی دامین شخصی شما نمایش داده میشود.
        </p>
        <div class="actions">
          <a class="btn primary" href="https://angular.dev" target="_blank" rel="noopener">
            آشنایی با Angular
          </a>
          <a class="btn ghost" href="https://pages.github.com" target="_blank" rel="noopener">
            درباره GitHub Pages
          </a>
        </div>
      </section>

      <section class="cards" aria-label="ویژگیها">
        <article class="card">
          <div class="icon">⚡</div>
          <h2>Standalone</h2>
          <p>بدون NgModule، با ساختار مدرن Angular.</p>
        </article>
        <article class="card">
          <div class="icon">🚀</div>
          <h2>Auto Deploy</h2>
          <p>هر push به main بهطور خودکار بیلد و منتشر میشود.</p>
        </article>
        <article class="card">
          <div class="icon">🌐</div>
          <h2>دامین شخصی</h2>
          <p>قابل اتصال به دامین خودتان با HTTPS رایگان.</p>
        </article>
      </section>

      <section class="counter">
        <div>
          <h2>یه تعامل کوچولو</h2>
          <p>این عدد با Signal در Angular مدیریت میشود:</p>
        </div>
        <div class="counter-box">
          <button type="button" (click)="decrement()" aria-label="کم کردن">−</button>
          <strong>{{ count() }}</strong>
          <button type="button" (click)="increment()" aria-label="اضافه کردن">+</button>
        </div>
      </section>

      <footer>
        <span>ساخته شده با Angular + GitHub Pages</span>
        <a href="./">خانه</a>
      </footer>
    </main>
  `,
  styles: [
    `
    :host {
      display: block;
    }

    .page {
      max-width: 940px;
      margin: 0 auto;
      padding: 24px 20px 48px;
    }

    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 4px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 18px;
    }

    .brand-mark {
      display: grid;
      place-items: center;
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: linear-gradient(135deg, #dd0031, #f0065b);
      color: #fff;
      font-size: 16px;
    }

    .pill {
      font-size: 13px;
      padding: 6px 12px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #b9c4e6;
    }

    .hero {
      padding: 72px 0 56px;
      text-align: center;
    }

    .eyebrow {
      margin: 0 0 16px;
      font-size: 14px;
      letter-spacing: 0.04em;
      color: #8ea3d8;
    }

    h1 {
      margin: 0;
      font-size: clamp(38px, 7vw, 64px);
      line-height: 1.15;
      letter-spacing: -0.02em;
    }

    h1 span {
      background: linear-gradient(90deg, #7c5cff, #22d3ee);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    .lead {
      max-width: 560px;
      margin: 22px auto 0;
      font-size: 17px;
      line-height: 1.8;
      color: #aab6d8;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      justify-content: center;
      margin-top: 30px;
    }

    .btn {
      padding: 12px 22px;
      border-radius: 10px;
      font-weight: 600;
      font-size: 15px;
      transition: transform 0.15s ease, filter 0.15s ease;
    }

    .btn:hover {
      transform: translateY(-2px);
      filter: brightness(1.1);
    }

    .primary {
      background: linear-gradient(135deg, #7c5cff, #5b8cff);
      color: #fff;
      box-shadow: 0 8px 24px rgba(124, 92, 255, 0.28);
    }

    .ghost {
      border: 1px solid rgba(255, 255, 255, 0.18);
      color: #dbe3ff;
    }

    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 16px;
    }

    .card {
      padding: 24px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .icon {
      font-size: 26px;
      margin-bottom: 10px;
    }

    .card h2 {
      margin: 0 0 8px;
      font-size: 17px;
    }

    .card p {
      margin: 0;
      font-size: 14px;
      line-height: 1.7;
      color: #9aa7cc;
    }

    .counter {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 20px;
      margin-top: 44px;
      padding: 26px;
      border-radius: 16px;
      background: linear-gradient(135deg, rgba(124, 92, 255, 0.14), rgba(34, 211, 238, 0.08));
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .counter h2 {
      margin: 0 0 6px;
      font-size: 18px;
    }

    .counter p {
      margin: 0;
      color: #9aa7cc;
      font-size: 14px;
    }

    .counter-box {
      display: flex;
      align-items: center;
      gap: 18px;
    }

    .counter-box button {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.06);
      color: #fff;
      font-size: 22px;
      cursor: pointer;
    }

    .counter-box button:hover {
      background: rgba(255, 255, 255, 0.12);
    }

    .counter-box strong {
      min-width: 36px;
      text-align: center;
      font-size: 26px;
      font-variant-numeric: tabular-nums;
    }

    footer {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-top: 48px;
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 13px;
      color: #7c88ab;
    }

    footer a:hover {
      color: #fff;
    }
    `
  ]
})
export class AppComponent {
  readonly angularVersion = 20;
  readonly count = signal(0);

  increment(): void {
    this.count.update((value) => value + 1);
  }

  decrement(): void {
    this.count.update((value) => value - 1);
  }
}

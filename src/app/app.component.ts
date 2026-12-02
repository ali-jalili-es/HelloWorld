import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  inject,
  signal,
} from '@angular/core';
import { ApiService, DeviceId, DeviceState } from './api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="page">
      <header class="nav">
        <a class="brand" href="./">
          <span class="brand-mark">iP</span>
          iPanel|آی پنل
        </a>
        <span class="pill">Angular {{ angularVersion }}</span>
      </header>

      <section class="hero">
        <h1><span>پنل مدیریت هوشمند ساختمان</span></h1>
        <p class="lead">
          این صفحه برای مدیریت دستگاههای منزل یا محل کار از راه دور می باشد.
        </p>
        <div class="actions">
          <a class="btn ghost" href="https://ipanel.ir" target="_blank" rel="noopener">
            آشنایی با iPanel
          </a>
        </div>
      </section>

      <section class="panel" aria-label="تنظیمات اتصال">
        <div class="panel-head">
          <h2>آدرس مقصد</h2>
          <p>آی پی یا آدرس کاملی که رابط وب دستگاه روی آن قرار دارد.</p>
        </div>
        <div class="connection">
          <input
            #ipInput
            type="text"
            dir="ltr"
            [value]="targetIp()"
            (input)="setIp($event)"
            placeholder="192.168.1.50"
            aria-label="آدرس IP مقصد"
          >
          <button class="btn ghost" type="button" (click)="refreshStatus()" [disabled]="busy()">
            🔄 ریفرش وضعیت
          </button>
        </div>
        @if (error()) {
          <p class="error">{{ error() }}</p>
        }
        @if (lastSync()) {
          <p class="hint">آخرین بروزرسانی: {{ lastSync() }}</p>
        }
        @if (targetIp()) {
          <p class="hint">وضعیت هر ۳ ثانیه بهطور خودکار بروز میشود (لمسهای محلی هم دیده میشوند).</p>
        }
      </section>

      <section class="panel" aria-label="دستگاهها">
        <div class="panel-head">
          <h2>کولر</h2>
          <p>برای روشن یا خاموش کردن هر دستگاه، کلید مربوطه را بزنید.</p>
        </div>
        <div class="devices">
          @for (device of devices; track device.id) {
            <button
              class="btn ghost device"
              type="button"
              [class.on]="isOn(device.id)"
              [disabled]="busy()"
              (click)="toggle(device.id)"
              [attr.aria-label]="device.label"
              [attr.aria-pressed]="isOn(device.id)"
            >
              <span class="icon">{{ device.icon }}</span>
              <span>{{ device.label }}</span>
              <span class="state">{{ isOn(device.id) ? 'روشن' : 'خاموش' }}</span>
            </button>
          }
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
      padding: 56px 0 36px;
      text-align: center;
    }

    h1 {
      margin: 0;
      font-size: clamp(32px, 6vw, 52px);
      line-height: 1.2;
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
      margin: 18px auto 0;
      font-size: 16px;
      line-height: 1.8;
      color: #aab6d8;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      justify-content: center;
      margin-top: 24px;
    }

    /* تمام کلیدها: ghost مشکی (نه سفید پیشفرض مرورگر) */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 20px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: #0f1324;
      color: #e8ecf8;
      font-family: inherit;
      font-weight: 600;
      font-size: 15px;
      cursor: pointer;
      transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
    }

    .btn:hover:not(:disabled) {
      transform: translateY(-2px);
      background: #171d36;
    }

    .btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .btn.device.on {
      background: #123326;
      border-color: #2ecc71;
      color: #dcffec;
    }

    .btn.device.on:hover:not(:disabled) {
      background: #17472f;
    }

    .panel {
      margin-top: 20px;
      padding: 26px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .panel-head h2 {
      margin: 0 0 6px;
      font-size: 19px;
    }

    .panel-head p {
      margin: 0 0 18px;
      font-size: 14px;
      line-height: 1.7;
      color: #9aa7cc;
    }

    .connection {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .connection input {
      flex: 1 1 260px;
      min-width: 0;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: #0f1324;
      color: #e8ecf8;
      font-family: inherit;
      font-size: 15px;
      text-align: left;
    }

    .connection input:focus {
      outline: none;
      border-color: #7c5cff;
    }

    .devices {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 14px;
    }

    .btn.device {
      flex-direction: column;
      gap: 6px;
      padding: 20px 16px;
    }

    .btn.device .icon {
      font-size: 24px;
    }

    .btn.device .state {
      font-size: 12px;
      font-weight: 500;
      color: #97a5c9;
    }

    .btn.device.on .state {
      color: #7ee2a8;
    }

    .hint,
    .error {
      margin: 14px 0 0;
      font-size: 13px;
    }

    .hint {
      color: #7c88ab;
    }

    .error {
      color: #ff9a9a;
    }

    footer {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-top: 40px;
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
export class AppComponent implements OnDestroy {
  readonly angularVersion = 20;

  private readonly api = inject(ApiService);

  readonly devices: ReadonlyArray<{ id: DeviceId; icon: string; label: string }> = [
    { id: 'pump', icon: '🚰', label: 'پمپ' },
    { id: 'motor', icon: '🌀', label: 'موتور' },
    { id: 'speed', icon: '⚡', label: 'سرعت' },
  ];

  readonly targetIp = signal('');
  readonly status = signal<DeviceState>({ pump: false, motor: false, speed: false });
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly lastSync = signal<string | null>(null);

  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private pollingInFlight = false;

  isOn(id: DeviceId): boolean {
    return this.status()[id];
  }

  setIp(event: Event): void {
    this.targetIp.set((event.target as HTMLInputElement).value);
    this.updatePolling();
  }

  /** هر ۳ ثانیه وضعیت را میخواند تا لمسهای محلی هم توی صفحه دیده شوند */
  private updatePolling(): void {
    if (this.pollTimer !== null) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    if (!this.targetIp().trim()) return;

    this.pollTimer = setInterval(() => this.pollStatus(), 5000);
  }

  private pollStatus(): void {
    const host = this.targetIp().trim();
    if (!host || this.pollingInFlight || this.busy()) return;

    this.pollingInFlight = true;
    this.api.getStatus(host).subscribe({
      next: (state) => {
        this.status.set(state);
        this.lastSync.set(new Date().toLocaleTimeString('fa-IR'));
        this.pollingInFlight = false;
      },
      error: () => {
        // خطای موقتی را نمایش نده؛ ریفرش دستی پیغام مناسب میدهد
        this.pollingInFlight = false;
      },
    });
  }

  ngOnDestroy(): void {
    if (this.pollTimer !== null) {
      clearInterval(this.pollTimer);
    }
  }

  /** وضعیت تمام دستگاهها را از API میخواند و کلیدها را بروز میکند */
  refreshStatus(): void {
    const host = this.host();
    if (!host) return;

    this.error.set(null);
    this.busy.set(true);

    this.api.getStatus(host).subscribe({
      next: (state) => {
        this.status.set(state);
        this.markSynced();
      },
      error: (err) => this.fail(err),
    });
  }

  /** کلید دستگاه: وضعیت معکوس را به API ارسال میکند، بعد از موفقیت بروز میشود */
  toggle(id: DeviceId): void {
    const host = this.host();
    if (!host) return;

    const nextState = !this.status()[id];
    this.error.set(null);
    this.busy.set(true);

    this.api.setDevice(host, id, nextState).subscribe({
      next: (state) => {
        if (state) {
          this.status.set(state);
        } else {
          this.status.update(
            (current) => ({ ...current, [id]: nextState }) as DeviceState
          );
        }
        this.markSynced();
      },
      error: (err) => this.fail(err),
    });
  }

  private host(): string | null {
    const value = this.targetIp().trim();
    if (!value) {
      this.error.set('لطفاً آدرس IP مقصد را وارد کنید.');
      return null;
    }
    return value;
  }

  private markSynced(): void {
    this.lastSync.set(new Date().toLocaleTimeString('fa-IR'));
    this.busy.set(false);
  }

  private fail(err: unknown): void {
    const httpError = err as { status?: number; message?: string } | null;
    if (httpError?.status === 0) {
      this.error.set(
        'ارتباط برقرار نشد. احتمالاً CORS یا mixed content (فراخوانی HTTP از صفحه HTTPS) مشکل است.'
      );
    } else {
      this.error.set(httpError?.message ?? 'ارتباط با دستگاه برقرار نشد.');
    }
    this.busy.set(false);
  }
}

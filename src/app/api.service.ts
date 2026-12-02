import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

/** شناسه دستگاههایی که توی پنل داریم */
export type DeviceId = 'pump' | 'motor' | 'speed';

/** وضعیت تمام دستگاهها */
export type DeviceState = Record<DeviceId, boolean>;

// ─────────────────────────────────────────────────────────────
// اگر رابط وب دستگاهتان مسیر/شکل دیگری دارد، فقط همین سه خط
// و بدنه متدها را مطابق API خودتان عوض کنید.
// ─────────────────────────────────────────────────────────────
const STATUS_PATH = '/status';
const CONTROL_PATH = '/control';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  /** "192.168.1.50" یا "http://192.168.1.50" هر دو قبول میشود */
  normalizeHost(raw: string): string {
    const value = (raw ?? '').trim();
    if (!value) {
      throw new Error('لطفاً آدرس IP مقصد را وارد کنید.');
    }
    const withScheme = /^https?:\/\//i.test(value) ? value : `http://${value}`;
    return withScheme.replace(/\/+$/, '');
  }

  /**
   * GET {host}/status
   * پاسخ مورد انتظار: { "pump": true, "motor": false, "speed": false }
   */
  getStatus(host: string): Observable<DeviceState> {
    const url = `${this.normalizeHost(host)}${STATUS_PATH}`;
    return this.http.get<Partial<DeviceState>>(url).pipe(
      map((response) => this.toState(response))
    );
  }

  /**
   * POST {host}/control  with body { "device": "pump", "on": true }
   * اگر پاسخ شامل وضعیت باشد از آن استفاده میشود، در غیر این صورت
   * وضعیت همان دستگاه به مقدار ارسالشده تنظیم میگردد.
   */
  setDevice(host: string, device: DeviceId, on: boolean): Observable<DeviceState | null> {
    const url = `${this.normalizeHost(host)}${CONTROL_PATH}`;
    return this.http
      .post<Partial<DeviceState> | null>(url, { device, on })
      .pipe(map((response) => (response ? this.toState(response) : null)));
  }

  private toState(value: Partial<DeviceState> | null | undefined): DeviceState {
    return {
      pump: Boolean(value?.pump),
      motor: Boolean(value?.motor),
      speed: Boolean(value?.speed),
    };
  }
}

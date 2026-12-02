/*
 * NodeMCU (ESP8266) - Relay Controller + Local Touch Buttons
 *
 * قرارداد (بدون تغییر):
 *   GET  /status  -> {"pump":true,"motor":false,"speed":false}
 *   POST /control <- {"device":"pump","on":true} -> همان شیء status
 *
 * سه ورودی لمسی محلی هم هر کدام یک رله را تاگل میکنند.
 *lm منبع حقیقت تنها devices[].on است؛ هم وب و هم لمس از setDevice میگذرند.
 *
 * کتابخانهها: ESP8266WiFi, ESP8266WebServer, ArduinoJson (v6/v7)
 */

#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// ── تنظیمات سختافزار ─────────────────────────────────────────
// اکثر ماژولهای رله Active-low اند: LOW = روشن، HIGH = خاموش
const bool RELAY_ACTIVE_LOW = true;

// false = ماژول لمسی لحظهای (رایج): تغییر فقط هنگام بالا رفتن خروجی
// true  = ماژول لچ/پایدار: تغییر در هر بار عوض شدن خروجی
// اگر با لمس دوم وضعیت عوض نشد، این را true کنید.
const bool TOUCH_LATCH_MODE = false;

const unsigned long DEBOUNCE_MS = 90;

// رلهها: از D3/D4/D8 موقع بوت پرهیز میشود
const uint8_t PIN_PUMP  = D1;   // GPIO5
const uint8_t PIN_MOTOR = D2;   // GPIO4
const uint8_t PIN_SPEED = D5;   // GPIO14

// ورودیهای لمسی (D0 پولآپ داخلی ندارد؛ ماژولهای TTP223 خروجی push-pull دارند)
const uint8_t TOUCH_PUMP  = D6;  // GPIO12
const uint8_t TOUCH_MOTOR = D7;  // GPIO13
const uint8_t TOUCH_SPEED = D0;  // GPIO16

struct Device {
  const char* id;
  uint8_t relayPin;
  bool on;
};

Device devices[] = {
  { "pump",  PIN_PUMP,  false },
  { "motor", PIN_MOTOR, false },
  { "speed", PIN_SPEED, false }
};
const size_t DEVICE_COUNT = sizeof(devices) / sizeof(devices[0]);

struct TouchInput {
  uint8_t pin;
  size_t deviceIndex;
  bool lastRaw;      // آخرین خوانده شده
  bool stable;       // وضعیت تثبیتشده
  unsigned long changedAt;
};

TouchInput touches[] = {
  { TOUCH_PUMP,  0, LOW, LOW, 0 },
  { TOUCH_MOTOR, 1, LOW, LOW, 0 },
  { TOUCH_SPEED, 2, LOW, LOW, 0 }
};
const size_t TOUCH_COUNT = sizeof(touches) / sizeof(touches[0]);

ESP8266WebServer server(80);

// ── CORS ──────────────────────────────────────────────────────
void sendCors() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  server.sendHeader("Access-Control-Max-Age", "86400");
}

// ── تک نقطه تغییر وضعیت ───────────────────────────────────────
void applyPin(const Device& device) {
  bool level = RELAY_ACTIVE_LOW ? !device.on : device.on;
  digitalWrite(device.pin, level ? HIGH : LOW);
}

void setDevice(size_t index, bool on) {
  devices[index].on = on;
  applyPin(devices[index]);
}

void toggleDevice(size_t index) {
  setDevice(index, !devices[index].on);
}

String statusJson() {
  StaticJsonDocument<256> doc;
  for (size_t i = 0; i < DEVICE_COUNT; i++) {
    doc[devices[i].id] = devices[i].on;
  }
  String output;
  serializeJson(doc, output);
  return output;
}

// ── ورودیهای لمسی (غیرمسدودکننده) ─────────────────────────────
void pollTouch() {
  unsigned long now = millis();

  for (size_t i = 0; i < TOUCH_COUNT; i++) {
    TouchInput& t = touches[i];
    bool reading = digitalRead(t.pin);

    if (reading != t.lastRaw) {
      t.lastRaw = reading;
      t.changedAt = now;
      continue;                       // هنوز تثبیت نشده
    }

    if (now - t.changedAt < DEBOUNCE_MS) continue;
    if (reading == t.stable) continue;

    t.stable = reading;

    // لحظهای: فقط لبه بالارونده. لچ: هر تغییر وضعیت = یک لمس.
    if (TOUCH_LATCH_MODE || reading == HIGH) {
      toggleDevice(t.deviceIndex);
    }
  }
}

// ── هندلرهای HTTP ────────────────────────────────────────────
void handleStatus() {
  sendCors();
  server.send(200, "application/json", statusJson());
}

void handleControl() {
  sendCors();

  if (server.method() == HTTP_OPTIONS) {
    server.send(204);
    return;
  }

  String body = server.arg("plain");
  StaticJsonDocument<256> doc;
  DeserializationError error = deserializeJson(doc, body);

  if (error) {
    server.send(400, "application/json", "{\"error\":\"invalid json\"}");
    return;
  }

  const char* id = doc["device"];
  bool target = doc["on"] | false;
  bool found = false;

  for (size_t i = 0; i < DEVICE_COUNT; i++) {
    if (id && strcmp(id, devices[i].id) == 0) {
      setDevice(i, target);
      found = true;
      break;
    }
  }

  if (!found) {
    server.send(400, "application/json", "{\"error\":\"unknown device\"}");
    return;
  }

  server.send(200, "application/json", statusJson());
}

void setup() {
  Serial.begin(115200);

  for (size_t i = 0; i < DEVICE_COUNT; i++) {
    pinMode(devices[i].relayPin, OUTPUT);
    applyPin(devices[i]);             // موقع بوت خاموش
  }

  for (size_t i = 0; i < TOUCH_COUNT; i++) {
    pinMode(touches[i].pin, INPUT);
    touches[i].lastRaw = digitalRead(touches[i].pin);
    touches[i].stable = touches[i].lastRaw;
    touches[i].changedAt = millis();
  }

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());

  server.on("/status", HTTP_GET, handleStatus);
  server.on("/control", HTTP_POST, handleControl);
  server.on("/control", HTTP_OPTIONS, []() {
    sendCors();
    server.send(204);
  });
  server.on("/control", HTTP_GET, []() {
    sendCors();
    server.send(405, "application/json", "{\"error\":\"use POST\"}");
  });
  server.onNotFound([]() {
    sendCors();
    server.send(404, "application/json", "{\"error\":\"not found\"}");
  });

  server.begin();
}

void loop() {
  server.handleClient();   // نباید با delay متوقف شود
  pollTouch();
}

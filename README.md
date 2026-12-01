# EPD E-Paper Wireless Gateway (`epd_gateway`)
### 4.2" 3-Color E-Paper Wireless Gateway · Home Assistant Custom Integration

**English** | **[简体中文 (README_ZH.md)](README_ZH.md)**

[![hacs_badge](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://github.com/hacs/integration)
[![GitHub release](https://img.shields.io/github/v/release/eastwoodnet/epd-gateway-ha?include_prereleases)](https://github.com/eastwoodnet/epd-gateway-ha/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Validate](https://github.com/eastwoodnet/epd-gateway-ha/actions/workflows/validate.yaml/badge.svg)](https://github.com/eastwoodnet/epd-gateway-ha/actions/workflows/validate.yaml)

**EPD E-Paper Wireless Gateway (`epd_gateway`)** is a native Home Assistant integration for **ESP32 + 4.2" 3-Color (Black / White / Red, 400×300) BLE E-Paper Displays** (nRF52810).

No standalone Python or Docker server required — everything runs natively inside Home Assistant:
- 📰 **Crisp 1× Pixel-Exact Weather Dashboard** (optional HA weather entity + indoor temperature/humidity sensor binding, automatic `wttr.in` fallback)
- 📅 **Today's Schedule Board** (Google Calendar / Apple iCloud / Outlook iCal subscription or native HA `calendar.*` entity, with red highlight for ongoing events)
- 🖼️ **3-Slot 3-Color Photo Studio** (Atkinson / Floyd-Steinberg dithering + preview in the HA sidebar)
- 🕒 **24-Hour Visual Schedule Timeline** (switch automatically between Weather, Calendar, Photo Album, Native Hardware Calendar, and Sleep/DND with HTTP `304 Not Modified` zero-refresh power saving)
- 📌 **Instant Memo Override** (native HA `notify` entity + `epd_gateway.push_memo` service + iOS Home Assistant Companion App Shortcuts)
- 🩺 **Zero-Firmware-Change Gateway Health Diagnostics** (polls ESP32 `/api/status` to expose last sync status and timestamp as HA diagnostic sensors)

---

## 🛠️ Installation

### Option 1: HACS Official Store (Recommended)
This integration is officially listed in the **HACS Default Store**:
1. Open **HACS** in your Home Assistant sidebar.
2. Search for **`EPD`** or **`epd_gateway`** (**EPD E-Paper Wireless Gateway**).
3. Click **Download**.
4. **Restart Home Assistant**.

### Option 2: Manual Installation
1. Download the latest `epd_gateway.zip` from the [Releases page](https://github.com/eastwoodnet/epd-gateway-ha/releases).
2. Extract `custom_components/epd_gateway` into `/config/custom_components/epd_gateway/`.
3. **Restart Home Assistant**.

---

## ⚙️ Configuration

### Step 1: Add the Integration
1. Go to **Settings → Devices & Services → Add Integration**.
2. Search for **EPD E-Paper Wireless Gateway (`epd_gateway`)**.
3. Configure your gateway (all optional entities can be updated anytime via **Configure**):
   - **ESP32 Gateway URL (`gateway_url`)**: Local HTTP URL of your ESP32 gateway, e.g. `http://192.168.1.100`.
   - **Weather Entity** *(Optional)*: e.g. `weather.home` (falls back to `wttr.in` using the city field if blank).
   - **Indoor Temperature Sensor** *(Optional)*: HA temperature sensor shown in the weather card.
   - **Indoor Humidity Sensor** *(Optional)*: HA humidity sensor shown in the weather card.
   - **Calendar Entity** *(Optional)*: e.g. `calendar.personal` (used when iCal URL is blank).
   - **Fallback Weather City** *(Optional)*: e.g. `London`, `Tokyo`, `Shanghai` (blank for IP auto-location).
   - **iCal Subscription URL** *(Optional)*: `https://` or `webcal://` `.ics` feed.
   - **Sidebar Workbench (`register_panel`)**: Enabled by default; adds the authenticated **EPD** panel to your HA sidebar.

### Step 2: Configure the ESP32 Gateway Pull URL
1. Open the **EPD** sidebar panel → **Settings & Gateway**.
2. Copy the unique tokenized pull URL displayed at the bottom of the page:
   ```text
   http://<HomeAssistant_IP>:8123/api/epd_gateway/screen/<YOUR_SCREEN_TOKEN>.bin
   ```
3. Paste that full URL into your ESP32 gateway web UI under **Server URL** (without any `GET ` prefix).
4. Leave the ESP32 **User Token / Key** field **blank** (the 256-bit random token is embedded in the URL path and validated with `hmac.compare_digest`).

> [!NOTE]
> The `screen_token` is generated once when the integration is first added and persisted in your Home Assistant config entry. It stays unchanged across HA restarts and integration updates.

---

## 📱 Native Home Assistant Entities & Services

| Entity / Service | Description |
| :--- | :--- |
| `sensor.*_active_mode` | Current effective display mode (`memo`, `weather_date`, `calendar_todo`, `photo_album`, `clock`, `sleep_dnd`) |
| `sensor.*_last_sync_status` *(Diagnostic)* | Last sync result reported by the ESP32 gateway (`/api/status`) |
| `sensor.*_last_sync_time` *(Diagnostic)* | Last sync timestamp reported by the ESP32 gateway |
| `select.*_fallback_mode` | Change fallback display mode outside scheduled rules |
| `button.*_trigger_sync` | Immediately wake ESP32 gateway to pull the current screen |
| `button.*_native_calendar` | Switch e-ink screen to nRF52810 hardware perpetual calendar (`0x20`) using HA's configured timezone |
| `button.*_clear_memo` | Clear active instant memo and resume normal schedule |
| `image.*_screen_preview` | Live 400×300 PNG preview of the current e-ink screen |
| `notify.*_memo_notify` | Native HA `notify` entity to push instant memos |
| `epd_gateway.push_memo` | Service to push a timed memo (`title`, `text`, `duration_min`, `sender`) — works securely with iOS Companion App Shortcuts |

---

## 🔒 Security Architecture
- All workbench management HTTP views enforce Home Assistant authentication (`requires_auth = True`); settings endpoints require an admin user.
- The sidebar workbench is built as a native `panel_custom` Web Component using `hass.fetchWithAuth`.
- The ESP32 `screen.bin` endpoint is protected by a per-entry 256-bit secret token in the URL verified via `hmac.compare_digest`.

---

## 📄 License
MIT License — see [LICENSE](LICENSE).

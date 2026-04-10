# CarryGo - Project Files Overview

## 📂 What's in This Folder

```
webapp/
├── index-wifi.html           ← Use THIS for WiFi demo
├── index-bluetooth.html      ← Use THIS for Bluetooth demo
├── README.md                 ← Full documentation
├── DEMO_GUIDE.md             ← Demo presentation guide
├── esp32_example.ino         ← ESP32 WiFi code template
├── esp32_bluetooth.ino       ← ESP32 Bluetooth code template
└── FILE_OVERVIEW.md          ← This file
```

---

## 🎯 Quick Start (Choose One)

### 📡 Option A: WiFi Version (RECOMMENDED FOR DEMO)

1. **Open file:** `index-wifi.html`
   - Double-click the file, or
   - Drag it to your browser, or
   - Right-click → "Open with" → Your browser

2. **It works immediately** - no setup needed for the web app!

3. **To connect to ESP32:**
   - Enter ESP32 IP address (e.g., 192.168.1.100)
   - Click "Connect Device"
   - Click "Send Alert" to trigger

**Best for:** Desktop/laptop demos, simple setup, reliable

---

### 🔵 Option B: Bluetooth Version

1. **Open file:** `index-bluetooth.html`
   - Double-click or drag to browser

2. **Click "Connect Device"**
   - Select your ESP32 from Bluetooth list
   - Click "Send Alert" to trigger

**Best for:** Mobile demos, IoT scenarios, impressive presentations

---

## 📝 File Descriptions

### Web Application Files

| File | Purpose | What To Do |
|------|---------|-----------|
| **index-wifi.html** | Web app for WiFi control | Open in browser & use directly |
| **index-bluetooth.html** | Web app for BLE control | Open in browser & use directly |

**Both include:**
- HTML (structure)
- CSS (styling)
- JavaScript (functionality)
- All in ONE file for easy deployment

### Documentation Files

| File | Purpose | Read For |
|------|---------|----------|
| **README.md** | Complete guide with ESP32 examples | Understanding how everything works |
| **DEMO_GUIDE.md** | Tips for presenting to an audience | Day-of-demo checklist & troubleshooting |
| **FILE_OVERVIEW.md** | This file - quick reference | Understanding file structure |

### ESP32 Code Templates

| File | Purpose | Use For |
|------|---------|---------|
| **esp32_example.ino** | WiFi HTTP server template | Setting up ESP32 WiFi connectivity |
| **esp32_bluetooth.ino** | BLE server template | Setting up ESP32 Bluetooth connectivity |

**Features in code:**
- Detailed comments explaining each part
- Copy-paste ready (just update WiFi credentials)
- Includes LED control, JSON responses, error handling
- Beginner-friendly explanations

---

## 🚀 Day-of-Demo Checklist

- [ ] ESP32 is powered on
- [ ] Browser has one of the HTML files open
- [ ] For WiFi: Know your ESP32 IP address
- [ ] For Bluetooth: ESP32 is discoverable
- [ ] Test connection BEFORE presenting
- [ ] Have DEMO_GUIDE.md ready for reference

---

## 🔧 How to Choose Your Version

### Use WiFi (index-wifi.html) if:
✓ You want the simplest setup  
✓ Both devices are on same network  
✓ You want to present on a desktop/laptop  
✓ You want maximum compatibility  
✓ You're not sure which to use ← START HERE  

### Use Bluetooth (index-bluetooth.html) if:
✓ No WiFi network available  
✓ You're demoing on Android phone  
✓ You want to show wireless tech demo  
✓ You specifically need BLE  

---

## 💾 How to Get Your ESP32 Code

1. **For WiFi version:**
   - Copy code from `esp32_example.ino`
   - Open Arduino IDE
   - Paste into new sketch
   - Update WiFi credentials (SSID, Password)
   - Upload to ESP32
   - Note the IP address printed in Serial Monitor

2. **For Bluetooth version:**
   - Copy code from `esp32_bluetooth.ino`
   - Open Arduino IDE
   - Paste into new sketch
   - Upload to ESP32
   - Look for device named "CarryGo" in app

---

## 🎨 UI Features All Versions Include

✓ **Status Badge** - Shows connection state  
✓ **Connect Button** - Establishes communication  
✓ **Send Alert Button** - Triggers hardware  
✓ **Communication Log** - Shows all messages with timestamps  
✓ **Professional Styling** - Modern, clean design  
✓ **Mobile Responsive** - Works on phones too  

---

## 📊 Version Comparison

| Feature | WiFi | Bluetooth |
|---------|------|-----------|
| **Setup time** | 2 min | 5 min |
| **Browser support** | All modern | Chrome/Edge/Safari |
| **Network required** | Yes | No |
| **Range** | 30-100m | 10-100m* |
| **Pairing required** | No | Yes |
| **Mobile friendly** | Yes | Yes |
| **Firewall issues** | Possible | No |

*Range depends on obstacles and antenna quality

---

## 🆘 I Don't Know Where to Start

**First demo? Do this:**

1. Open `index-wifi.html` in your browser
2. Read `DEMO_GUIDE.md` (5 minute read)
3. Set up ESP32 using code from `esp32_example.ino`
4. Test connection with the IP address
5. Practice clicking the buttons a few times
6. You're ready! 🎉

---

## 🔌 System Architecture

```
┌─────────────────────┐
│   Web Browser       │
│                     │
│ - index-wifi.html   │  OR  ┌─────────────────────┐
│   OR                │       │   Web Browser       │
│   index-btooth.html │       │                     │
│                     │       │ index-bluetooth.html│
└──────────┬──────────┘       └──────────┬──────────┘
           │                             │
           │ HTTP Request                │ BLE Write
           │                             │
           ▼                             ▼
┌──────────────────────────────────────────────┐
│         ESP32 Microcontroller               │
│                                              │
│  • WiFi Module (for HTTP version)            │
│  • Bluetooth Module (for BLE version)        │
│  • Processes alert commands                  │
│  • Triggers hardware outputs                 │
└──────────┬───────────────────────────────────┘
           │
      ┌────▼────┐
      │   LED   │
      │ Buzzer  │
      │ Motor   │
      │  etc.   │
      └─────────┘
```

---

## 📚 Learning Resources Used

- **Web APIs Used:**
  - Fetch API (for HTTP requests)
  - Web Bluetooth API (for BLE)
  - DOM API (for UI updates)

- **HTML/CSS/JS Techniques:**
  - Responsive design
  - CSS Flexbox layout
  - Modern gradient backgrounds
  - Async/await for async operations
  - Event listeners

- **Arduino/ESP32:**
  - WiFi connectivity
  - WebServer library
  - BLE library
  - GPIO control

---

## ✅ What You Get

✓ **2 complete web applications** ready to use  
✓ **2 Arduino sketches** ready to customize  
✓ **Full documentation** with examples  
✓ **Commented code** for learning  
✓ **Demo guide** for presentations  
✓ **Troubleshooting tips** for common issues  

---

## 🎓 Perfect For

- College projects
- Capstone presentations
- Hardware+Software integration demos
- IoT learning
- Arduino/ESP32 tutorials
- Embedded systems class

---

## 📞 Quick Help

**Version confused?**
- Start with WiFi (`index-wifi.html`)
- More reliable for demos

**Code won't upload?**
- Check Board: "ESP32 Dev Module"
- Check COM Port selection
- Read troubleshooting in `esp32_example.ino`

**App won't connect?**
- Check ESP32 is powered on
- Verify IP address (for WiFi) or device name (for BLE)
- Read DEMO_GUIDE.md troubleshooting section

---

**Made for: CircleCI/CarryGo Project Demo**  
**Version: 1.0**  
**Date: 2026**  

Good luck with your presentation! 🚀

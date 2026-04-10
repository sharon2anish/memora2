# CarryGo - Bluetooth Conversion Guide

## 🔄 What Changed: WiFi → Bluetooth

Your CarryGo Control Panel has been converted from **HTTP WiFi** communication to **Web Bluetooth API (BLE)** communication.

---

## 📊 Before & After Comparison

| Feature | Before (WiFi) | After (Bluetooth) |
|---------|---------------|-------------------|
| Connection Method | HTTP POST to IP | Web Bluetooth API (BLE) |
| Input Field | IP Address | Device Picker Dialog |
| Pairing | None | One-click pairing |
| Range | Local network | ~10-100m (line of sight) |
| Firewall Issues | Possible | No |
| Browser Support | All | Chrome, Edge, Safari |
| Data Format | JSON over HTTP | Raw bytes via BLE |

---

## 🔧 Key Changes in Code

### **Before (WiFi/HTTP):**
```javascript
const deviceIP = '192.168.1.100';
const response = await fetch(`http://${deviceIP}/alert`, {
    method: 'POST',
    body: JSON.stringify({ command: 'ALERT_ITEM' })
});
```

### **After (Bluetooth/BLE):**
```javascript
const bluetoothDevice = await navigator.bluetooth.requestDevice({
    filters: [{ namePrefix: 'ESP32' }]
});
const gattCharacteristic = await bluetoothDevice.gatt.connect()...;
await gattCharacteristic.writeValue(encoder.encode("ALERT"));
```

---

## 📱 How It Works Now

### **Connection Flow:**

```
┌─────────────────────────┐
│ User Clicks "Connect"   │
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ Browser Opens Device Picker Dialog  │
│ (shows nearby Bluetooth devices)     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ User Selects ESP32 from List        │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ Connect to GATT Server              │
│ (establish Bluetooth connection)     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ Access BLE Service & Characteristic │
│ (get communication channel)          │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ Ready to Send "ALERT" String        │
│ (via writeValue())                   │
└─────────────────────────────────────┘
```

---

## 🔐 Bluetooth UUIDs

The app uses these **example UUIDs**. You can customize them for your ESP32:

```javascript
// In script.js (top of file)
const BLE_SERVICE_UUID = '12345678-1234-1234-1234-1234567890ab';
const BLE_CHAR_UUID = 'abcd1234-5678-1234-5678-abcdef123456';
```

### **To Use Custom UUIDs:**

1. Generate UUIDs from: https://uuidgenerator.net/
2. Update the constants in `script.js`
3. Make sure your ESP32 code uses the **exact same** UUIDs

### **Or Use Standard UUIDs:**

```javascript
// Example: Device Information Service (standard)
const BLE_SERVICE_UUID = '180A';
const BLE_CHAR_UUID = '2A29';  // Manufacturer Name String
```

---

## 💡 Important: Update Your ESP32 Code

Your ESP32 needs to advertise the **same UUIDs** that the web app expects:

### **For Custom UUIDs:**

```cpp
#define SERVICE_UUID "12345678-1234-1234-1234-1234567890ab"
#define CHAR_UUID "abcd1234-5678-1234-5678-abcdef123456"

// In your BLE setup:
pCharacteristic = pService->createCharacteristic(
    BLEUUID(CHAR_UUID),
    BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_WRITE
);
```

### **For Standard UUIDs:**

```cpp
#define SERVICE_UUID "180A"
#define CHAR_UUID "2A29"

// Same setup as above
```

---

## 🚀 How to Test

### **1. Check Browser Support**

Open DevTools (F12) → Console and run:
```javascript
if (navigator.bluetooth) {
    console.log('✅ Web Bluetooth supported!');
} else {
    console.log('❌ Web Bluetooth NOT supported');
}
```

### **2. Supported Browsers**

✅ **Chrome** - Full support  
✅ **Edge** - Full support  
✅ **Safari (iOS 14+)** - Full support  
❌ **Firefox** - Not supported  
❌ **Internet Explorer** - Not supported  

### **3. Test Connection Flow**

1. Open `index.html` in Chrome/Edge
2. Go to Device tab
3. Click "Connect Device"
4. Browser shows Bluetooth picker dialog
5. Select your ESP32 from the list
6. Device connects and shows "Connected ✓"
7. Click "Send Alert"
8. Check ESP32 serial monitor for "ALERT" message

---

## 🛠️ Sending Data to ESP32

### **What Gets Sent:**

```
String: "ALERT"
Encoded as: UTF-8 bytes
           [0x41, 0x4C, 0x45, 0x52, 0x54]
```

### **ESP32 Receives:**

```cpp
void onWrite(BLECharacteristic *pCharacteristic) {
    std::string rxValue = pCharacteristic->getValue();
    Serial.println(rxValue.c_str()); // Prints: "ALERT"
}
```

### **To Send Different Data:**

Edit `script.js` → `sendAlert()` function:

```javascript
// Change this line:
const message = "ALERT";

// To send custom data:
const message = "MY_CUSTOM_COMMAND";
```

---

## 📝 Logging Messages

The app logs detailed Bluetooth messages:

| Message | Meaning |
|---------|---------|
| 🔌 Searching for ESP32... | Device picker opening |
| ✅ Device found: ESP32 | Device selected |
| 🔌 Connecting to Bluetooth server... | GATT connection in progress |
| ✅ Connected to GATT server | Bluetooth connected |
| 📡 Accessing BLE service... | Finding service |
| ✅ Service accessible | Service found |
| 📡 Accessing BLE characteristic... | Finding characteristic |
| ✅ Characteristic accessible | Ready to write |
| ✅ CarryGo Connected via Bluetooth! | Fully ready |
| 📡 Sending ALERT signal... | Sending data |
| 🚨 Alert signal sent successfully | Data sent ✓ |
| ⚠️ Bluetooth device disconnected | Connection lost |

---

## 🆘 Troubleshooting

### **Problem: "Web Bluetooth API not supported"**

**Solution:**
- Use Google Chrome or Microsoft Edge
- Update to latest browser version
- Not available in Firefox (yet)

### **Problem: Can't find ESP32 in device picker**

**Checklist:**
1. Is ESP32 powered on?
2. Is Bluetooth enabled on ESP32 in code?
3. Is ESP32 advertising itself?
4. Is your computer/phone's Bluetooth turned on?
5. Is the device name correct (ESP32, CarryGo)?

### **Problem: Device connects but won't receive data**

**Issues to check:**
1. Do the UUIDs match between app and ESP32?
2. Is the characteristic writable (`PROPERTY_WRITE`)?
3. Is the characteristic accessible (`getCharacteristic()`)?
4. Is ESP32 listening for data on that characteristic?

### **Problem: "Device disconnected unexpectedly"**

**Possible causes:**
- Bluetooth interference
- Power supply issue on ESP32
- Out of range
- Other Bluetooth device interfering

---

## 💾 File Changes Summary

### **Modified Files:**

1. **index.html**
   - Removed IP address input field
   - Changed section title to "Bluetooth Connection"
   - Added description text about device picker

2. **script.js**
   - Replaced global variables (IP → BLE UUIDs)
   - Completely rewrote `connectDevice()` function
   - Updated `sendAlert()` to use `writeValue()`
   - Enhanced `disconnectDevice()` for Bluetooth
   - Added `onDeviceDisconnected()` event handler
   - Updated `updateConnectionStatus()` to remove IP references
   - Enhanced `initApp()` with browser support check

3. **styles.css**
   - No changes (styling remains the same)

---

## 📊 Diagram: Data Flow

```
Web App (Browser)
│
├─ [Connect Device Button]
│  └─ navigator.bluetooth.requestDevice()
│     └─ Browser Bluetooth Picker
│        └─ User selects ESP32
│           └─ device.gatt.connect()
│              └─ Establish GATT connection
│
├─ [Status Badge]
│  └─ Shows "Connected ✓"
│
└─ [Send Alert Button]
   └─ gattCharacteristic.writeValue("ALERT")
      └─ Sends UTF-8 encoded bytes to ESP32
         └─ ESP32 onWrite() handler receives data
            └─ Triggers action (LED, Buzzer, etc.)
```

---

## 🔄 Migration Checklist

If converting **your own** ESP32 code from WiFi to Bluetooth:

- [ ] Remove WiFi libraries
- [ ] Add BLE libraries (`BLEDevice.h`, etc.)
- [ ] Define BLE_SERVICE_UUID
- [ ] Define BLE_CHAR_UUID (match app UUIDs!)
- [ ] Create BLE Server
- [ ] Create BLE Service
- [ ] Create BLE Characteristic (with PROPERTY_WRITE)
- [ ] Implement onWrite() callback
- [ ] Handle incoming "ALERT" messages
- [ ] Test in Chrome/Edge
- [ ] Update UUIDs in both app and ESP32 if using custom ones

---

## 📚 Resources

**Web Bluetooth API:**
- https://developer.chrome.com/docs/capabilities/web-apis/bluetooth/
- https://webbluetoothcg.github.io/web-bluetooth/

**BLE Basics:**
- https://en.wikipedia.org/wiki/Bluetooth_Low_Energy
- UUID generator: https://uuidgenerator.net/

**ESP32 BLE:**
- Arduino ESP32 BLE Documentation
- Search: "ESP32 BLE Library Arduino"

---

## ✅ Verification Checklist

Before demonstrating:

- [ ] App opens without errors
- [ ] Browser supports Web Bluetooth (Chrome/Edge)
- [ ] "Connect Device" button visible and clickable
- [ ] Clicking opens Bluetooth picker dialog
- [ ] Can see ESP32 in device list
- [ ] Can select ESP32 and it connects
- [ ] Status badge shows "Connected ✓"
- [ ] "Send Alert" button becomes enabled
- [ ] Clicking "Send Alert" shows messages in log
- [ ] ESP32 receives "ALERT" (check serial monitor)
- [ ] Hardware triggers (LED blinks, buzzer sounds, etc.)

---

**Conversion Complete! 🎉**

Your app is now fully Bluetooth-powered instead of WiFi-based.  
Perfect for a wireless IoT demonstration!

---

**Note:** The Items & Days tab and BLE Beacons tab remain unchanged.  
They still use localStorage for data storage.

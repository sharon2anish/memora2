# Quick Reference: Bluetooth Configuration

## 🔑 Critical UUIDs - Customize These!

Your ESP32 and the web app **must use matching UUIDs**.

### **Current Configuration (in script.js):**

```javascript
const BLE_SERVICE_UUID = '12345678-1234-1234-1234-1234567890ab';
const BLE_CHAR_UUID = 'abcd1234-5678-1234-5678-abcdef123456';
```

### **Your ESP32 Must Use:**

```cpp
#define SERVICE_UUID "12345678-1234-1234-1234-1234567890ab"
#define CHAR_UUID "abcd1234-5678-1234-5678-abcdef123456"
```

---

## 🔧 How to Change UUIDs

### **Step 1: Generate New UUIDs**
- Go to: https://uuidgenerator.net/
- Generate 2 UUIDs (one for service, one for characteristic)
- Copy them down

### **Step 2: Update Web App**
Edit `script.js` (around line 10):
```javascript
const BLE_SERVICE_UUID = 'YOUR_SERVICE_UUID_HERE';
const BLE_CHAR_UUID = 'YOUR_CHAR_UUID_HERE';
```

### **Step 3: Update ESP32 Code**
```cpp
#define SERVICE_UUID "YOUR_SERVICE_UUID_HERE"
#define CHAR_UUID "YOUR_CHAR_UUID_HERE"
```

### **Step 4: Test Connection**
1. Upload ESP32 code
2. Open web app in Chrome/Edge
3. Click "Connect Device"
4. Select ESP32 from picker
5. Should connect successfully

---

## 📦 What Gets Sent to ESP32

When user clicks "Send Alert":

```
Data Sent: "ALERT"
Format:    UTF-8 String
Bytes:     [0x41, 0x4C, 0x45, 0x52, 0x54]
```

### **To Change Alert Message:**

Edit `script.js` → `sendAlert()` function (around line 190):

```javascript
// OLD:
const message = "ALERT";

// NEW:
const message = "YOUR_MESSAGE_HERE";
```

---

## 📱 Browser Support

| Browser | Version | Support |
|---------|---------|---------|
| Chrome | 56+ | ✅ Full |
| Edge | 79+ | ✅ Full |
| Safari | iOS 14.3+ | ✅ Full |
| Firefox | All | ❌ None |
| Opera | Recent | ✅ Full |

**Best for Demo:** Chrome or Edge

---

## 🎯 Device Name Filters

The app searches for ESP32 devices with these names:

```javascript
filters: [
    { namePrefix: 'ESP32' },
    { namePrefix: 'CarryGo' }
]
```

### **To Add Custom Device Names:**

Edit `script.js` → `connectDevice()` function (around line 75):

```javascript
// Current filters:
filters: [
    { namePrefix: 'ESP32' },
    { namePrefix: 'CarryGo' }
]

// Add more names:
filters: [
    { namePrefix: 'ESP32' },
    { namePrefix: 'CarryGo' },
    { namePrefix: 'MyDevice' },  // Add this
]
```

**OR filter by exact name:**

```javascript
filters: [
    { name: 'CarryGo-Device-001' }
]
```

---

## 🚨 Common Configuration Errors

### **Error: "Service not found"**
- **Cause:** UUID mismatch
- **Fix:** Check service UUID in app matches ESP32 code
- **Verify:** `BLE_SERVICE_UUID` is identical in both

### **Error: "Characteristic not found"**
- **Cause:** UUID mismatch or characteristic not writable
- **Fix:** Check characteristic UUID matches
- **Verify:** Add `PROPERTY_WRITE` to characteristic creation

### **Error: "Write failed"**
- **Cause:** Characteristic doesn't support writing
- **Fix:** Add `PROPERTY_WRITE` to characteristic
- **Code:** `.createCharacteristic(..., PROPERTY_WRITE)`

### **Error: Device not showing in picker**
- **Cause:** Device name not matching filters
- **Fix:** Update device name filter in `connectDevice()`
- **Verify:** Device advertises correct name

---

## 🧪 Testing ESP32 Connection

### **Check in Serial Monitor:**

After connecting from web app, you should see:

```
[BLE] Device connected
[BLE] Received: ALERT
```

### **Arduino Code Example:**

```cpp
void onWrite(BLECharacteristic *pChar) {
    std::string value = pChar->getValue();
    Serial.print("[BLE] Received: ");
    Serial.println(value.c_str());
    
    // Check if ALERT was received
    if (value == "ALERT") {
        Serial.println("[BLE] ALERT TRIGGERED!");
        // Trigger your hardware here
    }
}
```

---

## 📋 Minimal ESP32 Bluetooth Code

```cpp
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>

#define SERVICE_UUID "12345678-1234-1234-1234-1234567890ab"
#define CHAR_UUID "abcd1234-5678-1234-5678-abcdef123456"

BLECharacteristic *pCharacteristic;

class CharCallbacks : public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pChar) {
        std::string value = pChar->getValue();
        Serial.println(value.c_str());
        if (value == "ALERT") {
            digitalWrite(LED_PIN, HIGH);
            delay(500);
            digitalWrite(LED_PIN, LOW);
        }
    }
};

void setup() {
    Serial.begin(115200);
    pinMode(LED_PIN, OUTPUT);
    
    BLEDevice::init("CarryGo");
    BLEServer *pServer = BLEDevice::createServer();
    
    BLEService *pService = pServer->createService(SERVICE_UUID);
    pCharacteristic = pService->createCharacteristic(
        CHAR_UUID,
        BLECharacteristic::PROPERTY_READ | 
        BLECharacteristic::PROPERTY_WRITE
    );
    
    pCharacteristic->setCallbacks(new CharCallbacks());
    pCharacteristic->addDescriptor(new BLE2902());
    
    pService->start();
    BLEAdvertising *pAdv = BLEDevice::getAdvertising();
    pAdv->addServiceUUID(SERVICE_UUID);
    pAdv->setScanResponse(true);
    BLEDevice::startAdvertising();
    
    Serial.println("BLE Ready!");
}

void loop() {
    delay(10);
}
```

---

## 🔄 File Locations

| File | Location | Purpose |
|------|----------|---------|
| index.html | `d:\webapp\` | Main structure |
| script.js | `d:\webapp\` | JavaScript logic |
| styles.css | `d:\webapp\` | Styling |

### **Blue Bluetooth Constants Location:**

File: `d:\webapp\script.js`  
Lines: ~10-12

```javascript
const BLE_SERVICE_UUID = '...';      // Line 11
const BLE_CHAR_UUID = '...';         // Line 12
```

---

## 🚀 Demo Checklist

Before presenting:

- [ ] Web app opens in Chrome/Edge
- [ ] Browser console shows no errors (F12)
- [ ] "Connect Device" button visible
- [ ] ESP32 powered and advertising BLE
- [ ] UUIDs match between app and ESP32
- [ ] Device name in filters OR use correct name
- [ ] Click "Connect" → Bluetooth picker appears
- [ ] Select ESP32 from list
- [ ] Status shows "Connected ✓"
- [ ] "Send Alert" button enabled
- [ ] Click "Send Alert"
- [ ] See "ALERT" in ESP32 serial monitor
- [ ] Hardware triggers (lights up, sounds alarm, etc.)

---

## 📞 Quick Debug Tips

**Check browser console (F12) for:**
- NotSupportedError → Wrong browser (use Chrome/Edge)
- NotFoundError → No device selected
- NotConnectedError → Device disconnected

**Check ESP32 serial monitor for:**
- UUID errors → UUIDs don't match
- Empty data → Data not arriving
- Connection dropouts → Check power/antenna

---

## 💡 Pro Tips

1. **Pre-pair devices:**
   - Pair ESP32 in Windows/Mac Bluetooth settings
   - Web app will show in device picker dialog
   - Faster connection during demo

2. **Use consistent UUIDs:**
   - Generate once, use everywhere
   - Document them in comments
   - Test thoroughly before demo

3. **Add device name to identify:**
   - Makes it easier in picker dialog
   - Shows which device is which
   - Good for multiple devices

4. **Monitor signal strength:**
   - Keep ESP32 close during demo
   - ~2-3 meters recommended
   - Obstacles reduce range

---

**Version:** 1.0  
**Last Updated:** March 2026

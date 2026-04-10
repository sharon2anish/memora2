# CarryGo - Smart Reminder Web Application

A professional web application for managing items, medicines, and room locations with dual ESP32 device support via **Web Bluetooth** communication.

## 📋 Files Included

- **index.html** - Main web app (dual-device Bluetooth version)
- **script.js** - Core logic and device communication  
- **styles.css** - Professional UI styling
- **ESP32_PSEUDO_CODE.md** - Implementation guide for both device types
- **BLUETOOTH_CONVERSION.md** - Web Bluetooth API documentation
- **ENHANCED_SETUP.md** - Multi-tab interface guide
- **README.md** - This file

## 🎯 Features

✓ **Dual-Device Support** - Connect and manage 2 ESP32 devices simultaneously  
✓ **5-Tab Interface** - Navigate between Device Control, Items, Medicine, Rooms, and BLE Beacons  
✓ **Real-time Synchronization** - Send formatted JSON data to both devices  
✓ **Door-Side Item Checking** - Device 1 detects missing items before you leave  
✓ **Wearable Medicine Reminders** - Device 2 provides location-aware medicine alerts  
✓ **Room-Based Location Detection** - Map physical spaces to BLE beacons  
✓ **Persistent Storage** - Uses localStorage for items, medicines, rooms, and beacons  
✓ **Professional Communication Log** - Terminal-style logging of all device interactions  
✓ **No Dependencies** - Pure HTML/CSS/JavaScript  
✓ **Beginner-Friendly** - Well-commented, educational code  

## 📊 Tab Overview

| Tab | Icon | Purpose | Device |
|-----|------|---------|--------|
| **Device** | 💻 | Connection status & data sync control | N/A |
| **Items & Days** | 📦 | Add/manage items with day-based reminders | Device 1 (Door) |
| **Medicine** | 💊 | Add/manage medicines with scheduled times | Device 2 (Wearable) |
| **Rooms** | 🏠 | Define rooms and assign location beacons | Device 2 (Wearable) |
| **BLE Beacons** | 📍 | Map beacon IDs to items and rooms | Both |

---

## 🚀 Quick Start

### Web Bluetooth Version (index.html)

1. **Open the web page** in a modern browser (Chrome, Edge - desktop or Android)
2. Click **"Connect Device 1"** to pair the Door-side ESP32
3. Click **"Connect Device 2"** to pair the Wearable ESP32
4. Configure your **Items**, **Medicines**, and **Rooms** using the tabs
5. Click **"Sync Data to Devices"** to send JSON to both ESP32s
6. Monitor the communication log for sync status

**Requirements:**
- Modern browser with Web Bluetooth API support
- 2 ESP32s with BLE (Bluetooth Low Energy) enabled
- Both devices need Bluetooth capability

---

## ⚙️ System Architecture

### Data Flow
```
Web App Control Panel
    ├─ Storage: Items, Medicines, Rooms, Beacons
    ├─ Sync Logic: Transform data into device-specific formats
    └─ Dual BLE Connection: Send to both ESP32s

        ↓ Bluetooth JSON          ↓ Bluetooth JSON
        
Device 1 (Door-Side)              Device 2 (Wearable)
├─ Item beacon scanning           ├─ Room beacon scanning
├─ Compare with required today    ├─ Get current location
└─ Alert on missing items         ├─ Check medicine time
                                  └─ Alert if time + location match
```

### Data Structure Sent to Devices

Both devices receive a comprehensive JSON payload containing:
```json
{
  "timestamp": "2024-01-15T08:30:00",
  "day": "Monday",
  "items": [
    {"name": "Keys", "beaconId": "AA:BB:CC", "days": ["Mon", "Tue"], "enabled": true}
  ],
  "medicines": [
    {"name": "Paracetamol", "time": "08:00", "rooms": ["Bedroom"], "enabled": true}
  ],
  "rooms": [
    {"name": "Bedroom", "beaconId": "ROOM:01:BEDROOM"}
  ]
}
```

---

## 🛠️ Device Implementation

### Pseudo-Code Reference
See **ESP32_PSEUDO_CODE.md** for detailed implementation logic:

- **Device 1 Room (Door Monitor)**: Item checking algorithm
- **Device 2 (Wearable)**: Location-aware medicine reminders
- **Complete comparison table** and configuration constants

### Device 1 (Door-Side) Logic
1. Receives JSON with today's required items
2. Scans for item beacons in range
3. Compares detected vs. required
4. Displays missing items if any
5. Shows "Ready" checkmark when all items present

### Device 2 (Wearable) Logic
1. Receives JSON with medicines and room mappings
2. Continuously scans for room beacons
3. Detects current location
4. When medicine time arrives, checks if in correct room
5. Shows reminder only if location AND time match

---

## 🔧 ESP32 Setup Examples

### BLE Service Configuration

Both devices should use these standard UUIDs:

### BLE Service Configuration

Both devices should use these standard UUIDs:

```
BLE Service UUID:        12345678-1234-1234-1234-1234567890ab
BLE Characteristic UUID: abcd1234-5678-1234-5678-abcdef123456
```

### Minimal ESP32 BLE GATT Server Example

```cpp
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>
#include <ArduinoJson.h>

#define SERVICE_UUID        "12345678-1234-1234-1234-1234567890ab"
#define CHARACTERISTIC_UUID "abcd1234-5678-1234-5678-abcdef123456"

BLECharacteristic *pCharacteristic = NULL;

class MyCallbacks : public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pChar) {
        std::string rxValue = pChar->getValue();
        
        if (rxValue.length() > 0) {
            // Parse JSON from web app
            DynamicJsonDocument doc(2048);
            deserializeJson(doc, rxValue);
            
            // Device 1 (Door): Check items
            if (DEVICE_TYPE == DOOR) {
                String day = doc["day"];
                JsonArray items = doc["items"];
                processItemReminders(items, day);
            }
            
            // Device 2 (Wearable): Check medicines & location
            if (DEVICE_TYPE == WEARABLE) {
                JsonArray medicines = doc["medicines"];
                JsonArray rooms = doc["rooms"];
                processMedicineReminders(medicines, rooms);
            }
        }
    }
};

void setup() {
    Serial.begin(115200);
    
    // Initialize BLE
    BLEDevice::init("CarryGo-Device-1");  // or "CarryGo-Device-2"
    BLEServer *pServer = BLEDevice::createServer();
    BLEService *pService = pServer->createService(SERVICE_UUID);
    
    // Create characteristic
    pCharacteristic = pService->createCharacteristic(
        CHARACTERISTIC_UUID,
        BLECharacteristic::PROPERTY_READ | 
        BLECharacteristic::PROPERTY_WRITE |
        BLECharacteristic::PROPERTY_NOTIFY
    );
    
    pCharacteristic->setCallbacks(new MyCallbacks());
    pCharacteristic->addDescriptor(new BLE2902());
    
    pService->start();
    
    // Start advertising
    BLEDevice::getAdvertising()->addServiceUUID(SERVICE_UUID);
    BLEDevice::getAdvertising()->start();
    
    Serial.println("BLE Server started!");
}

void loop() {
    // Implement your device-specific logic here
    // Device 1: scanItemBeacons() and checkMissingItems()
    // Device 2: detectLocation() and checkMedicineTime()
    delay(1000);
}
```

### Input Validation Notes

The ESP32 should:
1. **Parse JSON**: Use ArduinoJson library (lightweight, efficient)
2. **Validate Structure**: Check required fields before processing
3. **Handle Incomplete Data**: Show "Waiting for configuration" if data missing
4. **Log Activity**: Send status strings back to web app via characteristic
5. **Implement Pseudo-Code**: Follow logic in ESP32_PSEUDO_CODE.md

---

## 📡 Web Bluetooth API Reference

### Sending Data to Device

```javascript
async function sendToDevice(data) {
    try {
        const jsonString = JSON.stringify(data);
        const encoder = new TextEncoder();
        const encoded = encoder.encode(jsonString);
        
        // Send in chunks if needed (BLE has size limits)
        for (let i = 0; i < encoded.length; i += 20) {
            const chunk = encoded.slice(i, i + 20);
            await characteristic.writeValue(chunk);
        }
        
        log('✅ Data sent successfully', 'status');
    } catch (error) {
        log('❌ Send error: ' + error, 'error');
    }
}
```

### Receiving Data from Device

```javascript
function setupNotifications() {
    characteristic.addEventListener('characteristicvaluechanged', (event) => {
        const data = new TextDecoder().decode(event.target.value);
        log('📥 Device response: ' + data, 'status');
    });
    
    characteristic.startNotifications();
}
```

## 🎨 UI Features

- **Dual-Device Connection Status**: Independent status badges for Device 1 and Device 2
- **5-Tab Navigation**: Device, Items & Days, Medicine, Rooms, and BLE Beacons
- **Data Organization Cards**: 
  - Item cards show name, reminder days, and toggle/delete actions
  - Medicine cards show name, scheduled time, and toggle/delete actions
  - Room cards show room name, beacon ID, and delete option
- **Communication Log**: Terminal-style, real-time logging with color-coded messages
- **Sync Data Button**: Control when data is sent to devices
- **Time Input Fields**: For scheduling medicines
- **Day Selector**: Checkbox grid for selecting reminder days
- **Professional Styling**: Gradient backgrounds, smooth animations, responsive design

---

## 📱 Browser & Device Compatibility

| Platform | Chrome | Firefox | Safari | Edge |
|----------|--------|---------|--------|------|
| Web Bluetooth | ✓ | ✗ | ✓ | ✓ |
| Android | ✓ | ✗ | ✓ | ✓ |
| Windows | ✓ | ✗ | N/A | ✓ |
| macOS | ✓ | ✗ | ✓ | ✓ |

**Note:** Web Bluetooth API is not supported in Firefox. This is a browser limitation, not a code issue.

---

## 💾 Data Persistence

The app stores all data locally in browser localStorage with these keys:
```javascript
STORAGE_ITEMS_KEY = 'carrygo_items'
STORAGE_MEDICINES_KEY = 'carrygo_medicines'
STORAGE_BEACONS_KEY = 'carrygo_beacons'
STORAGE_ROOMS_KEY = 'carrygo_rooms'
```

Each JSON object includes:
- `id`: Unique timestamp-based identifier
- `enabled`: Boolean to toggle reminders
- `name`: User-provided name
- Device-specific fields (time, days, rooms, beaconId)

---

## 🆘 Troubleshooting

### Bluetooth Connection Issues

**"Cannot find device in connection dialog"**
- Ensure ESP32 is advertising in BLE mode
- Check ESP32 BLE name matches (or remove filter from connectDevice)
- Bluetooth must be enabled on computer/phone

**"Connection succeeds but data not received on ESP32"**
- Verify UUIDs in both web app and ESP32 code match
- Check JSON format is valid (validate in browser console)
- Ensure characteristic permissions include WRITE and NOTIFY

**"Device disconnects randomly"**
- Check power supply to ESP32
- Look for WiFi interference (use different channels)
- Verify ESP32 BLE stack has enough free heap memory
- Check log messages for specific errors

### Data Sync Issues

**"Sync Data button is disabled"**
- This is normal when no devices are connected
- Connect at least one device first

**"Data sent but devices not reacting"**
- Check browser console for errors (F12)
- Verify JSON structure matches what devices expect
- Look at ESP32 serial output for parse errors
- Ensure device implementation handles all fields

**"Missing items or medicines from yesterday appearing"**
- This is expected if day hasn't changed (app uses real system date)
- Check localStorage isn't corrupted (browser DevTools > Application > Storage)

### Display Issues

**"Buttons or text are cut off on mobile"**
- This is a known responsive design limitation
- Works best on desktop browsers
- Zoom in/out on phone if needed

**"Communication log isn't updating"**
- Open browser DevTools (F12) and check Console tab
- Look for any JavaScript errors
- Try refreshing page and reconnecting

---

## � Documentation Files

- **ESP32_PSEUDO_CODE.md** - Complete pseudo-code implementation guide
  - Device 1 (Door-Side) logic: Item checking algorithm
  - Device 2 (Wearable) logic: Location-aware reminders
  - BLE beacon scanning procedures
  - Data structure specifications
  
- **BLUETOOTH_CONVERSION.md** - Technical deep-dive on Web Bluetooth API
  - GATT discovery process
  - Characteristic read/write operations
  - Error handling strategies
  
- **ENHANCED_SETUP.md** - Multi-tab interface architecture
  - Tab navigation logic
  - Data storage patterns
  - localStorage key management

---

## 🎓 Perfect for

- ✓ IoT and embedded systems projects
- ✓ Smart home automation prototypes
- ✓ Healthcare reminder systems
- ✓ Web Bluetooth API learning
- ✓ Dual-device communication demo
- ✓ College capstone presentations
- ✓ Technical portfolio showcase

---

## 🔍 Key Technical Concepts Demonstrated

1. **Web Bluetooth API**: Device discovery, GATT services, characteristics
2. **JSON Data Transformation**: Converting centralized data to device-specific formats
3. **Event-Driven Architecture**: Handling connection events, notifications
4. **Local Storage**: Persistent data management with localStorage
5. **Async/Await Patterns**: Handling asynchronous BLE operations
6. **DOM Manipulation**: Dynamic card creation and list rendering
7. **Tab Navigation**: Switching between different app views
8. **Date/Time Handling**: Day-based and time-based filtering logic

---

## 📝 Code Quality

- **Well-Commented**: Every function has documentation comments
- **Error Handling**: Try-catch blocks on all BLE operations
- **Input Validation**: All user inputs are trimmed and validated
- **Responsive Design**: Works on desktop and mobile (where BLE is supported)
- **Color-Coded Logging**: Different message types use emoji indicators
- **Modular Functions**: Clear separation of concerns
- **No External Dependencies**: Pure vanilla JavaScript, HTML5, CSS3

---

## 🚀 Getting Started

1. **Download all files** to a local directory
2. **Open index.html** in a modern browser (Chrome/Edge recommended)
3. **Add test data** using the Items, Medicine, and Rooms tabs
4. **Connect Device 1** by clicking the connection button
5. **Connect Device 2** (optional, for wearable testing)
6. **Click "Sync Data"** to send JSON payload to devices
7. **Monitor the communication log** for real-time status

---

## 💡 Next Steps for Implementation

1. **Implement Device 1 Logic**: Follow pseudo-code in ESP32_PSEUDO_CODE.md
2. **Implement Device 2 Logic**: Complete location detection and time checking
3. **Add Web Notifications**: Optional browser notifications for reminders
4. **Create Admin Dashboard**: For device management and analytics (future enhancement)
5. **Add Data Export**: Export items/medicines as CSV for backup

---

## 📄 License

Free to use for educational and project demonstrations.

---

## 📧 Questions or Issues?

Refer to:
- **Technical Implementation**: See ESP32_PSEUDO_CODE.md
- **API Questions**: See BLUETOOTH_CONVERSION.md  
- **Architecture Questions**: See ENHANCED_SETUP.md
- **Troubleshooting**: See Troubleshooting section above

---

**Happy Coding!** 🚀

*CarryGo - Never forget your items, never miss your medicine.*

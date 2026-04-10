# Quick Start Guide - CarryGo Control Panel

## 🚀 Get Started in 5 Minutes

### Step 1: Open the App
1. Open `index.html` in Google Chrome, Microsoft Edge, or Safari
2. You should see the CarryGo control panel with 5 tabs

### Step 2: Add Your Items
1. Click the **"📦 Items & Days"** tab
2. Enter an item name (e.g., "Keys", "Wallet")
3. Select which days you need this item (Mon-Sun checkboxes)
4. Click **"Add Item"**
5. Repeat for all items you want to track

### Step 3: Add Your Medicines
1. Click the **"💊 Medicine"** tab
2. Enter medicine name (e.g., "Paracetamol")
3. Enter the time you take it (e.g., 08:00)
4. Click **"Add Medicine"**
5. Repeat for all medicines

### Step 4: Define Your Rooms
1. Click the **"🏠 Rooms"** tab
2. Enter room name (e.g., "Bedroom")
3. Enter room beacon ID (e.g., "ROOM:01:BEDROOM")
4. Click **"Add Room"**
5. Repeat for each room in your home

### Step 5: Add BLE Beacons
1. Click the **"📍 BLE Beacons"** tab
2. Enter beacon ID (same as item beacon - e.g., "AA:BB:CC:11:22:33")
3. Enter which item has this beacon
4. Click **"Add Mapping"**

## 🔌 Connect Your Devices

### Connect Door Device (Device 1)
1. Ensure your first ESP32 is powered on and in Bluetooth mode
2. Click **"💻 Device"** tab
3. Click **"Connect Device 1"**
4. A Bluetooth selection dialog appears
5. Select your ESP32 from the list
6. Status should change to "Connected ✓"

### Connect Wearable Device (Device 2) (Optional)
1. Repeat steps 2-6, but click **"Connect Device 2"**
2. Select a different ESP32 from the list
3. Now both devices are connected

## 📤 Sync Your Data

1. Click the **"📤 Sync Data to Devices"** button
2. Watch the communication log for success message
3. Your ESP32s now have all the configuration!
4. Each device will follow its own logic:
   - **Device 1**: Checks for missing items at the door
   - **Device 2**: Reminds you about medicines when in the right room

## ✅ What Happens Next

### Device 1 (Door-Side)
- Scans for your item beacons
- Compares with what you need today
- Alerts if anything is missing
- Example: "⚠️ MISSING: Keys, Wallet"

### Device 2 (Wearable)
- Detects which room you're in
- Checks if it's medicine time
- Alerts only when BOTH match
- Example: "💊 Time for Paracetamol - You're in Bedroom"

## 🔄 Make Changes

### To Edit Items/Medicines/Rooms
1. Simply delete the old one (click Delete button)
2. Add the new one with updated information
3. Click "Sync Data" again
4. Devices update automatically

### To Disconnect
1. From the Device tab, click the **"Disconnect"** button
2. Status changes to "Not Connected"

## 💾 Your Data Persists

- All your items, medicines, rooms, and beacons are saved locally
- Even if you close the browser, data stays on your computer
- You can open the app anytime and everything is there
- Data never leaves your computer

## 🆘 Troubleshooting

### Bluetooth not working?
- Make sure browser is Chrome, Edge, or Safari (not Firefox)
- Make sure your ESP32 is powered on
- Make sure Bluetooth is turned on in your OS
- Try refreshing the page

### Data not showing on ESP32?
- Check the Communication Log for errors
- Make sure both devices say "Connected ✓"
- Try clicking Sync Data again
- Check ESP32 serial output (if you have USB connection)

### Can I use Firefox?
- Unfortunately, Firefox doesn't support Web Bluetooth API yet
- Use Chrome, Edge, or Safari instead

### How do I backup my data?
- Your data is in browser storage
- We recommend making notes of:
  - Your item names and which days
  - Medicine names and times
  - Room names and beacon IDs
- (Data export feature coming soon!)

## 📱 Mobile Usage

You can use this on your Android phone with:
- Chrome browser with Web Bluetooth support
- An Android device with Bluetooth capability
- Both work together!

## 🆔 Understanding IDs

### BLE Beacon ID
The unique identifier for physical Bluetooth devices
- Example: `AA:BB:CC:11:22:33` (MAC address format)
- Find this in your ESP32 settings or Bluetooth device list

### Room Beacon ID  
A special beacon placed in each room for location detection
- Example: `ROOM:01:BEDROOM`
- Easier to remember than MAC addresses
- You define these yourself

## 🎯 Example Setup

### My Items
- Keys | Mon-Fri, Sat (everywhere) | Beacon: AA:BB:CC:11:22:33
- Wallet | Mon-Fri (work days) | Beacon: AA:BB:CC:11:22:44
- Backpack | Mon-Fri (workdays) | Beacon: AA:BB:CC:11:22:55

### My Medicines
- Paracetamol | 08:00 | Take in: Kitchen
- Vitamin D | 12:00 | Take in: Bedroom, Living Room

### My Rooms
- Bedroom | ROOM:01:BEDROOM
- Kitchen | ROOM:02:KITCHEN
- Living Room | ROOM:03:LIVING

### My Beacons
- AA:BB:CC:11:22:33 | Keys
- AA:BB:CC:11:22:44 | Wallet
- ROOM:01:BEDROOM | (Room beacon chip)
- ROOM:02:KITCHEN | (Room beacon chip)
- ROOM:03:LIVING | (Room beacon chip)

---

## 📚 Need More Help?

- **Technical Details**: See DEPLOYMENT_GUIDE.md
- **Implementation Help**: See ESP32_PSEUDO_CODE.md
- **API Reference**: See BLUETOOTH_CONVERSION.md
- **Architecture**: See ENHANCED_SETUP.md

## 🚀 Ready?

Click **"💻 Device"** tab and start connecting!

*Happy connected living with CarryGo!* 🎉

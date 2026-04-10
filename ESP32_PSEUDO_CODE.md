# ESP32 Pseudo-Code Implementation Guide

This document provides pseudo-code examples for the two different ESP32 device types in the CarryGo system:
- **Device 1 (Door-Side)**: Prevents forgotten items by checking what you need today
- **Device 2 (Wearable)**: Provides location-aware medicine reminders

## Overview

Both devices:
1. Receive JSON data from the web app via Bluetooth
2. Parse and process the data independently
3. Display reminders or alerts based on their specific logic
4. Use BLE beacon scanning to detect nearby items/locations

---

## Device 1: Door-Side Monitor (Item Checker)

### Purpose
Prevents forgotten items by:
1. Detecting what beacons are nearby (already carried items)
2. Comparing against the list of items needed for today
3. Alerting the user about missing items

### Data Structure Received
```json
{
  "timestamp": "2024-01-15T08:30:00",
  "day": "Monday",
  "items": [
    {
      "name": "Keys",
      "beaconId": "AA:BB:CC:11:22:33",
      "days": ["Mon", "Tue", "Wed", "Thu", "Fri"],
      "enabled": true
    },
    {
      "name": "Wallet",
      "beaconId": "AA:BB:CC:11:22:44",
      "days": ["Mon", "Tue", "Wed", "Thu", "Fri"],
      "enabled": true
    },
    {
      "name": "ID Card",
      "beaconId": "AA:BB:CC:11:22:55",
      "days": ["Mon"],
      "enabled": true
    }
  ],
  "medicines": [...],
  "rooms": [...]
}
```

### Pseudo-Code

```
FUNCTION main()
    // Initialize BLE scanning
    initBluetooth()
    
    // Connect to web app for data sync
    setupWebSocketConnection()
    
    WHILE device is running:
        // Receive data from web app
        IF newDataAvailable():
            syncData = receiveJSON()
            currentDay = syncData.day
            requiredItems = syncData.items
        END IF
        
        // Scan for nearby BLE beacons
        detectedBeacons = scanBLEBeacons(SCAN_DURATION)
        
        // Process items
        processItems(requiredItems, detectedBeacons, currentDay)
        
        DELAY(UPDATE_INTERVAL)  // Check every 30 seconds
    END WHILE
END FUNCTION


FUNCTION processItems(requiredItems, detectedBeacons, currentDay)
    // 1. Filter items needed for today
    requiredTodayItems = []
    
    FOR EACH item IN requiredItems:
        IF item.enabled == true:
            // Check if today is in the item's reminder days
            IF currentDay IN item.days:
                ADD item TO requiredTodayItems
            END IF
        END IF
    END FOR
    
    // 2. Find missing items
    missingItems = []
    
    FOR EACH item IN requiredTodayItems:
        itemFound = false
        
        FOR EACH beacon IN detectedBeacons:
            IF beacon.address == item.beaconId:
                itemFound = true
                BREAK
            END IF
        END FOR
        
        IF itemFound == false:
            ADD item TO missingItems
        END IF
    END FOR
    
    // 3. Update display/UI
    IF missingItems.length > 0:
        displayAlert(missingItems)
        playSound(ALERT_TONE)
    ELSE:
        displayStatus("All items ready! ✓")
        displayCheckmark()
    END IF
END FUNCTION


FUNCTION scanBLEBeacons(durationMs)
    detectedBeacons = []
    
    // Start BLE scan
    startBLEScan()
    
    // Scan for specified duration
    elapsedTime = 0
    WHILE elapsedTime < durationMs:
        IF beaconDetected():
            beacon = getDetectedBeacon()
            ADD beacon TO detectedBeacons
        END IF
        
        elapsedTime += SCAN_INTERVAL  // Typically 100ms
    END WHILE
    
    // Stop BLE scan
    stopBLEScan()
    
    RETURN detectedBeacons
END FUNCTION


FUNCTION displayAlert(missingItems)
    // Clear previous display
    clearDisplay()
    
    // Show header
    printLine("⚠️  MISSING ITEMS!")
    printLine("─" * 20)
    
    // List each missing item
    FOR EACH item IN missingItems:
        printLine("• " + item.name)
    END FOR
    
    printLine("─" * 20)
    printLine("Go back and grab them!")
END FUNCTION
```

### Key Logic Points
- **Item Filtering**: Only check items enabled for today's day of week
- **Beacon Matching**: Compare detected beacon MAC addresses with stored beacon IDs
- **Alert Triggering**: If ANY required item is missing, show alert
- **Continuous Monitoring**: Periodically scan and update display

### Configuration Constants
```
SCAN_DURATION = 5000           // 5 seconds per scan
UPDATE_INTERVAL = 30000        // Check every 30 seconds
SCAN_INTERVAL = 100            // BLE scan resolution
ALERT_TONE = FREQUENCY_WARNING  // 880 Hz beep
```

---

## Device 2: Wearable Reminder (Medicine & Location Aware)

### Purpose
Provides location-aware medicine reminders by:
1. Detecting current physical location via room beacons
2. Checking medicine schedule against current time
3. Alerting only when user is in the correct room AND medicine time matches

### Data Structure Received
```json
{
  "timestamp": "2024-01-15T08:30:00",
  "day": "Monday",
  "items": [...],
  "medicines": [
    {
      "name": "Paracetamol",
      "time": "08:00",
      "rooms": ["Bedroom", "Kitchen"],
      "enabled": true
    },
    {
      "name": "Vitamin D",
      "time": "12:00",
      "rooms": ["Living Room"],
      "enabled": true
    }
  ],
  "rooms": [
    {
      "name": "Bedroom",
      "beaconId": "ROOM:01:BEDROOM"
    },
    {
      "name": "Kitchen",
      "beaconId": "ROOM:02:KITCHEN"
    },
    {
      "name": "Living Room",
      "beaconId": "ROOM:03:LIVING"
    }
  ]
}
```

### Pseudo-Code

```
FUNCTION main()
    // Initialize BLE scanning
    initBluetooth()
    initRTC()  // Real-time clock for time tracking
    
    // Connect to web app for data sync
    setupWebSocketConnection()
    
    // Track which medicines have been reminded today
    remindedToday = []
    
    WHILE device is running:
        // Receive updated data from web app
        IF newDataAvailable():
            syncData = receiveJSON()
            medicines = syncData.medicines
            rooms = syncData.rooms
        END IF
        
        // Detect current location
        currentLocation = detectLocation(rooms)
        
        // Check medicine reminders
        checkMedicineReminders(medicines, currentLocation, remindedToday)
        
        // Reset reminders at midnight
        IF isNewDay():
            remindedToday = []
        END IF
        
        DELAY(CHECK_INTERVAL)  // Check medicine every 1 minute
    END WHILE
END FUNCTION


FUNCTION detectLocation(rooms)
    // Scan for room beacons
    detectedBeacons = scanRoomBeacons(SCAN_DURATION)
    
    // Match detected beacons to rooms
    FOR EACH beacon IN detectedBeacons:
        FOR EACH room IN rooms:
            IF beacon.address == room.beaconId:
                RETURN room.name
            END IF
        END FOR
    END FOR
    
    // If no room beacon detected, return "Unknown"
    RETURN "Unknown Location"
END FUNCTION


FUNCTION checkMedicineReminders(medicines, currentLocation, remindedToday)
    currentTime = getCurrentTime()  // HH:MM format
    
    FOR EACH medicine IN medicines:
        IF medicine.enabled == false:
            CONTINUE  // Skip disabled medicines
        END IF
        
        // Check if already reminded today
        IF medicine.id IN remindedToday:
            CONTINUE  // Already reminded about this medicine
        END IF
        
        // Check if time matches (with 5-minute grace period)
        IF isTimeMatch(currentTime, medicine.time, GRACE_PERIOD_MINUTES):
            
            // Check if current location matches medicine location
            IF currentLocation IN medicine.rooms:
                // Show reminder
                displayReminder(medicine, currentLocation)
                playSound(REMINDER_TONE)
                vibrate(VIBRATION_PATTERN)
                
                // Mark as reminded
                ADD medicine.id TO remindedToday
                
            ELSE:
                // Display "wait for right location" message
                displayWrongLocation(medicine, medicine.rooms)
            END IF
        END IF
    END FOR
END FUNCTION


FUNCTION isTimeMatch(currentTime, medicineTime, gracePeriodMinutes)
    // Parse times
    currentHour = parseInt(currentTime.split(":")[0])
    currentMinute = parseInt(currentTime.split(":")[1])
    medicineHour = parseInt(medicineTime.split(":")[0])
    medicineMinute = parseInt(medicineTime.split(":")[1])
    
    // Convert to minutes since midnight
    currentTotalMinutes = currentHour * 60 + currentMinute
    medicineTotalMinutes = medicineHour * 60 + medicineMinute
    
    // Check if within grace period
    IF currentTotalMinutes >= medicineTotalMinutes AND
       currentTotalMinutes <= medicineTotalMinutes + gracePeriodMinutes:
        RETURN true
    END IF
    
    RETURN false
END FUNCTION


FUNCTION displayReminder(medicine, currentLocation)
    // Clear previous display
    clearDisplay()
    
    // Show reminder
    printLine("💊 MEDICINE REMINDER!")
    printLine("─" * 20)
    printLine("Medicine: " + medicine.name)
    printLine("Time: " + medicine.time)
    printLine("Location: " + currentLocation)
    printLine("─" * 20)
    printLine("Take your medication now")
    
    // Show confirmation button (optional)
    IF buttonPressed(CONFIRM_TIMEOUT):
        recordMedicineTaken(medicine.name)
        displayCheckmark()
    END IF
END FUNCTION


FUNCTION displayWrongLocation(medicine, requiredRooms)
    // Clear previous display
    clearDisplay()
    
    // Show location-based reminder
    printLine("📍 MEDICINE ALERT")
    printLine("─" * 20)
    printLine("Medicine: " + medicine.name)
    printLine("Time: " + medicine.time)
    printLine("─" * 20)
    printLine("📍 Go to: ")
    
    FOR EACH room IN requiredRooms:
        printLine("  • " + room)
    END FOR
    
    printLine("Then take your medication")
END FUNCTION


FUNCTION scanRoomBeacons(durationMs)
    detectedBeacons = []
    
    // Start BLE scan
    startBLEScan()
    
    // Scan for specified duration
    elapsedTime = 0
    WHILE elapsedTime < durationMs:
        IF beaconDetected():
            beacon = getDetectedBeacon()
            // Only look for room beacons (start with "ROOM:")
            IF beacon.name starts with "ROOM:":
                ADD beacon TO detectedBeacons
            END IF
        END IF
        
        elapsedTime += SCAN_INTERVAL
    END WHILE
    
    // Stop BLE scan
    stopBLEScan()
    
    RETURN detectedBeacons
END FUNCTION
```

### Key Logic Points
- **Location Detection**: Scan room beacons and match to room names
- **Time Matching**: Check current time against medicine schedule with grace period
- **Location-Aware Reminders**: Only remind if in correct room AND correct time
- **Reminder Tracking**: Don't remind multiple times about the same medicine per day
- **Wrong Location Handling**: Guide user to correct room rather than just alerting

### Configuration Constants
```
SCAN_DURATION = 3000           // 3 seconds per location scan
CHECK_INTERVAL = 60000         // Check medicines every 1 minute
GRACE_PERIOD_MINUTES = 5       // Allow 5-minute window for medicine time
SCAN_INTERVAL = 100            // BLE scan resolution
CONFIRM_TIMEOUT = 30000        // 30 seconds to confirm medicine taken
REMINDER_TONE = FREQUENCY_REMINDER  // 1000 Hz gentle beep
```

---

## Comparison Table

| Aspect | Device 1 (Door) | Device 2 (Wearable) |
|--------|-----------------|-------------------|
| **Purpose** | Item verification | Medicine reminders |
| **Beacons** | Item beacons | Room beacons |
| **Trigger** | Missing items | Time + Location match |
| **Scan Rate** | 30 seconds | 1 minute |
| **Alert Type** | Missing items list | Medicine + Location |
| **Storage** | Reminded today flag | None (reset daily) |

---

## BLE Beacon Naming Convention

### Item Beacons (Device 1)
Format: `ITEM:<MAC_ADDRESS>`
Example: `AA:BB:CC:11:22:33`

### Room Beacons (Device 2)
Format: `ROOM:<NUMBER>:<ROOM_NAME>`
Examples:
- `ROOM:01:BEDROOM`
- `ROOM:02:KITCHEN`
- `ROOM:03:LIVING_ROOM`

---

## Data Flow Diagram

```
┌─────────────────────────────────┐
│    Web App (Control Center)     │
│  ├─ Items with Beacons         │
│  ├─ Medicines with Rooms       │
│  └─ Room to Beacon Mappings    │
└────┬────────────────┬───────────┘
     │                │
     │ Bluetooth      │ Bluetooth
     │ JSON Data      │ JSON Data
     │                │
┌────▼────────────┐  ┌──▼─────────────────┐
│ Device 1 (Door) │  │ Device 2 (Wearable)│
│                 │  │                    │
│ 1. Get items    │  │ 1. Get medicines   │
│    for today    │  │    and rooms       │
│ 2. Scan item    │  │ 2. Scan room       │
│    beacons      │  │    beacons         │
│ 3. Compare &    │  │ 3. Get time        │
│    alert        │  │ 4. Match time +    │
│                 │  │    location        │
└─────────────────┘  │ 5. Alert when both │
                     │    conditions met  │
                     └────────────────────┘
```

---

## Implementation Tips

### For Device 1 (Door Monitor)
1. **BLE Scanning**: Continuous background scan for item beacons
2. **Alert Retention**: Keep alert visible for 30 seconds minimum
3. **Dismissal**: Add a "Got it!" button to clear alert
4. **Recovery**: If item appears mid-sequence, update display immediately

### For Device 2 (Wearable)
1. **Power Efficiency**: Use longer check intervals (1 minute) to save battery
2. **Room Persistence**: Cache detected room for 5-10 minutes to reduce scans
3. **Silent Location Hints**: Show room suggestion without sound if wrong location
4. **Time Flexibility**: Use grace period (±5 minutes) to catch users early/late

### Error Handling
Both devices should handle:
- **No data received**: Display "Waiting for configuration..."
- **Beacon not found**: Show "Beacon lost - reconfigure?" after timeout
- **Time sync issue**: Warn "Please sync device time"
- **Low battery**: Show warning at 20% battery level

---

## Next Steps

1. **Implement on Device 1**: Focus on item beacon scanning and missing item alerts
2. **Implement on Device 2**: Add RTC sync and location tracking
3. **Test Data Structure**: Verify JSON parsing matches these pseudo-codes
4. **User Testing**: Run through complete scenarios (morning routine, medicine time, etc.)
5. **Optimization**: Fine-tune scan durations and alert timings based on real-world performance

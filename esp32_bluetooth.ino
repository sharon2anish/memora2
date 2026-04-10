/*
 * CarryGo - ESP32 Bluetooth (BLE) Server Example
 * 
 * This is a complete example of how to set up an ESP32 to work
 * with the CarryGo Bluetooth web application.
 * 
 * What this does:
 * 1. Initializes BLE (Bluetooth Low Energy)
 * 2. Creates a BLE Service and Characteristic
 * 3. Makes ESP32 visible and connectable via BLE
 * 4. Listens for messages from the web app
 * 5. Triggers an action (LED blink) when alert is received
 * 
 * Requirements:
 * - ESP32 board (most include BLE)
 * - Arduino IDE with ESP32 board support
 * - Optional: LED on GPIO pin for visual feedback
 * 
 * Installation:
 * 1. Install "Arduino core for the ESP32" in Arduino IDE
 * 2. Select Board: "ESP32 Dev Module" (or your specific board)
 * 3. Upload this sketch to your ESP32
 * 4. Open Serial Monitor (115200 baud) to verify startup
 * 5. Connect from web app using BLE device search
 */

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

// ============================================
// LED Configuration
// ============================================
const int LED_PIN = 2;  // Built-in LED on GPIO2 (adjust for your ESP32)

// ============================================
// BLE Configuration
// ============================================
// Standard BLE UUIDs (you can also use custom ones if needed)
#define BLE_DEVICE_NAME "CarryGo"
#define SERVICE_UUID "180A"           // Device Information Service
#define CHARACTERISTIC_UUID "2A29"    // Manufacturer Name String

BLEServer *pServer = NULL;
BLECharacteristic *pCharacteristic = NULL;
bool deviceConnected = false;

// ============================================
// Server Callbacks (called when device connects/disconnects)
// ============================================
class ServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer *pServer) {
    deviceConnected = true;
    Serial.println("[BLE] ✓ Client connected!");
    
    // Visual feedback - LED on
    digitalWrite(LED_PIN, HIGH);
    delay(100);
    digitalWrite(LED_PIN, LOW);
  };

  void onDisconnect(BLEServer *pServer) {
    deviceConnected = false;
    Serial.println("[BLE] ✗ Client disconnected");
    Serial.println("[BLE] Waiting for new connection...");
  }
};

// ============================================
// Characteristic Callbacks (called when data is written)
// ============================================
class CharacteristicCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *pCharacteristic) {
    // Get the value written by the client
    std::string rxValue = pCharacteristic->getValue();
    
    if (rxValue.length() > 0) {
      Serial.print("[BLE] Received: ");
      
      // Print each character
      for (int i = 0; i < rxValue.length(); i++) {
        Serial.print(rxValue[i]);
      }
      Serial.println();
      
      // Check if ALERT_ITEM command was received
      if (rxValue.find("ALERT_ITEM") != std::string::npos) {
        Serial.println("[BLE] ✓ ALERT_ITEM command detected!");
        
        // Trigger action
        triggerAlert();
        
        // Send acknowledgment back to client
        pCharacteristic->setValue("ALERT_PROCESSED");
        pCharacteristic->notify();
      }
    }
  }
};

// ============================================
// Function: Initialize BLE
// ============================================
void setupBLE() {
  Serial.println("");
  Serial.println("Starting BLE initialization...");
  
  // Create BLE device with name
  BLEDevice::init(BLE_DEVICE_NAME);
  Serial.print("✓ BLE device created: ");
  Serial.println(BLE_DEVICE_NAME);
  
  // Create BLE server
  pServer = BLEDevice::createServer();
  pServer->setCallbacks(new ServerCallbacks());
  Serial.println("✓ BLE server created");
  
  // Create BLE service
  BLEService *pService = pServer->createService(BLEUUID(SERVICE_UUID));
  Serial.print("✓ BLE service created: ");
  Serial.println(SERVICE_UUID);
  
  // Create BLE characteristic (read/write)
  pCharacteristic = pService->createCharacteristic(
    BLEUUID(CHARACTERISTIC_UUID),
    BLECharacteristic::PROPERTY_READ |    // Allow reading
    BLECharacteristic::PROPERTY_WRITE |   // Allow writing
    BLECharacteristic::PROPERTY_NOTIFY    // Allow notifications
  );
  
  // Set callbacks
  pCharacteristic->setCallbacks(new CharacteristicCallbacks());
  
  // Add BLE2902 descriptor for notifications
  pCharacteristic->addDescriptor(new BLE2902());
  
  // Set initial value
  pCharacteristic->setValue("Ready");
  
  Serial.print("✓ Characteristic created: ");
  Serial.println(CHARACTERISTIC_UUID);
  
  // Start the service
  pService->start();
  Serial.println("✓ BLE service started");
  
  // Configure advertising
  BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(BLEUUID(SERVICE_UUID));
  pAdvertising->setScanResponse(true);
  pAdvertising->setMinPreferred(0x06);  // iOS requires minimum interval
  pAdvertising->setMinPreferred(0x12);
  
  // Start advertising
  BLEDevice::startAdvertising();
  Serial.println("✓ BLE advertising started");
  Serial.println("");
  Serial.println("Device is now discoverable via Bluetooth!");
  Serial.println("Look for: " BLE_DEVICE_NAME);
}

// ============================================
// Function: Trigger Alert Action
// ============================================
void triggerAlert() {
  // This is what happens when alert is received
  Serial.println("");
  Serial.println("╔══════════════════════════════════╗");
  Serial.println("║   ALERT TRIGGERED FROM WEB APP   ║");
  Serial.println("╚══════════════════════════════════╝");
  Serial.println("");
  
  // Blink LED 3 times quickly
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_PIN, HIGH);   // LED ON
    delay(200);
    digitalWrite(LED_PIN, LOW);    // LED OFF
    delay(200);
  }
  
  // You can add more actions here:
  // - digitalWrite(BUZZER_PIN, HIGH) - sound buzzer
  // - analogWrite(PWM_PIN, 255) - control motor speed
  // - etc.
}

// ============================================
// Function: Send data to app (if connected)
// ============================================
void sendToApp(const char* message) {
  if (deviceConnected && pCharacteristic != NULL) {
    pCharacteristic->setValue(message);
    pCharacteristic->notify();
    Serial.print("[BLE] Sent to app: ");
    Serial.println(message);
  }
}

// ============================================
// Arduino Setup Function (runs once on startup)
// ============================================
void setup() {
  // Initialize Serial (for debugging)
  Serial.begin(115200);
  delay(2000);  // Wait for serial to be ready
  
  Serial.println("");
  Serial.println("╔════════════════════════════════╗");
  Serial.println("║  CarryGo - ESP32 BLE Server    ║");
  Serial.println("╚════════════════════════════════╝");
  
  // Initialize LED pin
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);  // LED off initially
  Serial.print("✓ LED initialized on GPIO ");
  Serial.println(LED_PIN);
  
  // Initialize BLE
  setupBLE();
  
  // Quick startup signal
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(50);
    digitalWrite(LED_PIN, LOW);
    delay(50);
  }
  
  Serial.println("Ready! Waiting for BLE connection...");
}

// ============================================
// Arduino Loop Function (runs continuously)
// ============================================
void loop() {
  // Connection check every 2 seconds
  static unsigned long lastCheck = 0;
  unsigned long now = millis();
  
  if (now - lastCheck >= 2000) {
    lastCheck = now;
    
    if (deviceConnected) {
      Serial.println("[LOOP] Connected device is active");
    } else {
      // Not connected - optionally restart advertising
      // BLEDevice::deinit();
      // BLEDevice::init(BLE_DEVICE_NAME);
      // BLEDevice::startAdvertising();
    }
  }
  
  delay(10);  // Yield to watchdog
}

// ============================================
// Optional: Custom Service UUID
// ============================================
/*
If you want to use your own custom UUIDs:

1. Generate UUIDs online (uuidgenerator.net)
2. Replace in code:
   #define SERVICE_UUID "12345678-1234-1234-1234-123456789012"
   #define CHARACTERISTIC_UUID "87654321-4321-4321-4321-210987654321"

3. Update web app to use your custom UUIDs in the JavaScript
*/

// ============================================
// Troubleshooting Guide
// ============================================
/*
Q: I see garbage text in Serial Monitor
A: Change baud rate to 115200 (bottom right of Serial Monitor)

Q: BLE device is not showing up
A:
  1. Check Bluetooth is enabled on your device (phone/computer)
  2. Check ESP32 antenna is properly attached
  3. Check board is not disabled (reboot by unplugging/replugging)
  4. Look for device named: CarryGo

Q: Can connect but keep disconnecting
A:
  1. Check power supply is stable
  2. Check antenna connection
  3. Try different UUIDs (some conflict with reserved values)
  4. Check no other BLE devices are interfering

Q: Receiving but not sending
A:
  1. Make sure PROPERTY_NOTIFY is set in characteristic
  2. Check if BLE2902 descriptor was added
  3. Call pCharacteristic->notify() after setValue()

Q: How do I find BLE address?
A: It's printed in Serial Monitor after startup
   Format: "XX:XX:XX:XX:XX:XX"

Q: Can I use both WiFi and BLE at same time?
A: Yes! Uncomment WiFi code and use both SetupWiFi() and SetupBLE()
   But note: Simultaneous WiFi+BLE can reduce range/performance

Q: How to send continuous data?
A:
  Use a timer in loop():
  if (deviceConnected && time_to_send) {
    char buffer[50];
    sprintf(buffer, "Temperature: %.1f", tempReading);
    pCharacteristic->setValue(buffer);
    pCharacteristic->notify();
  }
*/

// ============================================
// Advanced: Combined BLE + WiFi Server
// ============================================
/*
To use both Bluetooth and WiFi:

1. Add WiFi headers: #include <WiFi.h>
2. Add to setup(): setupWiFi();
3. Add to loop(): server.handleClient();
4. Implement WiFi functions separately

Note: Performance may be reduced running both simultaneously.
      BLE range typically reduced significantly with WiFi active.
*/

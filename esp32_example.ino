/*
 * CarryGo - ESP32 WiFi Server Example
 * 
 * This is a complete example of how to set up an ESP32 to work
 * with the CarryGo WiFi web application.
 * 
 * What this does:
 * 1. Connects to WiFi network
 * 2. Starts a web server on port 80
 * 3. Listens for /status and /alert requests
 * 4. Triggers an action (LED blink) when alert is received
 * 
 * Requirements:
 * - ESP32 board
 * - WiFi network credentials
 * - Optional: LED on GPIO pin for visual feedback
 * 
 * Installation:
 * 1. Install "Arduino core for the ESP32" in Arduino IDE
 * 2. Select Board: "ESP32 Dev Module" (or your specific board)
 * 3. Update SSID and PASSWORD below
 * 4. Upload to your ESP32
 * 5. Open Serial Monitor (115200 baud) to see IP address
 */

#include <WiFi.h>
#include <WebServer.h>

// ============================================
// WiFi Configuration
// ============================================
const char* ssid = "YOUR_WIFI_SSID";           // Change this
const char* password = "YOUR_WIFI_PASSWORD";   // Change this

// ============================================
// LED Configuration
// ============================================
const int LED_PIN = 2;  // Built-in LED on GPIO2 (adjust for your ESP32)

// ============================================
// Web Server Setup
// ============================================
WebServer server(80);  // Creates server on port 80

// ============================================
// Function: Send HTTP Status Response
// ============================================
void handleStatus() {
  // Called when web app requests: GET /status
  String jsonResponse = "{";
  jsonResponse += "\"status\":\"online\",";
  jsonResponse += "\"ip\":\"" + WiFi.localIP().toString() + "\",";
  jsonResponse += "\"uptime\":" + String(millis() / 1000) + ",";
  jsonResponse += "\"device\":\"CarryGo-ESP32\"";
  jsonResponse += "}";
  
  // Send JSON response
  server.send(200, "application/json", jsonResponse);
  
  Serial.println("[STATUS] Web app checked device status");
}

// ============================================
// Function: Handle Alert Request
// ============================================
void handleAlert() {
  // Called when web app requests: POST /alert
  
  if (server.method() == HTTP_POST) {
    // Get the request body (contains JSON)
    String body = server.arg("plain");
    Serial.print("[ALERT] Received request: ");
    Serial.println(body);
    
    // Check if it contains our alert command
    if (body.indexOf("ALERT_ITEM") != -1) {
      Serial.println("[ALERT] ✓ ALERT_ITEM command detected!");
      
      // Trigger action - blink LED
      triggerAlert();
      
      // Send success response
      String response = "{\"message\":\"Alert triggered successfully\"}";
      server.send(200, "application/json", response);
    } else {
      Serial.println("[ALERT] Unknown command");
      server.send(400, "application/json", 
                 "{\"error\":\"Invalid command\"}");
    }
  } 
  else {
    // Not a POST request
    server.send(405, "application/json", 
               "{\"error\":\"Method not allowed\"}");
  }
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
  // - Serial.print("TRIGGER_DEVICE") - send to other device
  // - etc.
}

// ============================================
// WiFi Connection Function
// ============================================
void setupWiFi() {
  Serial.println("");
  Serial.println("Starting WiFi connection...");
  Serial.print("Connecting to: ");
  Serial.println(ssid);
  
  // Connect to WiFi
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  // Wait for connection with timeout
  int timeout = 20;  // 20 attempts
  while (WiFi.status() != WL_CONNECTED && timeout > 0) {
    delay(500);
    Serial.print(".");
    timeout--;
  }
  
  Serial.println("");
  
  if (WiFi.status() == WL_CONNECTED) {
    // Connected successfully
    Serial.println("✓ WiFi connected!");
    Serial.print("IP address: ");
    Serial.println(WiFi.localIP());
  } 
  else {
    // Connection failed
    Serial.println("✗ Failed to connect to WiFi");
    Serial.println("Please check:");
    Serial.println("  - SSID is correct");
    Serial.println("  - Password is correct");
    Serial.println("  - WiFi network is available");
  }
}

// ============================================
// Web Server Setup Function
// ============================================
void setupWebServer() {
  // Define routes (endpoints)
  server.on("/status", handleStatus);  // GET /status
  server.on("/alert", handleAlert);    // POST /alert
  
  // Start the server
  server.begin();
  
  Serial.println("✓ Web server started on port 80");
  Serial.println("");
  Serial.println("Available endpoints:");
  Serial.println("  GET  /status  - Check device status");
  Serial.println("  POST /alert   - Trigger alert action");
  Serial.println("");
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
  Serial.println("║   CarryGo - ESP32 WiFi Server  ║");
  Serial.println("╚════════════════════════════════╝");
  
  // Initialize LED pin
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);  // LED off initially
  Serial.print("✓ LED initialized on GPIO ");
  Serial.println(LED_PIN);
  
  // Connect to WiFi
  setupWiFi();
  
  // Start web server
  setupWebServer();
  
  // Quick startup signal
  for (int i = 0; i < 2; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(100);
    digitalWrite(LED_PIN, LOW);
    delay(100);
  }
  
  Serial.println("Ready! Waiting for web app to connect...");
}

// ============================================
// Arduino Loop Function (runs continuously)
// ============================================
void loop() {
  // Handle incoming web requests
  server.handleClient();
  
  // Main loop runs ~1000 times per second
  delay(1);
}

// ============================================
// Optional: Add this if you have buttons
// ============================================
/*
const int BUTTON_PIN = 4;
bool lastButtonState = HIGH;

void checkButton() {
  bool buttonState = digitalRead(BUTTON_PIN);
  
  // Detect button press (HIGH to LOW transition)
  if (lastButtonState == HIGH && buttonState == LOW) {
    Serial.println("[BUTTON] Manual alert triggered!");
    triggerAlert();
  }
  
  lastButtonState = buttonState;
}

// Add this to setup():
// pinMode(BUTTON_PIN, INPUT_PULLUP);

// Add this to loop():
// checkButton();
*/

// ============================================
// Troubleshooting Guide
// ============================================
/*
Q: I see garbage text in Serial Monitor
A: Change baud rate to 115200 (bottom right of Serial Monitor)

Q: It can't connect to WiFi
A: 
  1. Check SSID and password are correct (case sensitive!)
  2. Check WiFi network is 2.4GHz (not 5GHz)
  3. Check ESP32 antenna is properly attached
  4. Check WiFi is not using WPA3 (use WPA2)

Q: Web app can't find the device
A:
  1. Check ESP32 IP address in Serial Monitor
  2. Check your computer is on SAME WiFi network
  3. Check firewall isn't blocking port 80
  4. Make sure /alert endpoint URL is correct

Q: Alert doesn't trigger
A:
  1. Check Serial Monitor shows "[ALERT] ✓ ALERT_ITEM command detected!"
  2. Check LED is connected correctly (anode to GPIO2, cathode to GND)
  3. Check LED isn't burned out (test with simple digitalWrite)

Q: How do I find my ESP32's IP?
A: Open Serial Monitor after upload - it prints at startup
   Format: "IP address: 192.168.X.X"

Q: Can I use a different WiFi network?
A: Yes! Just update ssid and password at the top, then re-upload
*/

# Quick Setup Guide - CarryGo Demo

## 🚀 Pre-Demo Checklist

- [ ] ESP32 is powered on
- [ ] ESP32 is connected to WiFi (if using WiFi version)
- [ ] Have ESP32 IP address written down
- [ ] Test connection before presenting
- [ ] Browser is open and ready (Chrome/Edge works best)

---

## 🎯 For Presentation Day

### Step 1: Find Your ESP32's IP Address

**Using Arduino IDE Serial Monitor:**
```
Open Serial Monitor → Set baud rate to 115200
Look for output: "My IP is 192.168.1.XXX"
```

**Using WiFi Router:**
- Log into your router settings
- Look for "Connected Devices" 
- Find ESP32 in the list and note the IP

### Step 2: Before Presenting

1. Open `index-wifi.html` in your browser (recommended for demos)
2. Enter the ESP32 IP address
3. Click "Connect Device" 
4. Verify you see "Connected ✓" status
5. Test "Send Alert" once to confirm signal is received

### Step 3: During the Demo

1. **Show the connection process:**
   - Explain what IP address is
   - Show entering it and clicking Connect
   - Point out the status change to "Connected ✓"

2. **Trigger the alert:**
   - Click "Send Alert" button
   - Point to the log showing the message was sent
   - Point to your hardware (LED lighting up, buzzer sounding, etc.)
   - Show in the log: "✓ ESP32 received alert signal"

3. **Highlight the communication:**
   - Show the timestamps in the log
   - Explain that each message is timestamped
   - Demonstrate multiple times for consistency

---

## 🔌 Running on Different Platforms

### Desktop (Windows/Mac/Linux)
- Just open the HTML file in any browser
- WiFi version works best

### Laptop
- Make sure WiFi is enabled
- Same WiFi network as ESP32
- Position ESP32 close to laptop for better signal

### Smartphone/Tablet
- Open HTML file in mobile browser
- Must be on same WiFi network
- Portrait mode might look better - adjust if needed

---

## 🛠️ If Connection Fails

### WiFi Version Not Connecting?

**Check this first:**
```
1. Is ESP32 powered on? (Check LED)
2. Is WiFi enabled on your computer? (Top-right icon)
3. Are you on the SAME wireless network as ESP32?
4. Is the IP address correct? (Check serial output)
5. Is there a firewall blocking? (Try disabling temporarily)
```

**Quick fix:**
```
1. Power cycle ESP32 (turn off, wait 5 sec, turn on)
2. Restart your router
3. Use a different browser
4. Try on a different computer/phone
```

### Bluetooth Version Not Connecting?

**Check this first:**
```
1. Is Bluetooth enabled on your device?
2. Is the browser supported? (Chrome/Edge/Safari - not Firefox)
3. Is ESP32 advertising correctly?
4. Have you paired the device in OS settings?
```

---

## 💾 File Locations & Running

### Option A: Double-click HTML File
- Just double-click `index-wifi.html`
- Opens in default browser
- Works immediately

### Option B: Drag to Browser
- Drag `index-wifi.html` to your browser window
- Or use "File → Open"

### Option C: Local Server (Recommended for Security)
**Using Python (if installed):**
```bash
# Navigate to folder with HTML files
cd d:\webapp

# Python 3.x
python -m http.server 8000

# Then open: http://localhost:8000
```

**Using Node.js (if installed):**
```bash
npm install -g http-server
http-server .
```

---

## 📊 What Each Button Does

| Button | Action |
|--------|--------|
| **Connect Device** | Finds and connects to ESP32 |
| **Send Alert** | Sends "ALERT_ITEM" command |
| **Disconnect** | Closes connection (appears after connecting) |

---

## 📝 Log Color Meanings

- 🟢 **Green**: Command received by ESP32
- 🔵 **Blue**: Status updates or connection info
- 🟢 **Cyan**: Status messages
- 🔴 **Red**: Errors

---

## 🔄 Demo Script Example

```
"Good morning! I'm demonstrating the CarryGo system - 
a web application that communicates with our ESP32 hardware.

This is the web interface. Here we enter the IP address 
of our ESP32 device. [Enter IP]

Now I'll click Connect to establish communication...
[Click Connect]

See how it shows 'Connected' with a green checkmark?
That means our website is successfully talking to the hardware.

Now, the main feature - when I click 'Send Alert'...
[Click Send Alert]

The web app sends a signal to the ESP32, which then 
triggers our hardware - notice the [LED/buzzer/etc].

As you can see in the log, every message is timestamped 
and we can verify exactly when the signal was sent and received.

This demonstrates real hardware-software integration!"
```

---

## 🎥 Camera Tips for Recording Demo

- **Show the screen** clearly - use screen share or screen recording
- **Point to the status badge** to show connection state
- **Scroll the log** to show messages being sent
- **Show your hardware** reacting to the alert
- **Explain each step** for non-technical people


---

## 🆘 Emergency Troubleshooting

**Nothing is working - quick restart:**
1. Close the web browser
2. Turn off the ESP32 (wait 5 seconds)
3. Turn on the ESP32 (wait for boot - 2-3 seconds)
4. Open `index-wifi.html` again
5. Try connecting again

**Still not working - use previous version:**
- Have a backup setup or recording ready
- Shows the demo working before presenting
- Explains what happens in real-world use

---

## 📞 Help Resources

**For Bluetooth issues:**
- Check: https://caniuse.com/web-bluetooth
- Open browser DevTools (F12) → Console for error messages

**For WiFi issues:**
- Check ESP32 is actually connected to WiFi
- Run `ipconfig` (Windows) or `ifconfig` (Mac/Linux) to see your network
- Log into router to see connected devices

**For ESP32 code issues:**
- Check Arduino Serial Monitor for error messages
- Verify baud rate is 115200
- Pull latest ESP32 board definitions

---

**Good luck with your demo! 🎓**

/* ============================================
   CarryGo Control Panel - JavaScript
   ============================================ */

// ============================================
// GLOBAL VARIABLES
// ============================================

// Multi-device support: Store both device connections separately
let devices = {
    1: {
        connected: false,
        bluetoothDevice: null,
        gattServer: null,
        gattCharacteristic: null,
        label: 'Wearable Device'
    },
    2: {
        connected: false,
        bluetoothDevice: null,
        gattServer: null,
        gattCharacteristic: null,
        label: 'Door Device'
    }
};

// Bluetooth UUIDs - Configure these for your ESP32
const BLE_SERVICE_UUID = '12345678-1234-1234-1234-1234567890ab';
const BLE_CHAR_UUID = 'abcd1234-5678-1234-5678-abcdef123456';

// Local storage keys
const STORAGE_ITEMS_KEY = 'carrygoItems';
const STORAGE_REMINDERS_KEY = 'carrygoReminders';
const STORAGE_ROOM_BEACONS_KEY = 'carrygoRoomBeacons';

// ============================================
// TAB NAVIGATION FUNCTIONALITY
// ============================================

/**
 * Initialize tab navigation
 * Sets up click handlers for all tab buttons
 */
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
}

/**
 * Switch to a specific tab
 * @param {string} tabName - The tab to switch to (device, items, beacon)
 */
function switchTab(tabName) {
    // Hide all tab content
    const allContents = document.querySelectorAll('.tab-content');
    allContents.forEach(content => {
        content.classList.remove('active');
    });

    // Remove active class from all buttons
    const allButtons = document.querySelectorAll('.tab-btn');
    allButtons.forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab content
    const selectedContent = document.getElementById(tabName);
    if (selectedContent) {
        selectedContent.classList.add('active');
    }

    // Highlight selected button
    const selectedButton = document.querySelector(`[data-tab="${tabName}"]`);
    if (selectedButton) {
        selectedButton.classList.add('active');
    }
}

// ============================================
// DEVICE CONNECTION FUNCTIONS
// ============================================

/**
 * Connect to ESP32 device via Bluetooth (Web Bluetooth API)
 * Supports multi-device connection (Device 1 and 2)
 * @param {number} deviceId - Device number (1 or 2)
 */
async function connectDevice(deviceId) {
    try {
        log(`🔌 Searching for Device ${deviceId} Bluetooth device...`, 'status');

        // Request BLE device - will show browser's device picker dialog
        const bluetoothDevice = await navigator.bluetooth.requestDevice({
            filters: [
                { namePrefix: 'ESP32' },
                { namePrefix: 'CarryGo' }
            ],
            optionalServices: [BLE_SERVICE_UUID]
        });

        log(`✅ Device ${deviceId} found: ${bluetoothDevice.name}`, 'received');
        
        // Listen for disconnection events
        bluetoothDevice.addEventListener('gattserverdisconnected', () => onDeviceDisconnected(deviceId));

        // Connect to GATT server
        log(`🔌 Device ${deviceId}: Connecting to Bluetooth server...`, 'status');
        const gattServer = await bluetoothDevice.gatt.connect();
        log(`✅ Device ${deviceId}: Connected to GATT server`, 'received');

        // Get the service
        log(`📡 Device ${deviceId}: Accessing BLE service...`, 'status');
        const service = await gattServer.getPrimaryService(BLE_SERVICE_UUID);
        log(`✅ Device ${deviceId}: Service accessible`, 'received');

        // Get the characteristic
        log(`📡 Device ${deviceId}: Accessing BLE characteristic...`, 'status');
        const gattCharacteristic = await service.getCharacteristic(BLE_CHAR_UUID);
        log(`✅ Device ${deviceId}: Characteristic accessible`, 'received');

        // Store connection info for this device
        devices[deviceId].connected = true;
        devices[deviceId].bluetoothDevice = bluetoothDevice;
        devices[deviceId].gattServer = gattServer;
        devices[deviceId].gattCharacteristic = gattCharacteristic;

        // Update UI
        updateConnectionStatus(deviceId, true);
        log(`✅ Device ${deviceId} Connected via Bluetooth!`, 'status');

    } catch (error) {
        if (error.name === 'NotFoundError') {
            log(`❌ Device ${deviceId}: No device selected`, 'error');
        } else if (error.name === 'NotSupportedError') {
            log('❌ Web Bluetooth API not supported in this browser', 'error');
            log('💡 Use Google Chrome, Edge, or Safari on iOS', 'error');
        } else {
            log(`❌ Device ${deviceId} connection failed: ${error.message}`, 'error');
        }
        console.error(`Device ${deviceId} Connection error:`, error);
        devices[deviceId].connected = false;
        updateConnectionStatus(deviceId, false);
    }
}

/**
 * Disconnect from the Bluetooth device
 * @param {number} deviceId - Device number (1 or 2)
 */
function disconnectDevice(deviceId) {
    const device = devices[deviceId];
    
    if (device.bluetoothDevice && device.bluetoothDevice.gatt.connected) {
        device.bluetoothDevice.gatt.disconnect();
        log(`🔌 Disconnecting Device ${deviceId}...`, 'status');
    }
    
    device.connected = false;
    device.bluetoothDevice = null;
    device.gattServer = null;
    device.gattCharacteristic = null;
    updateConnectionStatus(deviceId, false);
    log(`Disconnected Device ${deviceId}`, 'status');
}

/**
 * Synchronize and send all collected data to both connected devices
 * Sends Items, Medicines, and Beacon mappings as structured JSON
 */
async function sendToWearable() {
    if (!devices[1].connected) {
        log('❌ Wearable Device (Device 1) not connected', 'error');
        return;
    }

    try {
        console.log('Sending to Wearable:');
        log('📤 Preparing reminder data for Wearable Device...', 'status');

        // Gather reminders and room beacons
        const remindersRaw = getRemindersFromStorage();
        const roomBeaconsRaw = getRoomBeaconsFromStorage();

        // Transform reminders
        const reminders = remindersRaw.map(reminder => ({
            name: reminder.name,
            time: reminder.time,
            enabled: reminder.enabled,
            location: reminder.location || null
        }));

        // Transform room beacons
        const rooms = roomBeaconsRaw.map(beacon => ({
            mac: beacon.mac,
            location: beacon.location
        }));

        // Build JSON structure for wearable
        const wearableData = {
            timestamp: new Date().toISOString(),
            reminders: reminders,
            rooms: rooms
        };

        // Convert to JSON string
        const jsonData = JSON.stringify(wearableData);
        log(`📦 Wearable data prepared: ${jsonData.length} bytes`, 'status');
        log(`   - Reminders: ${reminders.length}`, 'status');
        log(`   - Room Beacons: ${rooms.length}`, 'status');

        // Send to Device 1 (Wearable Device)
        try {
            log('📤 Sending data to Wearable Device...', 'sent');
            const encoder = new TextEncoder();
            const data = encoder.encode(jsonData);
            await devices[1].gattCharacteristic.writeValue(data);
            console.log('Sending to Wearable:', jsonData);
            log('✅ Data sent to Wearable Device successfully', 'received');
            log('   → Wearable will detect rooms and trigger reminders', 'status');
        } catch (error) {
            log(`❌ Wearable Device send failed: ${error.message}`, 'error');
        }

    } catch (error) {
        log(`❌ Wearable send failed: ${error.message}`, 'error');
        console.error('Wearable send error:', error);
    }
}

/**
 * Send items data to Door Device (Device 2)
 * Sends MY DAILY THINGS tab data
 */
async function sendToDoorDevice() {
    if (!devices[2].connected) {
        log('❌ Door Device (Device 2) not connected', 'error');
        return;
    }

    try {
        console.log('Sending to Door Device:');
        log('📤 Preparing items data for Door Device...', 'status');

        // Gather items
        const itemsRaw = getItemsFromStorage();

        // Get today's day
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const today = days[new Date().getDay()];

        // Transform items with all fields
        const items = itemsRaw.map(item => ({
            name: item.itemName,
            manufacturerHex: item.manufacturerHex,
            days: item.days,
            startHour: item.startHour,
            endHour: item.endHour,
            enabled: item.enabled
        }));

        // Build JSON structure for door device
        const doorData = {
            timestamp: new Date().toISOString(),
            day: today,
            items: items
        };

        // Convert to JSON string
        const jsonData = JSON.stringify(doorData);
        log(`📦 Door device data prepared: ${jsonData.length} bytes`, 'status');
        log(`   - Items: ${items.length}`, 'status');

        // Send to Device 2 (Door Device)
        try {
            log('📤 Sending data to Door Device...', 'sent');
            const encoder = new TextEncoder();
            const data = encoder.encode(jsonData);
            await devices[2].gattCharacteristic.writeValue(data);
            console.log('Sending to Door Device:', jsonData);
            log('✅ Data sent to Door Device successfully', 'received');
            log('   → Door device will check for missing items', 'status');
        } catch (error) {
            log(`❌ Door Device send failed: ${error.message}`, 'error');
        }

    } catch (error) {
        log(`❌ Door device send failed: ${error.message}`, 'error');
        console.error('Door device send error:', error);
    }
}

/**
 * Handle device disconnection event
 * Called when Bluetooth device is disconnected
 * @param {number} deviceId - Device number (1 or 2)
 */
function onDeviceDisconnected(deviceId) {
    log(`⚠️ Device ${deviceId}: Bluetooth disconnected`, 'error');
    
    const device = devices[deviceId];
    device.connected = false;
    device.bluetoothDevice = null;
    device.gattServer = null;
    device.gattCharacteristic = null;
    
    updateConnectionStatus(deviceId, false);
}

/**
 * Update the connection status display for a specific device
 * @param {number} deviceId - Device number (1 or 2)
 * @param {boolean} connected - True if connected, false otherwise
 */
function updateConnectionStatus(deviceId, connected) {
    const badge = document.getElementById(`statusBadge${deviceId}`);
    const connectBtn = document.getElementById(`connectBtn${deviceId}`);
    const disconnectBtn = document.getElementById(`disconnectBtn${deviceId}`);

    if (connected) {
        badge.textContent = 'Connected ✓';
        badge.classList.remove('disconnected');
        badge.classList.add('connected');
        connectBtn.style.display = 'none';
        disconnectBtn.style.display = 'block';
    } else {
        badge.textContent = 'Not Connected';
        badge.classList.remove('connected');
        badge.classList.add('disconnected');
        connectBtn.style.display = 'block';
        disconnectBtn.style.display = 'none';
    }
}

// ============================================
// LOGGING FUNCTION
// ============================================

/**
 * Log a message to the communication log
 * @param {string} message - The message to log
 * @param {string} type - Type of message (sent, received, status, error)
 */
function log(message, type = 'status') {
    const logOutput = document.getElementById('logOutput');
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    
    // Add timestamp
    const timestamp = new Date().toLocaleTimeString();
    entry.textContent = `[${timestamp}] ${message}`;
    
    logOutput.appendChild(entry);
    
    // Auto-scroll to bottom
    logOutput.scrollTop = logOutput.scrollHeight;
}

/**
 * Clear all messages from the communication log
 */
function clearLog() {
    const logOutput = document.getElementById('logOutput');
    logOutput.innerHTML = '';
    log('Log cleared', 'status');
}

// ============================================
// ITEMS & DAYS FUNCTIONALITY
// ============================================

/**
 * Add a new item with selected days, BLE hex, and time range
 * Stores in browser localStorage
 */
function addItem() {
    const itemName = document.getElementById('itemName').value.trim();
    const bleHex = document.getElementById('bleManufacturerHex').value.trim();
    const dayCheckboxes = document.querySelectorAll('.day-checkbox:checked');
    const days = Array.from(dayCheckboxes).map(cb => cb.value);
    const startHour = document.getElementById('startHour').value.trim();
    const endHour = document.getElementById('endHour').value.trim();

    // Validation
    if (!itemName) {
        alert('Please enter an item name');
        return;
    }

    if (!bleHex) {
        alert('Please enter BLE Manufacturer HEX');
        return;
    }

    if (days.length === 0) {
        alert('Please select at least one day');
        return;
    }

    if (startHour === '' || endHour === '') {
        alert('Please enter both start and end hours');
        return;
    }

    const startHourNum = parseInt(startHour);
    const endHourNum = parseInt(endHour);

    if (startHourNum < 0 || startHourNum > 23 || endHourNum < 0 || endHourNum > 23) {
        alert('Hours must be between 0 and 23');
        return;
    }

    // Create item object with all fields
    const item = {
        id: Date.now(), // Unique ID using timestamp
        itemName: itemName,
        manufacturerHex: bleHex,
        days: days,
        startHour: startHourNum,
        endHour: endHourNum,
        enabled: true
    };

    // Get existing items from localStorage
    let items = getItemsFromStorage();

    // Add new item
    items.push(item);

    // Save to localStorage
    saveItemsToStorage(items);

    // Clear form
    document.getElementById('itemName').value = '';
    document.getElementById('bleManufacturerHex').value = '';
    document.getElementById('startHour').value = '';
    document.getElementById('endHour').value = '';
    document.querySelectorAll('.day-checkbox').forEach(cb => cb.checked = false);

    // Refresh display
    renderItems();
    
    // Auto-sync to door device
    sendToDoorDevice();
}

/**
 * Delete an item by ID
 * @param {number} id - The item ID to delete
 */
function deleteItem(id) {
    if (!confirm('Are you sure you want to delete this item?')) {
        return;
    }

    let items = getItemsFromStorage();
    items = items.filter(item => item.id !== id);
    saveItemsToStorage(items);
    renderItems();
    
    // Auto-sync to door device
    sendToDoorDevice();
}

/**
 * Toggle item enabled/disabled state
 * @param {number} id - The item ID to toggle
 */
function toggleItem(id) {
    let items = getItemsFromStorage();
    const item = items.find(i => i.id === id);
    if (item) {
        item.enabled = !item.enabled;
        saveItemsToStorage(items);
        renderItems();
        
        // Auto-sync to door device
        sendToDoorDevice();
    }
}

/**
 * Get all items from browser localStorage
 * @returns {Array} Array of item objects
 */
function getItemsFromStorage() {
    const stored = localStorage.getItem(STORAGE_ITEMS_KEY);
    return stored ? JSON.parse(stored) : [];
}

/**
 * Save items to browser localStorage
 * @param {Array} items - Array of item objects to save
 */
function saveItemsToStorage(items) {
    localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(items));
}

/**
 * Render all items in the items list display
 */
function renderItems() {
    const itemsList = document.getElementById('itemsList');
    const items = getItemsFromStorage();

    // Handle empty state
    if (items.length === 0) {
        itemsList.innerHTML = '<p class="empty-message">No items added yet. Add one above!</p>';
        return;
    }

    // Clear and rebuild list
    itemsList.innerHTML = '';

    items.forEach(item => {
        // Create card element
        const card = document.createElement('div');
        card.className = 'item-card';

        // Build days badges
        const daysBadges = item.days
            .map(day => `<span class="day-badge">${day}</span>`)
            .join('');

        // Build HTML with all fields
        card.innerHTML = `
            <div class="item-info">
                <div class="item-name">${escapeHtml(item.itemName)}</div>
                <div class="item-hex">HEX: ${escapeHtml(item.manufacturerHex || 'N/A')}</div>
                <div class="item-days">${daysBadges}</div>
                <div class="item-time">⏰ ${item.startHour || 0}:00 - ${item.endHour || 23}:00</div>
            </div>
            <div class="item-actions">
                <button class="btn btn-toggle ${!item.enabled ? 'off' : ''}" 
                        onclick="toggleItem(${item.id})">
                    ${item.enabled ? 'Enabled' : 'Disabled'}
                </button>
                <button class="btn btn-delete" onclick="deleteItem(${item.id})">
                    Delete
                </button>
            </div>
        `;

        itemsList.appendChild(card);
    });
}

// ============================================
// BEACON MAPPING FUNCTIONALITY
// ============================================

/**
 * Add a new beacon mapping
 * Stores in browser localStorage
 */
function addBeacon() {
    const beaconID = document.getElementById('beaconID').value.trim();
    const beaconItem = document.getElementById('beaconItem').value.trim();

    // Validation
    if (!beaconID) {
        alert('Please enter a BLE Beacon ID');
        return;
    }

    if (!beaconItem) {
        alert('Please enter an item name');
        return;
    }

    // Create beacon mapping object
    const beacon = {
        id: Date.now(), // Unique ID
        beaconID: beaconID,
        itemName: beaconItem
    };

    // Get existing beacons
    let beacons = getBeaconsFromStorage();

    // Add new beacon
    beacons.push(beacon);

    // Save to localStorage
    saveBeaconsToStorage(beacons);

    // Clear form
    document.getElementById('beaconID').value = '';
    document.getElementById('beaconItem').value = '';

    // Refresh display
    renderBeacons();
}

/**
 * Delete a beacon mapping by ID
 * @param {number} id - The beacon ID to delete
 */
function deleteBeacon(id) {
    if (!confirm('Are you sure you want to delete this beacon mapping?')) {
        return;
    }

    let beacons = getBeaconsFromStorage();
    beacons = beacons.filter(beacon => beacon.id !== id);
    saveBeaconsToStorage(beacons);
    renderBeacons();
}

/**
 * Get all beacon mappings from localStorage
 * @returns {Array} Array of beacon objects
 */
function getBeaconsFromStorage() {
    const stored = localStorage.getItem(STORAGE_BEACONS_KEY);
    return stored ? JSON.parse(stored) : [];
}

/**
 * Save beacon mappings to localStorage
 * @param {Array} beacons - Array of beacon objects to save
 */
function saveBeaconsToStorage(beacons) {
    localStorage.setItem(STORAGE_BEACONS_KEY, JSON.stringify(beacons));
}

/**
 * Render all beacon mappings in the beacon list display
 */
function renderBeacons() {
    const beaconList = document.getElementById('beaconList');
    const beacons = getBeaconsFromStorage();

    // Handle empty state
    if (beacons.length === 0) {
        beaconList.innerHTML = '<p class="empty-message">No beacon mappings yet. Add one above!</p>';
        return;
    }

    // Clear and rebuild list
    beaconList.innerHTML = '';

    beacons.forEach(beacon => {
        // Create beacon card
        const card = document.createElement('div');
        card.className = 'beacon-card';

        card.innerHTML = `
            <div class="beacon-info">
                <div class="beacon-item-name">${escapeHtml(beacon.itemName)}</div>
                <div class="beacon-id">UUID: ${escapeHtml(beacon.beaconID)}</div>
            </div>
            <div class="beacon-actions">
                <button class="btn btn-delete" onclick="deleteBeacon(${beacon.id})">
                    Delete
                </button>
            </div>
        `;

        beaconList.appendChild(card);
    });
}

// ============================================
// REMINDERS FUNCTIONALITY (MEMORA ASSIST)
// ============================================

/**
 * Add a new reminder with time
 * Stores in browser localStorage
 */
function addReminder() {
    const reminderName = document.getElementById('reminderName').value.trim();
    const reminderTime = document.getElementById('reminderTime').value;

    // Validation
    if (!reminderName) {
        alert('Please enter a reminder name');
        return;
    }

    if (!reminderTime) {
        alert('Please select a time');
        return;
    }

    // Create reminder object
    const reminder = {
        id: Date.now(), // Unique ID using timestamp
        name: reminderName,
        time: reminderTime,
        enabled: true
    };

    // Get existing reminders from localStorage
    let reminders = getRemindersFromStorage();

    // Add new reminder
    reminders.push(reminder);

    // Save to localStorage
    saveRemindersToStorage(reminders);

    // Clear form
    document.getElementById('reminderName').value = '';
    document.getElementById('reminderTime').value = '';

    // Refresh display
    renderReminders();
    
    // Auto-sync to wearable
    sendToWearable();
}

/**
 * Delete a reminder by ID
 * @param {number} id - The reminder ID to delete
 */
function deleteReminder(id) {
    if (!confirm('Are you sure you want to delete this reminder?')) {
        return;
    }

    let reminders = getRemindersFromStorage();
    reminders = reminders.filter(reminder => reminder.id !== id);
    saveRemindersToStorage(reminders);
    renderReminders();
    
    // Auto-sync to wearable
    sendToWearable();
}

/**
 * Toggle reminder enabled/disabled state
 * @param {number} id - The reminder ID to toggle
 */
function toggleReminder(id) {
    let reminders = getRemindersFromStorage();
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
        reminder.enabled = !reminder.enabled;
        saveRemindersToStorage(reminders);
        renderReminders();
        
        // Auto-sync to wearable
        sendToWearable();
    }
}

/**
 * Get all reminders from browser localStorage
 * @returns {Array} Array of reminder objects
 */
function getRemindersFromStorage() {
    const stored = localStorage.getItem(STORAGE_REMINDERS_KEY);
    return stored ? JSON.parse(stored) : [];
}

/**
 * Save reminders to browser localStorage
 * @param {Array} reminders - Array of reminder objects to save
 */
function saveRemindersToStorage(reminders) {
    localStorage.setItem(STORAGE_REMINDERS_KEY, JSON.stringify(reminders));
}

/**
 * Render all reminders in the reminders list display
 */
function renderReminders() {
    const reminderList = document.getElementById('reminderList');
    const reminders = getRemindersFromStorage();

    // Handle empty state
    if (reminders.length === 0) {
        reminderList.innerHTML = '<p class="empty-message">No reminders added yet. Add one above!</p>';
        return;
    }

    // Clear and rebuild list
    reminderList.innerHTML = '';

    reminders.forEach(reminder => {
        // Create reminder card
        const card = document.createElement('div');
        card.className = 'reminder-card';

        // Format time display (HH:MM format is already from input)
        const timeDisplay = reminder.time;

        card.innerHTML = `
            <div class="reminder-info">
                <div class="reminder-name">${escapeHtml(reminder.name)}</div>
                <div class="reminder-time">⏰ ${timeDisplay}</div>
            </div>
            <div class="reminder-actions">
                <button class="btn btn-toggle ${!reminder.enabled ? 'off' : ''}" 
                        onclick="toggleReminder(${reminder.id})">
                    ${reminder.enabled ? 'Enabled' : 'Disabled'}
                </button>
                <button class="btn btn-delete" onclick="deleteReminder(${reminder.id})">
                    Delete
                </button>
            </div>
        `;

        reminderList.appendChild(card);
    });
}

// ============================================
// ROOM BEACON MAPPING FUNCTIONALITY
// ============================================

/**
 * Add a new room beacon mapping (MAC address & location)
 * Used for location-based reminders on wearable device
 */
function addRoomBeacon() {
    const mac = document.getElementById('beaconMac').value.trim().toUpperCase();
    const location = document.getElementById('beaconLocation').value.trim();

    // Validation
    if (!mac) {
        alert('Please enter a Beacon MAC Address');
        return;
    }

    if (!location) {
        alert('Please select a location');
        return;
    }

    // Basic MAC address format validation (simplified)
    const macRegex = /^([0-9A-F]{2}:){5}([0-9A-F]{2})$/;
    if (!macRegex.test(mac)) {
        alert('Please enter a valid MAC address (format: AA:BB:CC:DD:EE:FF)');
        return;
    }

    // Create room beacon object
    const roomBeacon = {
        id: Date.now(),
        mac: mac,
        location: location
    };

    // Get existing room beacons
    let beacons = getRoomBeaconsFromStorage();

    // Add new beacon
    beacons.push(roomBeacon);

    // Save to localStorage
    saveRoomBeaconsToStorage(beacons);

    // Clear form
    document.getElementById('beaconMac').value = '';
    document.getElementById('beaconLocation').value = '';

    // Refresh display
    renderRoomBeacons();
    
    // Auto-sync to wearable
    sendToWearable();
}

/**
 * Delete a room beacon mapping by ID
 * @param {number} id - The room beacon ID to delete
 */
function deleteRoomBeacon(id) {
    if (!confirm('Are you sure you want to delete this room beacon mapping?')) {
        return;
    }

    let beacons = getRoomBeaconsFromStorage();
    beacons = beacons.filter(beacon => beacon.id !== id);
    saveRoomBeaconsToStorage(beacons);
    renderRoomBeacons();
    
    // Auto-sync to wearable
    sendToWearable();
}

/**
 * Get all room beacon mappings from localStorage
 * @returns {Array} Array of room beacon objects
 */
function getRoomBeaconsFromStorage() {
    const stored = localStorage.getItem(STORAGE_ROOM_BEACONS_KEY);
    return stored ? JSON.parse(stored) : [];
}

/**
 * Save room beacon mappings to localStorage
 * @param {Array} beacons - Array of room beacon objects to save
 */
function saveRoomBeaconsToStorage(beacons) {
    localStorage.setItem(STORAGE_ROOM_BEACONS_KEY, JSON.stringify(beacons));
}

/**
 * Render all room beacon mappings in the list display
 */
function renderRoomBeacons() {
    const roomBeaconList = document.getElementById('roomBeaconList');
    const beacons = getRoomBeaconsFromStorage();

    // Handle empty state
    if (beacons.length === 0) {
        roomBeaconList.innerHTML = '<p class="empty-message">No room beacons configured yet. Add one above!</p>';
        return;
    }

    // Clear and rebuild list
    roomBeaconList.innerHTML = '';

    beacons.forEach(beacon => {
        // Create room beacon card
        const card = document.createElement('div');
        card.className = 'room-beacon-card';

        card.innerHTML = `
            <div class="room-beacon-info">
                <div class="room-location">${escapeHtml(beacon.location)}</div>
                <div class="room-mac">MAC: ${escapeHtml(beacon.mac)}</div>
            </div>
            <div class="room-beacon-actions">
                <button class="btn btn-delete" onclick="deleteRoomBeacon(${beacon.id})">
                    Delete
                </button>
            </div>
        `;

        roomBeaconList.appendChild(card);
    });
}

// ============================================
// COMBINED REMINDER & ROOM MAPPING UI
// ============================================

/**
 * Add a reminder with optional room beacon mapping
 * This function combines the reminder and room beacon creation
 * Called from the merged input form
 */
function addReminderWithRoom() {
    const reminderName = document.getElementById('reminderName').value.trim();
    const reminderTime = document.getElementById('reminderTime').value;
    const beaconMac = document.getElementById('beaconMac').value.trim().toUpperCase();
    const beaconLocation = document.getElementById('beaconLocation').value.trim();

    // Validation - reminder is required
    if (!reminderName) {
        alert('Please enter a reminder name');
        return;
    }

    if (!reminderTime) {
        alert('Please select a time');
        return;
    }

    // Create reminder object
    const reminder = {
        id: Date.now(), // Unique ID using timestamp
        name: reminderName,
        time: reminderTime,
        enabled: true,
        mac: beaconMac || null,
        location: beaconLocation || null
    };

    // Get existing reminders from localStorage
    let reminders = getRemindersFromStorage();

    // Add new reminder
    reminders.push(reminder);

    // Save to localStorage
    saveRemindersToStorage(reminders);

    // If room mapping info is provided, also create a room beacon entry
    if (beaconMac && beaconLocation) {
        // MAC address format validation
        const macRegex = /^([0-9A-F]{2}:){5}([0-9A-F]{2})$/;
        if (!macRegex.test(beaconMac)) {
            alert('Invalid MAC address format (expected: AA:BB:CC:DD:EE:FF). Room beacon not saved.');
        } else {
            // Create room beacon object linked to this reminder
            const roomBeacon = {
                id: reminder.id, // Use same ID to link with reminder
                mac: beaconMac,
                location: beaconLocation
            };

            // Get existing room beacons
            let beacons = getRoomBeaconsFromStorage();

            // Add new beacon
            beacons.push(roomBeacon);

            // Save to localStorage
            saveRoomBeaconsToStorage(beacons);
        }
    }

    // Clear form
    document.getElementById('reminderName').value = '';
    document.getElementById('reminderTime').value = '';
    document.getElementById('beaconMac').value = '';
    document.getElementById('beaconLocation').value = '';

    // Refresh combined display
    renderCombinedReminderList();
    
    // Auto-sync to wearable
    sendToWearable();
}

/**
 * Render combined reminders and room mappings in unified display
 * Shows all reminders with their associated room beacon info (if any)
 */
function renderCombinedReminderList() {
    const combinedList = document.getElementById('combinedReminderList');
    const reminders = getRemindersFromStorage();
    const roomBeacons = getRoomBeaconsFromStorage();

    // Handle empty state
    if (reminders.length === 0) {
        combinedList.innerHTML = '<p class="empty-message">No reminders added yet. Add one above!</p>';
        return;
    }

    // Clear and rebuild list
    combinedList.innerHTML = '';

    reminders.forEach(reminder => {
        // Find associated room beacon (if any)
        const associatedBeacon = roomBeacons.find(b => b.id === reminder.id);

        // Create combined card
        const card = document.createElement('div');
        card.className = 'combined-reminder-card';

        // Build card content
        let cardHTML = `
            <div class="combined-reminder-info">
                <div class="reminder-detail">
                    <strong>Reminder:</strong> ${escapeHtml(reminder.name)}
                </div>
                <div class="reminder-detail">
                    <strong>Time:</strong> ${reminder.time}
                </div>
        `;

        // Add room info if available
        if (associatedBeacon) {
            cardHTML += `
                <div class="reminder-detail">
                    <strong>Room:</strong> ${escapeHtml(associatedBeacon.location)}
                </div>
                <div class="reminder-detail">
                    <strong>MAC:</strong> ${escapeHtml(associatedBeacon.mac)}
                </div>
            `;
        }

        cardHTML += `
            </div>
            <div class="combined-reminder-actions">
                <button class="btn btn-toggle ${!reminder.enabled ? 'off' : ''}" 
                        onclick="toggleCombinedReminder(${reminder.id})">
                    ${reminder.enabled ? 'Enable' : 'Disable'}
                </button>
                <button class="btn btn-delete" onclick="deleteCombinedReminder(${reminder.id})">
                    Delete
                </button>
            </div>
        `;

        card.innerHTML = cardHTML;
        combinedList.appendChild(card);
    });
}

/**
 * Toggle combined reminder enabled/disabled state
 * @param {number} id - The reminder ID to toggle
 */
function toggleCombinedReminder(id) {
    let reminders = getRemindersFromStorage();
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
        reminder.enabled = !reminder.enabled;
        saveRemindersToStorage(reminders);
        renderCombinedReminderList();
        
        // Auto-sync to wearable
        sendToWearable();
    }
}

/**
 * Delete a combined reminder and its associated room beacon (if any)
 * @param {number} id - The reminder ID to delete
 */
function deleteCombinedReminder(id) {
    if (!confirm('Are you sure you want to delete this reminder and its room mapping?')) {
        return;
    }

    // Delete reminder
    let reminders = getRemindersFromStorage();
    reminders = reminders.filter(reminder => reminder.id !== id);
    saveRemindersToStorage(reminders);

    // Delete associated room beacon (if exists)
    let beacons = getRoomBeaconsFromStorage();
    beacons = beacons.filter(beacon => beacon.id !== id);
    saveRoomBeaconsToStorage(beacons);

    // Refresh combined display
    renderCombinedReminderList();
    
    // Auto-sync to wearable
    sendToWearable();
}

// ============================================
// BEACON MAPPING FUNCTIONALITY
// ============================================

/**
 * Escape HTML special characters to prevent injection
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize the application on page load
 * Sets up event listeners, renders initial data, etc.
 */
function initApp() {
    // Check browser support for Web Bluetooth API
    if (!navigator.bluetooth) {
        log('❌ Web Bluetooth API not supported', 'error');
        log('💡 Use Google Chrome, Edge, or Safari on iOS', 'error');
        document.getElementById('connectBtn1').disabled = true;
        document.getElementById('connectBtn2').disabled = true;
    } else {
        log('✅ Web Bluetooth API available', 'status');
    }

    // Initialize tabs
    initTabs();

    // Load and render items (MY DAILY THINGS tab)
    renderItems();

    // Load and render combined reminders & room beacons (MEMORA ASSIST tab)
    renderCombinedReminderList();

    // Log initialization
    log('✅ MEMORA Control Panel Ready', 'status');
    log('💻 Device 1 (Wearable) - Reminders & Room Detection', 'status');
    log('📦 Device 2 (Door) - Items & Days', 'status');
}

/**
 * Run initialization when DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', initApp);

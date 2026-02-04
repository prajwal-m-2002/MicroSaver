# MicroSaver - Background Timer Documentation

## 🎯 How the Timer Works

### Time-Based (NOT Tick-Based) Architecture

MicroSaver uses a **timestamp-based** timer system that ensures accuracy even when the app is backgrounded:

```javascript
// When timer starts:
startDate = new Date()              // e.g., 2:00:00 PM
endDate = new Date(startDate + 5min) // e.g., 2:05:00 PM

// Every second (or when page becomes visible):
now = new Date()                    // Current time
remainingTime = endDate - now       // ALWAYS accurate
```

### Why This Matters

**❌ Tick-Based (BAD):**
```javascript
let remaining = 300; // 5 minutes
setInterval(() => remaining--, 1000);
// Problem: Browser throttles inactive tabs
// After 5 minutes in background, might show 3 minutes left!
```

**✅ Time-Based (GOOD):**
```javascript
endDate = new Date(now + 300000); // 5 minutes from now
remainingMs = endDate - Date.now();
// Always correct, regardless of tab state
```

## 📱 Background Behavior

### What Happens When You:

#### Switch Browser Tabs
- ✅ Timer continues running
- ✅ Calculations remain accurate (timestamp-based)
- ✅ When you return, shows correct remaining time
- ✅ If time expired, alert triggers immediately

#### Switch to Another App
- ✅ Timer continues (timestamp-based)
- ✅ Screen Wake Lock (if supported) keeps device active
- ✅ PWA installation improves background reliability
- ⚠️ Alert sound may be blocked by OS

#### Screen Turns Off
- ✅ Timer continues (timestamps don't stop)
- ⚠️ Screen Wake Lock released (device sleeps)
- ⚠️ Alert may not play until screen is unlocked

#### Device Enters Sleep Mode
- ❌ JavaScript execution paused
- ❌ Alert won't play until device wakes
- ✅ On wake, timer checks if time passed and triggers immediately

## 🔔 Alert Reliability

### Desktop (Chrome/Edge/Firefox)
| Scenario | Timer Accuracy | Alert Sound |
|----------|---------------|-------------|
| Active tab | ✅ Perfect | ✅ Always plays |
| Background tab | ✅ Perfect | ✅ Usually plays |
| Minimized window | ✅ Perfect | ⚠️ Usually plays |
| Screen off | ✅ Perfect | ❌ Blocked |

### Mobile (Android Chrome/iOS Safari)
| Scenario | Timer Accuracy | Alert Sound |
|----------|---------------|-------------|
| App visible | ✅ Perfect | ✅ Always plays |
| App backgrounded | ✅ Perfect | ⚠️ May play (PWA helps) |
| Screen locked | ✅ Perfect | ❌ Usually blocked |
| Phone sleep | ❌ Paused | ❌ Blocked |

## 🚀 Technologies Used

### 1. Page Visibility API
Detects when user returns to tab and immediately updates timer:
```javascript
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    checkTimer(); // Instant update
  }
});
```

### 2. Screen Wake Lock API
Keeps device active during timer:
```javascript
wakeLock = await navigator.wakeLock.request('screen');
// Device won't sleep while timer runs
```

### 3. Progressive Web App (PWA)
Improves background reliability:
- Service worker keeps app cached
- Can run as standalone app
- Better OS integration
- Higher priority for background audio

### 4. User-Initiated Audio Unlock
Bypasses autoplay restrictions:
```javascript
// First user click unlocks audio
document.addEventListener('click', () => {
  audio.play().then(() => audio.pause());
}, { once: true });
```

## ⚙️ Implementation Details

### Timer Start (app.js lines 295-319)
```javascript
function startTimer(title, startDate, durationMinutes) {
    // Store timestamps (NOT counters)
    const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);
    
    timerData = {
        startDate,  // Timestamp
        endDate,    // Timestamp
        // ...
    };
    
    // Update every second
    timerInterval = setInterval(updateTimerDisplay, 1000);
    
    // Keep screen active
    acquireWakeLock();
}
```

### Timer Update (app.js lines 322-342)
```javascript
function updateTimerDisplay() {
    // ALWAYS calculate from actual time
    const now = new Date();
    const remainingMs = timerData.endDate - now; // Timestamp-based!
    
    if (remainingMs <= 0) {
        handleTimerComplete();
    } else {
        // Display accurate remaining time
        updateDisplay(remainingMs);
    }
}
```

### Visibility Handler (app.js lines 66-82)
```javascript
function handleVisibilityChange() {
    if (!document.hidden && timerData) {
        // User returned - check immediately
        updateTimerDisplay();
        
        // If time passed while away, trigger now
        if (timerData.endDate - new Date() <= 0) {
            handleTimerComplete();
        }
    }
}
```

## ✅ Best Practices Followed

1. ✅ **Timestamp-based calculations** (not tick-based)
2. ✅ **Page Visibility detection** (responds to tab switching)
3. ✅ **Screen Wake Lock** (keeps device active)
4. ✅ **PWA support** (better background reliability)
5. ✅ **Audio unlock** (bypasses autoplay restrictions)
6. ✅ **Honest user communication** (clear about limitations)
7. ✅ **Graceful degradation** (fallbacks for unsupported features)

## 🧪 Testing

### Test Background Accuracy:
1. Start a 2-minute timer
2. Switch to another tab for 1 minute
3. Return to MicroSaver
4. Timer should show ~1 minute remaining (accurate!)

### Test Completion While Backgrounded:
1. Start a 1-minute timer
2. Switch to another tab
3. Wait 2 minutes
4. Return to MicroSaver
5. Alert should trigger immediately

### Test Wake Lock:
1. Open browser console
2. Start a timer
3. Look for: "✅ Screen Wake Lock acquired"
4. Screen should not auto-sleep during timer

## 📊 Browser Compatibility

| Feature | Chrome | Edge | Firefox | Safari |
|---------|--------|------|---------|--------|
| Timestamp-based timer | ✅ | ✅ | ✅ | ✅ |
| Page Visibility API | ✅ | ✅ | ✅ | ✅ |
| Screen Wake Lock | ✅ | ✅ | ❌ | ❌ |
| Service Worker | ✅ | ✅ | ✅ | ✅ |
| PWA Install | ✅ | ✅ | ⚠️ | ✅* |

*Safari: Add to Home Screen

## 💡 User Recommendations

For **best reliability**:
1. ✅ Install as PWA (desktop/mobile)
2. ✅ Keep app visible during timer
3. ✅ Don't let device enter sleep mode
4. ✅ Use Chrome/Edge on desktop
5. ✅ Ensure audio file (`alert.mp3`) is present

For **acceptable reliability**:
1. ⚠️ Keep browser window open (can be backgrounded)
2. ⚠️ Keep device unlocked
3. ⚠️ Timer will be accurate, but alert may not play

## 🎯 Summary

MicroSaver's timer is **background-safe** because:
- Uses timestamps (not counters)
- Detects tab visibility changes
- Checks timer immediately on return
- Triggers missed alerts when app becomes active
- Uses best-practice PWA technologies

The timer **will always be accurate** due to timestamp-based calculations.
The alert **may not always play** due to OS/browser restrictions (honestly communicated to users).

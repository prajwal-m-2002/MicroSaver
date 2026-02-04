# 🧪 MicroSaver - Lab Assistant for MSc Microbiology

An offline-capable web application for MSc Microbiology students to calculate media preparation and track experiments.

## 📋 Features

### 1️⃣ Media Preparation Calculator (Bulk Flask Mode)
- Calculate media powder and water needed for bulk flask preparation
- Support for multiple media types (LB Broth, Agar, MacConkey, etc.)
- Custom media entry option
- User-defined bottle concentrations
- Accurate per-tube distribution calculations

### 2️⃣ Experiment Timer
- Track experiments with countdown timer
- 15-second audible alert when time expires
- Automatic data persistence

### 3️⃣ Experiment History
- View all completed experiments
- Offline data storage using IndexedDB
- Latest experiments first

## 🚀 Setup Instructions

### Step 1: Add Alert Sound File
The application requires an alert sound file for the timer feature.

**IMPORTANT:** You must add an `alert.mp3` file to the project directory.

You can:
1. Use any MP3 file as the alert sound
2. Download a free alert sound from sites like:
   - [Freesound.org](https://freesound.org/)
   - [Zapsplat.com](https://www.zapsplat.com/)
3. Or create your own alert sound

Place the `alert.mp3` file in the same directory as `index.html`.

### Step 2: Run the Application
Since this is an offline web application, you can run it in two ways:

**Option A: Using Python (Recommended)**
```bash
# Python 3
python -m http.server 8000

# Then open: http://localhost:8000
```

**Option B: Using Node.js**
```bash
# Install http-server globally
npm install -g http-server

# Run server
http-server -p 8000

# Then open: http://localhost:8000
```

**Option C: Direct File Opening**
Simply double-click `index.html` (may have limited functionality in some browsers)

### Step 3: For Offline Use
Once opened in your browser, the application will work completely offline thanks to:
- IndexedDB for data storage
- Local files (no internet dependencies)
- Progressive Web App capabilities

## 📖 User Guide

### Media Preparation Calculator

1. **Select Media Type** - Choose from dropdown or select "Other" for custom media
2. **Enter Bottle Concentration:**
   - Grams (as written on bottle label)
   - Volume in ml (as written on bottle label)
3. **Enter Volume per Test Tube** - ml per individual tube
4. **Enter Number of Test Tubes** - total tubes needed
5. **Click Calculate** - Get instant results!

**Example:**
- Media: LB Broth
- Bottle: 25.69 g per 100 ml
- Per tube: 8 ml
- Number of tubes: 9

**Result:**
- Total volume to prepare: 72 ml
- Total LB broth to weigh: 18.50 g
- Each tube contains: 8 ml, 2.06 g media

### Experiment Timer

1. **Enter Experiment Title** - Descriptive name
2. **Set Start Time** - When experiment begins
3. **Set Duration** - In minutes
4. **Click Start Timer** - Countdown begins!

When time is up:
- ⏰ Visual "TIME UP!" alert
- 🔔 15-second continuous sound alert
- 💾 Automatic save to history

### Viewing History

All completed experiments appear in the history table showing:
- Date
- Experiment title
- Start time
- End time
- Duration (minutes)

## 🧠 Calculation Logic

The calculator uses the following precise formulas:

```javascript
// Step 1: Convert bottle concentration to grams per ml
gramsPerMl = bottleGrams / bottleVolume

// Step 2: Calculate total final volume (bulk flask)
totalVolume = volumePerTube × numberOfTubes

// Step 3: Calculate total media required (grams)
totalGrams = gramsPerMl × totalVolume

// Step 4: Calculate media per test tube
gramsPerTube = totalGrams / numberOfTubes
```

## 🗄️ Data Storage

- **Database:** IndexedDB (browser-based, offline-first)
- **Calculator:** No data stored (quick calculation tool)
- **Timer History:** Persistent storage with auto-increment IDs

**Data Schema:**
```
experiments {
  id: auto-increment
  date: DATE (YYYY-MM-DD)
  title: TEXT
  start_time: TIME (HH:MM)
  end_time: TIME (HH:MM)
  duration_minutes: INTEGER
}
```

## 🎨 Design Features

- Clean, scientific interface
- Neutral, professional colors
- Large, readable fonts
- Mobile responsive
- Smooth animations
- Lab-friendly layout

## 📱 Browser Compatibility

Works on all modern browsers:
- ✅ Chrome/Edge (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

**Requirements:**
- JavaScript enabled
- IndexedDB support
- HTML5 Audio API support

## 🔧 Technical Details

**Files:**
- `index.html` - Main HTML structure
- `style.css` - Complete styling system
- `app.js` - Application logic & calculations
- `db.js` - IndexedDB database handler
- `alert.mp3` - Alert sound file (YOU MUST ADD THIS)

**Technologies:**
- Pure HTML5, CSS3, JavaScript
- No external dependencies
- No internet required after initial load
- IndexedDB for persistence
- HTML5 Audio API

## ⚠️ Important Notes

1. **Alert Sound:** The `alert.mp3` file is REQUIRED for timer alerts to work properly
2. **Offline Mode:** Works completely offline once loaded
3. **Data Persistence:** Experiment history is stored locally in your browser
4. **Calculator Data:** Media calculations are NOT saved (quick tool only)
5. **Browser Data:** Clearing browser data will delete experiment history

## 🧪 Scientific Accuracy

All calculations follow standard microbiology lab protocols:
- Bottle concentrations are user-defined (no assumptions)
- Calculations are precise to 2-4 decimal places
- Total volume = individual volume × number of tubes
- Media distribution is calculated per tube

## 📞 Support

For issues or questions:
- Check browser console for error messages
- Ensure `alert.mp3` is in the correct directory
- Verify browser supports IndexedDB and HTML5 Audio
- Try using Chrome/Edge for best compatibility

## 🎓 For Students

This tool is designed to help you:
- ✅ Prepare accurate media concentrations
- ✅ Avoid calculation errors
- ✅ Track experiment timing
- ✅ Maintain experiment records
- ✅ Work offline in the lab

**Remember:** Always verify calculations and follow your lab's specific protocols!

---

**MicroSaver** - Making microbiology lab work easier! 🔬

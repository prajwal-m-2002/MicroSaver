# MicroSaver - Testing Guide

## Quick Start Testing

### Step 1: Start a Local Server

Choose one of these methods:

**Option 1: Python (Easiest)**
```bash
cd "e:\MicoSaver 2.0"
python -m http.server 8000
```

**Option 2: Node.js http-server**
```bash
cd "e:\MicoSaver 2.0"
npx http-server -p 8000
```

Then open: http://localhost:8000

### Step 2: Add Alert Sound (Important!)

Before testing the timer, download and add an alert.mp3 file:

1. Visit: https://freesound.org/ or https://mixkit.co/free-sound-effects/alarm/
2. Download any MP3 alert sound
3. Rename to: `alert.mp3`
4. Place in: `e:\MicoSaver 2.0\alert.mp3`

## Test Cases

### ✅ Test 1: Media Calculator - LB Broth Example

**Input:**
- Media Type: `LB Broth`
- Grams (bottle): `25.69`
- Volume (bottle): `100`
- Volume per tube: `8`
- Number of tubes: `9`

**Expected Output:**
- Bottle concentration: `25.69 g per 100.00 ml`
- Grams per ml: `0.2569 g/ml`
- Total final volume: `72.00 ml`
- Total LB broth to weigh: `18.50 g`
- Instruction: Add distilled water to `72.00 ml`
- Each tube: `8.00 ml`, `2.06 g`

**Calculation Verification:**
```
gramsPerMl = 25.69 / 100 = 0.2569
totalVolume = 8 × 9 = 72
totalGrams = 0.2569 × 72 = 18.4968 ≈ 18.50
gramsPerTube = 18.4968 / 9 = 2.0552 ≈ 2.06
```

### ✅ Test 2: Media Calculator - Custom Media

**Input:**
- Media Type: `Other (Specify below)`
- Custom Media Name: `Custom Agar Mix`
- Grams (bottle): `50`
- Volume (bottle): `200`
- Volume per tube: `10`
- Number of tubes: `15`

**Expected Output:**
- Media name: `Custom Agar Mix`
- Grams per ml: `0.2500 g/ml`
- Total volume: `150.00 ml`
- Total powder: `37.50 g`
- Each tube: `10.00 ml`, `2.50 g`

### ✅ Test 3: Media Calculator - Different Concentrations

**Input:**
- Media Type: `MacConkey Agar`
- Grams (bottle): `15.75`
- Volume (bottle): `150`
- Volume per tube: `5`
- Number of tubes: `20`

**Expected Output:**
- Grams per ml: `0.1050 g/ml`
- Total volume: `100.00 ml`
- Total powder: `10.50 g`
- Each tube: `5.00 ml`, `0.53 g`

### ✅ Test 4: Experiment Timer - Short Duration (1 minute)

**Input:**
- Experiment Title: `Test Timer`
- Start Time: `Current time` (auto-filled)
- Duration: `1` minute

**Expected Behavior:**
1. Form disappears
2. Timer display appears showing experiment title
3. Countdown starts from `00:01:00`
4. Updates every second
5. At `00:00:00`:
   - Shows "⏰ TIME UP!"
   - Alert sound plays continuously
   - Sound stops after EXACTLY 15 seconds
   - Experiment saved to database
6. Timer resets automatically
7. Experiment appears in history table

### ✅ Test 5: Experiment Timer - Manual Stop

**Input:**
- Start any timer
- Click "Stop Timer" button before completion

**Expected Behavior:**
- Timer stops immediately
- No sound plays
- No data saved to history
- Form resets and reappears

### ✅ Test 6: History Table Persistence

**Steps:**
1. Complete 3 different experiments
2. Refresh the page (F5)
3. Check history table

**Expected:**
- All 3 experiments still visible
- Sorted by date (latest first)
- All data intact (title, times, duration)

### ✅ Test 7: Alert Sound (CRITICAL TEST)

**Setup:**
1. Ensure `alert.mp3` is in the folder
2. Set duration to 1 minute
3. Start timer and wait

**Expected:**
- Sound starts immediately at 00:00:00
- Sound loops continuously
- Sound stops after EXACTLY 15 seconds (count: 1-Mississippi, 2-Mississippi... to 15)
- Data saved after sound completes

### ✅ Test 8: Responsive Design

**Test on different screen sizes:**

1. **Desktop (1920x1080):**
   - All sections visible
   - Cards arranged vertically
   - Form fields in 2 columns where applicable

2. **Tablet (768px):**
   - Single column layout
   - All features accessible
   - Buttons full-width

3. **Mobile (375px):**
   - Stacked layout
   - Touch-friendly buttons
   - Readable font sizes

### ✅ Test 9: Offline Functionality

**Steps:**
1. Open application
2. Complete one experiment (saved to history)
3. Disconnect from internet
4. Refresh page
5. Use calculator
6. Start another timer

**Expected:**
- All features work
- History still visible
- Calculations work
- Timer works
- Sound plays (if file cached)

### ✅ Test 10: Edge Cases

**Media Calculator:**
- Very small values: `0.01 g` per `1 ml`
- Very large values: `1000 g` per `100 ml`
- Decimal tubes: Should only accept integers
- Zero tubes: Should require minimum 1

**Timer:**
- Very short duration: `1 minute` ✅
- Long duration: `120 minutes`
- Zero duration: Should require minimum 1
- Negative duration: Should not accept

## Browser Console Testing

Open browser DevTools (F12) and check:

1. **No Errors:**
   ```
   Console should be clean, no red errors
   ```

2. **Database Initialization:**
   ```
   Console should show:
   "Database initialized successfully"
   "Experiments retrieved: [number]"
   ```

3. **Sound Loading:**
   ```
   If alert.mp3 missing:
   "Failed to play alert sound: [error]"
   ```

## Performance Testing

1. **Load Time:**
   - Page should load instantly (all local files)

2. **Calculation Speed:**
   - Results should appear immediately on click

3. **Timer Accuracy:**
   - Should count down precisely (±1 second acceptable)

4. **Database Operations:**
   - Saving experiments: < 100ms
   - Loading history: < 200ms

## Accessibility Testing

1. **Keyboard Navigation:**
   - Tab through all form fields ✅
   - Enter to submit forms ✅

2. **Screen Reader:**
   - All form labels properly associated
   - Results announced correctly

3. **Color Contrast:**
   - All text readable on backgrounds
   - Meets WCAG AA standards

## Known Limitations

1. **Alert Sound:**
   - Requires user to add `alert.mp3` file
   - Won't work if file missing (visual alert only)
   - Browser must allow autoplay

2. **Browser Data:**
   - Clearing browser data deletes history
   - No cloud backup

3. **Calculator:**
   - Does NOT save results
   - Intentional (quick calculation tool)

## Success Criteria

✅ All calculations match expected formulas
✅ Timer counts down accurately
✅ Alert plays for exactly 15 seconds
✅ Data persists after page refresh
✅ Works completely offline
✅ Clean, professional design
✅ No console errors
✅ Mobile responsive
✅ All forms validate properly
✅ History table updates correctly

## Troubleshooting

**Problem:** Alert sound doesn't play
- **Solution:** Add `alert.mp3` file to folder

**Problem:** History doesn't persist
- **Solution:** Check if browser allows IndexedDB, check console for errors

**Problem:** Calculations seem wrong
- **Solution:** Verify input values, check expected formula matches specification

**Problem:** Timer doesn't start
- **Solution:** Ensure start time and duration are filled, check browser console

**Problem:** Page doesn't load
- **Solution:** Use http-server or Python server, don't open file:// directly in some browsers

---

## Final Checklist Before Delivery

- [ ] All files present (index.html, style.css, app.js, db.js, README.md)
- [ ] ALERT_SOUND_NEEDED.txt reminder in place
- [ ] setup-alert.html guide created
- [ ] All calculations tested and accurate
- [ ] Timer tested with 1-minute duration
- [ ] History persistence verified
- [ ] Offline mode tested
- [ ] Responsive design checked on mobile
- [ ] No console errors
- [ ] Code is clean and commented
- [ ] README.md is comprehensive

**MicroSaver is ready for use! 🧪**

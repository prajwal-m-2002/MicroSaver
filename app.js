/**
 * MicroSaver - Main Application Logic
 * Handles media calculations, timer functionality, and UI interactions
 */

// Global timer variables
let timerInterval = null;
let timerData = null;
let wakeLock = null; // Screen Wake Lock

/**
 * Initialize the application
 */
async function initApp() {
    try {
        // Initialize database
        await microSaverDB.init();
        console.log('MicroSaver initialized successfully');

        // Load experiment history
        await loadExperimentHistory();

        // Setup event listeners
        setupEventListeners();

        // Start live clock display
        updateCurrentTimeDisplay();
        setInterval(updateCurrentTimeDisplay, 1000); // Update every second

        // Unlock audio on user interaction (required for mobile browsers)
        unlockAudio();

        // Log Wake Lock support
        if ('wakeLock' in navigator) {
            console.log('✅ Screen Wake Lock API supported');
        } else {
            console.log('⚠️ Screen Wake Lock API not supported');
        }
    } catch (error) {
        console.error('Failed to initialize app:', error);
        alert('Error initializing application. Please refresh the page.');
    }
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Media type dropdown
    const mediaTypeSelect = document.getElementById('media-type');
    mediaTypeSelect.addEventListener('change', handleMediaTypeChange);

    // Media calculator form
    const calculatorForm = document.getElementById('media-calculator-form');
    calculatorForm.addEventListener('submit', handleCalculatorSubmit);

    // Timer form
    const timerForm = document.getElementById('timer-form');
    timerForm.addEventListener('submit', handleTimerSubmit);

    // Stop timer button
    const stopTimerBtn = document.getElementById('stop-timer-btn');
    stopTimerBtn.addEventListener('click', stopTimer);

    // Page Visibility - Check timer when user returns to tab
    document.addEventListener('visibilitychange', handleVisibilityChange);
}

/**
 * Handle page visibility changes
 * CRITICAL: Ensures timer stays accurate when backgrounded
 */
function handleVisibilityChange() {
    if (!document.hidden && timerData && timerInterval) {
        // User returned to the tab - immediately check timer status
        console.log('📱 App became visible - checking timer status');
        updateTimerDisplay();

        // If timer should have completed while backgrounded, trigger it now
        const now = new Date();
        const remainingMs = timerData.endDate - now;

        if (remainingMs <= 0) {
            console.log('⏰ Timer completed while app was backgrounded');
            handleTimerComplete();
        }
    }
}

/**
 * Unlock audio on user interaction
 * Required to bypass autoplay restrictions on mobile browsers
 */
function unlockAudio() {
    const audio = document.getElementById('alert-sound');

    const unlockHandler = () => {
        // Play and immediately pause to unlock audio
        audio.play().then(() => {
            audio.pause();
            audio.currentTime = 0;
            console.log('✅ Audio unlocked');
        }).catch(() => {
            // Audio unlock failed, will retry on next interaction
        });

        // Remove listeners after first successful unlock
        document.removeEventListener('click', unlockHandler);
        document.removeEventListener('touchstart', unlockHandler);
    };

    // Attach to any user interaction
    document.addEventListener('click', unlockHandler, { once: true });
    document.addEventListener('touchstart', unlockHandler, { once: true });
}

/**
 * Acquire Screen Wake Lock
 * Keeps screen active during timer to ensure alert plays
 */
async function acquireWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            wakeLock = await navigator.wakeLock.request('screen');
            console.log('✅ Screen Wake Lock acquired');

            wakeLock.addEventListener('release', () => {
                console.log('⚠️ Screen Wake Lock released');
            });
        }
    } catch (err) {
        console.warn('⚠️ Wake Lock request failed:', err);
    }
}

/**
 * Release Screen Wake Lock
 */
async function releaseWakeLock() {
    if (wakeLock !== null) {
        try {
            await wakeLock.release();
            wakeLock = null;
            console.log('✅ Screen Wake Lock released');
        } catch (err) {
            console.warn('⚠️ Wake Lock release failed:', err);
        }
    }
}

/**
 * Handle media type selection change
 */
function handleMediaTypeChange(event) {
    const customMediaGroup = document.getElementById('custom-media-group');
    const customMediaInput = document.getElementById('custom-media-name');

    if (event.target.value === 'Other') {
        customMediaGroup.style.display = 'block';
        customMediaInput.required = true;
    } else {
        customMediaGroup.style.display = 'none';
        customMediaInput.required = false;
        customMediaInput.value = '';
    }
}

/**
 * Handle media calculator form submission
 */
function handleCalculatorSubmit(event) {
    event.preventDefault();

    // Get form values
    const mediaType = document.getElementById('media-type').value;
    const customMediaName = document.getElementById('custom-media-name').value;
    const bottleGrams = parseFloat(document.getElementById('bottle-grams').value);
    const bottleVolume = parseFloat(document.getElementById('bottle-volume').value);
    const volumePerTube = parseFloat(document.getElementById('volume-per-tube').value);
    const numberOfTubes = parseInt(document.getElementById('number-of-tubes').value);

    // Determine media name
    const mediaName = mediaType === 'Other' ? customMediaName : mediaType;

    // Perform calculations
    const calculations = calculateMediaPreparation(
        mediaName,
        bottleGrams,
        bottleVolume,
        volumePerTube,
        numberOfTubes
    );

    // Display results
    displayCalculationResults(calculations);
}

/**
 * Calculate media preparation values
 * FOLLOWS EXACT SPECIFICATION LOGIC
 */
function calculateMediaPreparation(mediaName, bottleGrams, bottleVolume, volumePerTube, numberOfTubes) {
    // Step 1: Convert bottle concentration to grams per ml
    const gramsPerMl = bottleGrams / bottleVolume;

    // Step 2: Calculate total final volume (bulk flask)
    const totalVolume = volumePerTube * numberOfTubes;

    // Step 3: Calculate total media required (grams)
    const totalGrams = gramsPerMl * totalVolume;

    // Step 4: Calculate media per test tube
    const gramsPerTube = totalGrams / numberOfTubes;

    return {
        mediaName,
        bottleGrams,
        bottleVolume,
        gramsPerMl,
        totalVolume,
        totalGrams,
        volumePerTube,
        gramsPerTube
    };
}

/**
 * Display calculation results in the UI
 */
function displayCalculationResults(calc) {
    // Update bullet-point instructions with dynamic values
    document.getElementById('result-total-grams').textContent = `${calc.totalGrams.toFixed(2)} g`;
    document.getElementById('result-media-name').textContent = calc.mediaName;
    document.getElementById('result-total-volume').textContent = `${calc.totalVolume.toFixed(2)} ml`;
    document.getElementById('result-volume-per-tube').textContent = `${calc.volumePerTube.toFixed(2)} ml`;
    document.getElementById('result-grams-per-tube').textContent = `${calc.gramsPerTube.toFixed(2)} g per tube`;

    // Show results container
    document.getElementById('calculation-results').style.display = 'block';

    // Scroll to results
    document.getElementById('calculation-results').scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
    });
}

/**
 * Update current time display (live clock)
 */
function updateCurrentTimeDisplay() {
    const now = new Date();
    const hours24 = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    // Convert to 12-hour format
    const period = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 || 12;

    const timeString = `${hours12}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} ${period}`;

    const displayElement = document.getElementById('current-time-display');
    if (displayElement) {
        displayElement.textContent = timeString;
    }
}

/**
 * Handle timer form submission
 */
function handleTimerSubmit(event) {
    event.preventDefault();

    // Get form values
    const title = document.getElementById('experiment-title').value;
    const durationHours = parseInt(document.getElementById('duration-hours').value) || 0;
    const durationMinutes = parseInt(document.getElementById('duration-minutes').value) || 0;

    // Validate duration
    if (durationHours === 0 && durationMinutes === 0) {
        alert('Please enter a duration (hours and/or minutes)');
        return;
    }
    if (durationHours < 0 || durationMinutes < 0) {
        alert('Duration cannot be negative');
        return;
    }
    if (durationMinutes > 59) {
        alert('Minutes must be between 0 and 59');
        return;
    }

    // Calculate total duration in minutes
    const totalDurationMinutes = (durationHours * 60) + durationMinutes;

    // Get EXACT current time (including seconds) when Start button is clicked
    const startDate = new Date();

    // Start the timer with exact start time
    startTimer(title, startDate, totalDurationMinutes);
}

/**
 * Start the experiment timer
 * @param {string} title - Experiment title
 * @param {Date} startDate - Exact start time (Date object)
 * @param {number} durationMinutes - Duration in minutes
 */
function startTimer(title, startDate, durationMinutes) {
    // Calculate end time by adding duration to start time
    const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);

    // Format times for storage (HH:MM format for database)
    const startTimeStr = formatTime(startDate);
    const endTimeStr = formatTime(endDate);

    // Store timer data
    timerData = {
        title,
        startTime: startTimeStr,
        endTime: endTimeStr,
        durationMinutes,
        startDate,
        endDate,
        date: formatDate(startDate)
    };

    // Show timer display
    document.getElementById('timer-experiment-title').textContent = title;
    document.getElementById('timer-display').style.display = 'block';
    document.getElementById('timer-form').style.display = 'none';

    // Start countdown
    updateTimerDisplay();
    timerInterval = setInterval(updateTimerDisplay, 1000);

    // Acquire Wake Lock to keep screen active
    acquireWakeLock();

    // Scroll to timer
    document.getElementById('timer-display').scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
    });
}

/**
 * Update timer display
 * CRITICAL: Time-based calculation (NOT tick-based)
 * Ensures accuracy even when backgrounded
 */
function updateTimerDisplay() {
    // ALWAYS calculate from current time vs end time (timestamp-based)
    const now = new Date();
    const remainingMs = timerData.endDate - now;

    if (remainingMs <= 0) {
        // Timer completed
        handleTimerComplete();
    } else {
        // Update countdown display based on ACTUAL remaining time
        const hours = Math.floor(remainingMs / (1000 * 60 * 60));
        const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((remainingMs % (1000 * 60)) / 1000);

        document.getElementById('timer-countdown').textContent =
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        document.getElementById('timer-status').textContent = 'Timer running...';
        document.getElementById('timer-status').classList.remove('time-up');
    }
}

/**
 * Handle timer completion
 * CRITICAL: Play alert sound for EXACTLY 15 seconds
 */
function handleTimerComplete() {
    // Stop interval
    clearInterval(timerInterval);
    timerInterval = null;

    // Update UI
    document.getElementById('timer-countdown').textContent = '00:00:00';
    document.getElementById('timer-status').textContent = '⏰ TIME UP!';
    document.getElementById('timer-status').classList.add('time-up');

    // Play alert sound for EXACTLY 15 seconds
    playAlertSound();

    // Save to database after sound completes (15 seconds)
    setTimeout(async () => {
        await saveExperimentToDatabase();
    }, 15000);
}

/**
 * Play alert sound for exactly 15 seconds
 * MANDATORY REQUIREMENT
 * Enhanced for background reliability
 */
function playAlertSound() {
    const audio = document.getElementById('alert-sound');

    // Set audio to loop
    audio.loop = true;

    // Set volume to maximum
    audio.volume = 1.0;

    // Play audio with error handling
    const playPromise = audio.play();

    if (playPromise !== undefined) {
        playPromise
            .then(() => {
                console.log('✅ Alert sound playing');
            })
            .catch(error => {
                console.error('❌ Alert sound playback failed:', error);

                // Show visual alert even if sound fails
                alert('⏰ TIME UP!\n\nYour experiment timer has completed.\n\n(Audio playback was blocked - please check alert.mp3 file or browser permissions)');
            });
    }

    // Stop audio after EXACTLY 15 seconds
    setTimeout(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.loop = false;
        console.log('✅ Alert sound stopped after 15 seconds');
    }, 15000);
}

/**
 * Stop the timer manually
 * SAVES EXPERIMENT EVEN IF STOPPED DURING ALERT
 */
async function stopTimer() {
    // Stop interval first
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    // Stop any playing audio
    const audio = document.getElementById('alert-sound');
    audio.pause();
    audio.currentTime = 0;
    audio.loop = false;

    // Release Wake Lock
    await releaseWakeLock();

    // Save experiment if timer data exists (even if stopped during alert)
    if (timerData) {
        // Calculate actual end time (current time when stopped)
        const actualEndTime = new Date();
        const actualDuration = Math.floor((actualEndTime - timerData.startDate) / 60000); // in minutes

        // Update timer data with actual values
        timerData.endTime = formatTime(actualEndTime);
        timerData.duration_minutes = actualDuration;

        // Save to database
        await saveExperimentToDatabase();

        // Early return - saveExperimentToDatabase handles the UI reset
        return;
    }

    // Reset UI (only if no timer data to save)
    document.getElementById('timer-display').style.display = 'none';
    document.getElementById('timer-form').style.display = 'block';
    document.getElementById('timer-form').reset();

    // Reset duration to 0
    document.getElementById('duration-hours').value = '0';
    document.getElementById('duration-minutes').value = '0';

    timerData = null;
}

/**
 * Save experiment to database
 */
async function saveExperimentToDatabase() {
    if (!timerData) return;

    try {
        const experiment = {
            date: timerData.date,
            title: timerData.title,
            start_time: timerData.startTime,
            end_time: timerData.endTime,
            duration_minutes: timerData.duration_minutes || timerData.durationMinutes
        };

        await microSaverDB.addExperiment(experiment);
        console.log('Experiment saved to database');

        // Reload history table
        await loadExperimentHistory();

        // Reset UI after save
        document.getElementById('timer-display').style.display = 'none';
        document.getElementById('timer-form').style.display = 'block';
        document.getElementById('timer-form').reset();

        // Reset duration to 0
        document.getElementById('duration-hours').value = '0';
        document.getElementById('duration-minutes').value = '0';

        timerData = null;
    } catch (error) {
        console.error('Failed to save experiment:', error);
        alert('Error saving experiment to database');
    }
}

/**
 * Load and display experiment history
 */
async function loadExperimentHistory() {
    try {
        const experiments = await microSaverDB.getAllExperiments();
        const tbody = document.getElementById('history-tbody');
        const cardsContainer = document.getElementById('history-cards');

        // Clear existing content
        tbody.innerHTML = '';
        cardsContainer.innerHTML = '';

        if (experiments.length === 0) {
            // No data - show in both views
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No experiments recorded yet</td></tr>';
            cardsContainer.innerHTML = '<div class="no-data-card">No experiments recorded yet</div>';
        } else {
            // Populate table (desktop/tablet)
            experiments.forEach(exp => {
                const row = tbody.insertRow();
                row.insertCell(0).textContent = exp.date;
                row.insertCell(1).textContent = exp.title;
                row.insertCell(2).textContent = format12Hour(exp.start_time);
                row.insertCell(3).textContent = format12Hour(exp.end_time);
                row.insertCell(4).textContent = exp.duration_minutes;

                // Add delete button
                const deleteCell = row.insertCell(5);
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Delete';
                deleteBtn.className = 'btn-delete';
                deleteBtn.onclick = () => deleteExperiment(exp.id);
                deleteCell.appendChild(deleteBtn);
            });

            // Populate cards (mobile)
            experiments.forEach(exp => {
                const card = document.createElement('div');
                card.className = 'history-card';

                card.innerHTML = `
                    <div class="history-card-row">
                        <span class="history-card-label">📅 Date:</span>
                        <span class="history-card-value">${exp.date}</span>
                    </div>
                    <div class="history-card-row">
                        <span class="history-card-label">🧪 Title:</span>
                        <span class="history-card-value">${exp.title}</span>
                    </div>
                    <div class="history-card-row">
                        <span class="history-card-label">⏰ Start Time:</span>
                        <span class="history-card-value">${format12Hour(exp.start_time)}</span>
                    </div>
                    <div class="history-card-row">
                        <span class="history-card-label">⏰ End Time:</span>
                        <span class="history-card-value">${format12Hour(exp.end_time)}</span>
                    </div>
                    <div class="history-card-row">
                        <span class="history-card-label">⏳ Duration:</span>
                        <span class="history-card-value">${exp.duration_minutes} min</span>
                    </div>
                    <div class="history-card-delete">
                        <button class="btn-delete" onclick="deleteExperiment(${exp.id})">Delete</button>
                    </div>
                `;

                cardsContainer.appendChild(card);
            });
        }

        // Update button states
        const exportBtn = document.getElementById('export-history-btn');
        const clearBtn = document.getElementById('clear-history-btn');

        if (experiments.length === 0) {
            exportBtn.disabled = true;
            clearBtn.disabled = true;
        } else {
            exportBtn.disabled = false;
            clearBtn.disabled = false;
        }

    } catch (error) {
        console.error('Failed to load experiment history:', error);
    }
}

/**
 * Delete an experiment from history
 */
async function deleteExperiment(id) {
    if (confirm('Are you sure you want to delete this experiment?')) {
        try {
            await microSaverDB.deleteExperiment(id);
            console.log('Experiment deleted successfully');

            // Reload history table
            await loadExperimentHistory();
        } catch (error) {
            console.error('Failed to delete experiment:', error);
            alert('Error deleting experiment');
        }
    }
}

/**
 * Export experiment history to PDF file
 */
async function exportHistory() {
    try {
        const experiments = await microSaverDB.getAllExperiments();

        if (experiments.length === 0) {
            alert('No experiment history available to export.');
            return;
        }

        // Wait for jsPDF to load
        if (typeof window.jspdf === 'undefined') {
            alert('PDF library is loading. Please try again in a moment.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Set up PDF styling
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 15;
        let yPosition = margin;

        // Header
        doc.setFillColor(61, 153, 145); // Teal color
        doc.rect(0, 0, pageWidth, 35, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('🔬 MicroSaver', pageWidth / 2, 15, { align: 'center' });

        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('Experiment History Report', pageWidth / 2, 25, { align: 'center' });

        yPosition = 45;

        // Report Info
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        const today = new Date();
        const dateStr = formatDate(today);
        doc.text(`Generated: ${dateStr}`, margin, yPosition);
        doc.text(`Total Experiments: ${experiments.length}`, margin, yPosition + 6);

        yPosition += 20;

        // Table Header
        doc.setFillColor(61, 153, 145);
        doc.rect(margin, yPosition, pageWidth - (2 * margin), 8, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');

        const colWidths = {
            date: 30,
            title: 55,
            start: 28,
            end: 28,
            duration: 25
        };

        let xPos = margin + 2;
        doc.text('Date', xPos, yPosition + 5);
        xPos += colWidths.date;
        doc.text('Title', xPos, yPosition + 5);
        xPos += colWidths.title;
        doc.text('Start Time', xPos, yPosition + 5);
        xPos += colWidths.start;
        doc.text('End Time', xPos, yPosition + 5);
        xPos += colWidths.end;
        doc.text('Duration', xPos, yPosition + 5);

        yPosition += 10;

        // Table Rows
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);

        experiments.forEach((exp, index) => {
            // Check if we need a new page
            if (yPosition > pageHeight - 20) {
                doc.addPage();
                yPosition = margin;
            }

            // Alternating row colors
            if (index % 2 === 0) {
                doc.setFillColor(245, 247, 250);
                doc.rect(margin, yPosition - 2, pageWidth - (2 * margin), 8, 'F');
            }

            xPos = margin + 2;

            // Date
            doc.text(exp.date, xPos, yPosition + 4);
            xPos += colWidths.date;

            // Title (truncate if too long)
            const title = exp.title.length > 25 ? exp.title.substring(0, 22) + '...' : exp.title;
            doc.text(title, xPos, yPosition + 4);
            xPos += colWidths.title;

            // Start Time
            doc.text(format12Hour(exp.start_time), xPos, yPosition + 4);
            xPos += colWidths.start;

            // End Time
            doc.text(format12Hour(exp.end_time), xPos, yPosition + 4);
            xPos += colWidths.end;

            // Duration
            doc.text(`${exp.duration_minutes} min`, xPos, yPosition + 4);

            yPosition += 8;
        });

        // Footer
        const footerY = pageHeight - 10;
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('Generated by MicroSaver - Lab Assistant for Students', pageWidth / 2, footerY, { align: 'center' });

        // Generate filename with current date
        const filename = `microsaver_experiment_history_${dateStr}.pdf`;

        // Save the PDF
        doc.save(filename);

        console.log('✅ History exported successfully:', filename);

    } catch (error) {
        console.error('Failed to export history:', error);
        alert('Error exporting history. Please try again.');
    }
}

/**
 * Confirm before clearing history
 * Offers export option
 */
function confirmClearHistory() {
    // Custom confirmation with export option
    const message = 'Do you want to export your experiment history before clearing?\n\n' +
        'Click OK to export and clear\n' +
        'Click Cancel to go back';

    if (confirm(message)) {
        // User wants to export and clear
        exportAndClearHistory();
    } else {
        // Ask if they want to clear without export
        const confirmClear = confirm('Clear history WITHOUT exporting?\n\nThis action cannot be undone.');
        if (confirmClear) {
            clearHistoryWithoutExport();
        }
        // Otherwise do nothing (cancelled)
    }
}

/**
 * Export history then clear
 */
async function exportAndClearHistory() {
    try {
        // First, export the history
        await exportHistory();

        // Small delay to ensure download starts
        setTimeout(async () => {
            // Then clear the history
            await clearAllHistory();
            alert('✅ History exported and cleared successfully!');
        }, 500);

    } catch (error) {
        console.error('Failed to export and clear:', error);
        alert('Error during export. History was NOT cleared.');
    }
}

/**
 * Clear history without export
 */
async function clearHistoryWithoutExport() {
    try {
        await clearAllHistory();
        alert('History cleared.');
    } catch (error) {
        console.error('Failed to clear history:', error);
        alert('Error clearing history.');
    }
}

/**
 * Clear all experiment history from database
 */
async function clearAllHistory() {
    try {
        const experiments = await microSaverDB.getAllExperiments();

        // Delete all experiments
        for (const exp of experiments) {
            await microSaverDB.deleteExperiment(exp.id);
        }

        // Reload to show empty state
        await loadExperimentHistory();

        console.log('✅ All history cleared');

    } catch (error) {
        console.error('Failed to clear all history:', error);
        throw error;
    }
}

/**
 * Format date as YYYY-MM-DD
 */
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Format time as HH:MM (24-hour) - for internal storage
 */
function formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

/**
 * Format time as 12-hour format with AM/PM
 */
function format12Hour(timeString) {
    // timeString can be either a Date object or "HH:MM" string
    let hours, minutes;

    if (timeString instanceof Date) {
        hours = timeString.getHours();
        minutes = timeString.getMinutes();
    } else {
        const [h, m] = timeString.split(':').map(Number);
        hours = h;
        minutes = m;
    }

    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12; // Convert 0 to 12, keep 1-11 as is, convert 13-23 to 1-11
    const displayMinutes = String(minutes).padStart(2, '0');

    return `${displayHours}:${displayMinutes} ${period}`;
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);

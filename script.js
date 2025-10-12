// script.js

// Constants
const SLEEP_CYCLE_MINUTES = 90; 
const PRO_STATUS_KEY = 'sleepcalcProStatus'; // Key for localStorage

// --- Subscription Status Functions ---

/**
 * Checks localStorage for Pro status and initializes UI accordingly.
 */
function checkProStatus() {
    const isPro = localStorage.getItem(PRO_STATUS_KEY) === 'true';
    const proTipsSection = document.getElementById('proTipsSection');
    const proUpgradeBanner = document.querySelector('.pro-upgrade-banner');

    if (isPro) {
        // Unlock: Hide lock message and remove 'locked' class
        if (proTipsSection) {
            proTipsSection.classList.remove('locked');
            proTipsSection.querySelector('h2 i').classList.replace('fa-lock', 'fa-crown'); // Change lock to crown icon
        }
        // Hide upgrade banner
        if (proUpgradeBanner) {
            proUpgradeBanner.style.display = 'none';
        }
    } else {
        // Lock: Ensure 'locked' class is present
        if (proTipsSection) {
            proTipsSection.classList.add('locked');
            proTipsSection.querySelector('h2 i').classList.replace('fa-crown', 'fa-lock');
        }
        // Show upgrade banner
        if (proUpgradeBanner) {
            proUpgradeBanner.style.display = 'block';
        }
    }
}

/**
 * Simulates the payment process and sets the user to Pro.
 */
function handleProUpgrade() {
    // In a real application, this would redirect to a payment page (e.g., Stripe)
    alert('Thank you for upgrading! Your payment of $4.99/mo has been processed. Pro features are now unlocked!');
    
    // Simulate successful payment
    localStorage.setItem(PRO_STATUS_KEY, 'true');
    
    // Refresh the UI
    checkProStatus();
}

// --- Time and Calculation Functions ---

/**
 * Formats a Date object to HH:MM AM/PM string (American standard)
 * @param {Date} date - Time object
 * @returns {string} Formatted time string
 */
function formatTime(date) {
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 o'clock is 12 AM
    minutes = minutes < 10 ? '0' + minutes : minutes;
    return `${hours}:${minutes} ${ampm}`;
}

/**
 * Formats total minutes into H hours M minutes duration string
 * @param {number} totalMinutes - Total minutes
 * @returns {string} Formatted duration string
 */
function formatDuration(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}m`; // US time format for duration
}

/**
 * Renders the calculation results list
 */
function renderResults(containerId, times, startCycles, isWakeUpCalculation) {
    const ul = document.getElementById(containerId);
    ul.innerHTML = ''; 

    const container = ul.parentElement;
    container.style.display = 'block'; 

    times.forEach((time, index) => {
        const li = document.createElement('li');
        const cycles = startCycles + index;
        const totalMinutes = cycles * SLEEP_CYCLE_MINUTES;
        const duration = formatDuration(totalMinutes);
        const formattedTime = formatTime(time);

        let resultText = '';
        if (isWakeUpCalculation) {
            resultText = `Wake up at ${formattedTime}`;
        } else {
            resultText = `Go to sleep at ${formattedTime}`;
        }

        li.innerHTML = `
            <span>${resultText}</span>
            <span class="duration-info">
                ${cycles} Cycles (${duration})
            </span>
        `;
        ul.appendChild(li);
    });
}

/**
 * Calculates optimal bedtime
 */
function calculateBedTime() {
    const wakeUpTimeInput = document.getElementById('wakeUpTime').value;
    if (!wakeUpTimeInput) return;

    const now = new Date();
    const [hours, minutes] = wakeUpTimeInput.split(':').map(Number);
    const wakeUpDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);

    if (wakeUpDate.getTime() < now.getTime()) {
        wakeUpDate.setDate(wakeUpDate.getDate() + 1);
    }

    const suggestedBedTimes = [];
    // Cycles from 6 down to 3 (focusing on 4-6 cycles for optimal rest)
    for (let cycles = 6; cycles >= 3; cycles--) {
        const totalMinutesToSubtract = cycles * SLEEP_CYCLE_MINUTES;
        const bedTimeDate = new Date(wakeUpDate.getTime() - totalMinutesToSubtract * 60000); 
        suggestedBedTimes.push(bedTimeDate);
    }

    renderResults('bedTimeResults', suggestedBedTimes, 6, false);
}

/**
 * Calculates optimal wake-up time
 */
function calculateWakeUpTime() {
    const bedTimeInput = document.getElementById('bedTime').value;
    if (!bedTimeInput) return;

    const now = new Date();
    const [hours, minutes] = bedTimeInput.split(':').map(Number);
    let bedTimeDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);

    // Assume bedtime is today or tomorrow if it passed
    if (bedTimeDate.getTime() < now.getTime() - 2 * 60 * 60000) { 
        bedTimeDate.setDate(bedTimeDate.getDate() + 1);
    }

    const suggestedWakeUpTimes = [];
    // Cycles from 4 to 7 (Standard recommendation range)
    for (let cycles = 4; cycles <= 7; cycles++) {
        const totalMinutesToAdd = cycles * SLEEP_CYCLE_MINUTES;
        const wakeUpTimeDate = new Date(bedTimeDate.getTime() + totalMinutesToAdd * 60000); 
        suggestedWakeUpTimes.push(wakeUpTimeDate);
    }

    renderResults('wakeUpResults', suggestedWakeUpTimes, 4, true);
}


// --- Share Functions (Unchanged) ---

/**
 * Toggles visibility of the share link input
 */
function showShareOptions() {
    const shareOptions = document.getElementById('shareOptions');
    const shareLinkInput = document.getElementById('shareLink');

    if (shareOptions.style.display === 'none' || shareOptions.style.display === '') {
        shareLinkInput.value = window.location.href; 
        shareOptions.style.display = 'block';
    } else {
        shareOptions.style.display = 'none';
    }
}

/**
 * Copies the share link to the clipboard
 */
function copyShareLink() {
    const shareLinkInput = document.getElementById('shareLink');
    
    shareLinkInput.select();
    shareLinkInput.setSelectionRange(0, 99999); 

    try {
        navigator.clipboard.writeText(shareLinkInput.value)
            .then(() => {
                alert('Link successfully copied to clipboard!');
            })
            .catch(err => {
                document.execCommand('copy');
                alert('Link successfully copied to clipboard!');
            });
    } catch (err) {
        document.execCommand('copy');
        alert('Link successfully copied to clipboard!');
    }
    
    shareLinkInput.focus();
}


// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    // Hide results and share link on initial load
    document.getElementById('bedTimeResultsContainer').style.display = 'none';
    document.getElementById('wakeUpResultsContainer').style.display = 'none';
    document.getElementById('shareOptions').style.display = 'none';

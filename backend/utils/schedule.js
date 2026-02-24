const { DateTime } = require('luxon');

// In a real app, holidays would be stored in a database.
const HOLIDAYS = [
    '2026-01-01', // New Year
    '2026-12-25', // Christmas
    // Add other holidays based on year
];

const getWeekNumber = (dateStr) => {
    // Luxon weeks start on Monday. ISO week number can be used, but for a simple "Week 1 vs Week 2" rotation,
    // we can just use `isoWeek % 2 === 1 ? 1 : 2`. 
    // Wait, week 1 vs 2 rotation depends on a base date. Let's use ISO week parity.
    const dt = DateTime.fromISO(dateStr);
    return dt.isValid ? (dt.weekNumber % 2 === 1 ? 1 : 2) : 1;
};

const isWeekend = (dateStr) => {
    const dt = DateTime.fromISO(dateStr);
    return dt.weekday === 6 || dt.weekday === 7; // 6 is Saturday, 7 is Sunday
};

const isHoliday = (dateStr) => {
    return HOLIDAYS.includes(dateStr);
};

const getScheduledBatchForDate = (dateStr) => {
    const dt = DateTime.fromISO(dateStr);
    if (!dt.isValid || isWeekend(dateStr) || isHoliday(dateStr)) return null;

    const weekType = getWeekNumber(dateStr);
    const weekday = dt.weekday; // 1 = Monday, 5 = Friday

    if (weekType === 1) {
        // Week 1: Mon-Wed (1-3) Batch 1, Thu-Fri (4-5) Batch 2
        return weekday <= 3 ? 1 : 2;
    } else {
        // Week 2: Mon-Wed (1-3) Batch 2, Thu-Fri (4-5) Batch 1
        return weekday <= 3 ? 2 : 1;
    }
};

const canBookFloater = (targetDateStr, currentIsoString = null) => {
    // Logic: Can book a floater seat only for TOMORROW, and only if CURRENT time > 3:00 PM.
    // Actually, standardizing checking: targetDate > today && current time > 15:00
    const now = currentIsoString ? DateTime.fromISO(currentIsoString) : DateTime.local({ zone: 'Asia/Kolkata' }); // Assuming IST or server local
    const targetDate = DateTime.fromISO(targetDateStr);

    // They can book next day after 3 PM
    const isTomorrow = targetDate.hasSame(now.plus({ days: 1 }), 'day');
    const isPast3PM = now.hour >= 15;

    return isTomorrow && isPast3PM;
};

module.exports = {
    isWeekend,
    isHoliday,
    getScheduledBatchForDate,
    canBookFloater
};

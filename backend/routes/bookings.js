const express = require('express');
const { protect } = require('../middleware/auth');
const Booking = require('../models/Booking');
const Seat = require('../models/Seat');
const User = require('../models/User');
const { isWeekend, isHoliday, getScheduledBatchForDate, canBookFloater } = require('../utils/schedule');

const router = express.Router();

// GET availability for a date
router.get('/availability/:date', protect, async (req, res) => {
    try {
        const { date } = req.params;

        if (isWeekend(date) || isHoliday(date)) {
            return res.status(400).json({ message: 'Office is closed on weekends and holidays.' });
        }

        const scheduledBatch = getScheduledBatchForDate(date);
        const existingBookings = await Booking.find({ date }).populate('user', 'name role batch');
        const allSeats = await Seat.find();

        // In a real system you'd dynamically map users offline or online.
        // Simplifying: we return seats that are explicitly booked or released.
        // For auto-assignment, we'd need to fetch all users in the scheduled batch
        // and assign them their "normal" seats unless they have a 'released' status.

        res.json({
            scheduledBatch,
            seats: allSeats,
            bookings: existingBookings
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Release Seat (Mark on leave)
router.post('/release', protect, async (req, res) => {
    try {
        const { date } = req.body;
        const userId = req.user._id;

        if (isWeekend(date) || isHoliday(date)) {
            return res.status(400).json({ message: 'Not applicable on weekends/holidays.' });
        }

        // To release a seat, user must be scheduled for that day
        const scheduledBatch = getScheduledBatchForDate(date);
        if (req.user.role === 'standard' && req.user.batch !== scheduledBatch) {
            return res.status(400).json({ message: 'You are not scheduled for this date.' });
        }

        let booking = await Booking.findOne({ date, user: userId });

        if (booking) {
            booking.status = 'released_on_leave';
            await booking.save();
        } else {
            // Find a dummy seat to link, or logic could be simplified 
            // where we insert a released record without a physical seat to just indicate status
            const seat = await Seat.findOne({ type: req.user.role === 'designated' ? 'designated' : 'normal' });
            booking = await Booking.create({
                date,
                user: userId,
                seat: seat._id,
                status: 'released_on_leave' // Means their seat is free for floaters
            });
        }

        res.json({ message: 'Seat released for ' + date, booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Book Floater/Available Seat
router.post('/book', protect, async (req, res) => {
    try {
        const { date, seatId } = req.body;
        const userId = req.user._id;

        if (isWeekend(date) || isHoliday(date)) {
            return res.status(400).json({ message: 'Office closed.' });
        }

        // Check post-3PM rule using utility
        if (!canBookFloater(date)) {
            return res.status(400).json({ message: 'You can only book for tomorrow, after 3 PM today.' });
        }

        // Verify seat is available
        const existing = await Booking.findOne({ date, seat: seatId, status: 'booked' });
        if (existing) {
            return res.status(400).json({ message: 'Seat already booked/occupied.' });
        }

        // Users can only have one active booking per day
        const userBooking = await Booking.findOne({ date, user: userId });
        if (userBooking && userBooking.status === 'booked') {
            return res.status(400).json({ message: 'You already have a seat booked for this date.' });
        }

        const newBooking = await Booking.create({
            date,
            user: userId,
            seat: seatId,
            status: 'booked'
        });

        res.status(201).json(newBooking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

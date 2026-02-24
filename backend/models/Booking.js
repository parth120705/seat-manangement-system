const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seat: { type: mongoose.Schema.Types.ObjectId, ref: 'Seat', required: true },
    status: {
        type: String,
        enum: ['booked', 'released_on_leave'],
        default: 'booked'
    }
}, { timestamps: true });

// Prevent duplicate bookings for a user on the same date unless handled by app logic
bookingSchema.index({ date: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);

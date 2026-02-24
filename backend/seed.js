const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Seat = require('./models/Seat');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_seat_booking');

const seedDatabase = async () => {
    try {
        await User.deleteMany();
        await Seat.deleteMany();

        // Create Seats: 40 Normal, 10 Designated, 10 Floater
        const seatsToInsert = [];
        for (let i = 1; i <= 60; i++) {
            let type = 'normal';
            if (i > 40 && i <= 50) type = 'designated';
            if (i > 50 && i <= 60) type = 'floater';

            seatsToInsert.push({ seatNumber: i, type });
        }
        await Seat.insertMany(seatsToInsert);
        console.log('Seats seeded successfully.');

        // Create some test users
        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash('password123', salt);

        const testUsers = [
            { name: 'Alice (Batch 1)', email: 'alice@example.com', password, role: 'standard', batch: 1 },
            { name: 'Bob (Batch 2)', email: 'bob@example.com', password, role: 'standard', batch: 2 },
            { name: 'Charlie (Designated)', email: 'charlie@example.com', password, role: 'designated' },
            { name: 'Admin', email: 'admin@example.com', password, role: 'admin' },
        ];
        await User.insertMany(testUsers);
        console.log('Users seeded successfully (password: password123).');

        process.exit();
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();

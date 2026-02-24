# Smart Hybrid Seat Booking System - Project Flow

## Overview
This document outlines the architecture and execution flow for the Smart Hybrid Seat Booking System, designed to maximize space utilization for 80 employees sharing a 60-seat workspace.

## System Architecture (MERN Stack)
- **MongoDB**: Stores user profiles, distinct seat types (normal, designated, floater), and daily booking states.
- **Express.js & Node.js**: RESTful API managing schedule constraints, time-based rules, and authentication.
- **React.js & Vite**: Frontend interface with glassmorphism UI, interactive SVG/Grid seat map, and Framer Motion animations.

## Core Application Flow
1. **Authentication Flow**
   - User securely logs in via `/api/auth/login`.
   - JWT tokens are issued and saved in `AuthContext` to protect routes.

2. **Dashboard Initialization**
   - Upon successful login, the user lands on the Dashboard.
   - The application fetches availability data for the selected date (`/api/bookings/availability/:date`).
   - The UI evaluates the current 2-week rotation using `luxon` dates to identify if the current date belongs to `Batch 1` or `Batch 2`.

3. **Booking Logic & Rules Validation**
   - **Weekends/Holidays**: The API strictly blocks any booking or release attempts on these days.
   - **Releasing a Seat**: Users scheduled to be in the office can click "Mark on Leave", executing a POST to `/api/bookings/release`. This marks their auto-assigned seat as `released_on_leave`, opening it up.
   - **Floater Booking**: If an employee is off-schedule, they can book an available floater seat or a released normal seat.
     - *Time Constraint Check*: Floater seats can only be booked for **tomorrow**, and the transaction is only permitted if the current local time is **post 3:00 PM**.

4. **Interactive UI Representation**
   - The `SeatMap` component renders 60 grid items.
   - Seats are color-coded based on backend status:
     - 🟥 Occupied/Booked
     - 🟩 Released/Available for Float
     - 🟪 Designated
     - 🟨 Floater
     - 🟦 Normal (Batch assignment)

## Deployment Pipeline
- Ensure `MongoDB` is running locally or configured via process environment vars.
- `seed.js` script provisions 60 physical seats into the database initially.
- Start backend server on Port 5000.
- Build React application using Vite and serve.

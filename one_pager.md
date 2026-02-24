# Smart Hybrid Seat Booking System

## The Challenge
Optimizing a 60-seat office space for 80 employees split across hybrid work schedules. Ensuring maximum utility by permitting off-schedule employees to utilize office resources, while strictly respecting business rules, team designations, and time boundaries.

## Unique Features & Innovations

✨ **Smart Shift Rotation Algorithm**
- Automatically handles a 2-week rolling schedule constraint.
- Week 1: Mon-Wed (Batch 1), Thu-Fri (Batch 2).
- Week 2: Mon-Wed (Batch 2), Thu-Fri (Batch 1).
- Contextually understands who "owns" the office on a given day without manual admin intervention.

🕰 **Time-Restricted Floater Optimization**
- "Post 3 PM" Logic: Off-schedule employees can only claim floater seats or released standard seats for the *next day* if they book after 3:00 PM. This guarantees that scheduled employees get first priority for sudden shifts in attendance.

🔄 **Frictionless Leave Release**
- 1-Click "Mark on Leave" instantly changes the state of an assigned seat to `released`, automatically rendering it available to off-schedule employees.
- Holiday and weekend booking engines are completely locked down to prevent ghost data.

🎨 **Next-Gen Premium UI/UX**
- **Glassmorphism**: Stunning translucent panels and modern gradients built with TailwindCSS.
- **Micro-Animations**: Real-time visual feedback using `framer-motion` when selecting, hovered, or modifying seats.
- **Seat Mapping**: An interactive 60-seat grid layout providing an instant visual health check of the office floor.

## Tech Stack & Tools

**Frontend Development**
- **React (Vite)**: Lightning-fast builds and HMR.
- **TailwindCSS v4**: Next-generation utility-first styling with PostCSS integration.
- **Framer Motion**: Fluid, physics-based gesture and layout animations.
- **Lucide React**: Clean, consistent vector iconography.

**Backend Engine**
- **Node.js & Express**: High-performance RESTful router.
- **MongoDB & Mongoose**: Flexible, document-oriented schema handling complex state enumerations.
- **Luxon**: Powerful immutable date and timezone parsing (crucial for "Post 3 PM" logic).
- **JWT & Bcrypt**: Industry-standard security and payload encryption.

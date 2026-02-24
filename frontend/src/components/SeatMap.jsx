import { motion } from 'framer-motion';
import { Check, X, User as UserIcon, AlertCircle } from 'lucide-react';

const SeatMap = ({ seats, bookings, onSelectSeat, selectedSeat, loading }) => {

    // Create a helper to check if a seat is booked or released
    const getSeatStatus = (seatId) => {
        const booking = bookings.find(b => b.seat === seatId || b.seat._id === seatId);
        if (!booking) return 'available';
        return booking.status; // 'booked' or 'released_on_leave'
    };

    const getSeatColor = (type, status, isSelected) => {
        if (isSelected) return 'bg-blue-500 border-blue-400 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]';

        if (status === 'booked') return 'bg-slate-700 border-slate-600 opacity-50 cursor-not-allowed';

        if (status === 'released_on_leave') return 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30';

        switch (type) {
            case 'designated':
                return 'bg-purple-500/20 border-purple-500/50 text-purple-300 hover:bg-purple-500/30';
            case 'floater':
                return 'bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/30';
            default: // normal
                return 'bg-slate-700/50 border-slate-600 hover:bg-slate-600 text-slate-300';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="flex gap-4 mb-6 text-sm flex-wrap justify-center">
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-slate-700/50 border border-slate-600"></div> Normal/Available</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-emerald-500/20 border border-emerald-500/50"></div> Released (Leave)</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-purple-500/20 border border-purple-500/50"></div> Designated</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-amber-500/20 border border-amber-500/50"></div> Floater</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-slate-700 border border-slate-600 opacity-50"></div> Booked/Occupied</div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
                {seats.map((seat, i) => {
                    const status = getSeatStatus(seat._id);
                    const isSelected = selectedSeat === seat._id;
                    const isAvailable = status !== 'booked';

                    return (
                        <motion.button
                            key={seat._id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.01 }}
                            disabled={!isAvailable}
                            onClick={() => isAvailable && onSelectSeat(seat._id)}
                            className={`
                relative group aspect-square rounded-xl border flex flex-col items-center justify-center
                transition-all duration-200
                ${getSeatColor(seat.type, status, isSelected)}
              `}
                        >
                            <span className="text-xs font-bold">{seat.seatNumber}</span>
                            {status === 'booked' && (
                                <UserIcon className="w-4 h-4 absolute opacity-40" />
                            )}
                            {isSelected && (
                                <motion.div
                                    layoutId="selected"
                                    className="absolute inset-0 rounded-xl border-2 border-blue-400"
                                />
                            )}
                        </motion.button>
                    );
                })}
            </div>
        </div>
    );
};

export default SeatMap;

import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import SeatMap from '../components/SeatMap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LogOut, Calendar, PlusCircle, UserMinus } from 'lucide-react';
import { DateTime } from 'luxon';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [selectedDate, setSelectedDate] = useState(DateTime.local().toISODate());
    const [availability, setAvailability] = useState({ seats: [], bookings: [], scheduledBatch: null });
    const [loading, setLoading] = useState(true);
    const [selectedSeat, setSelectedSeat] = useState(null);
    const [actionMessage, setActionMessage] = useState({ text: '', type: '' });

    const fetchAvailability = async (date) => {
        setLoading(true);
        try {
            // Proxy not configured, hitting 5000 directly
            const { data } = await axios.get(`http://localhost:5000/api/bookings/availability/${date}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setAvailability(data);
        } catch (err) {
            setActionMessage({ text: err.response?.data?.message || 'Failed to fetch seats', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchAvailability(selectedDate);
        }
    }, [selectedDate, user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleBookSeat = async () => {
        if (!selectedSeat) return;
        try {
            await axios.post('http://localhost:5001/api/bookings/book', {
                date: selectedDate,
                seatId: selectedSeat
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setActionMessage({ text: 'Seat booked successfully!', type: 'success' });
            fetchAvailability(selectedDate);
            setSelectedSeat(null);
        } catch (err) {
            setActionMessage({ text: err.response?.data?.message || 'Failed to book', type: 'error' });
        }
    };

    const handleReleaseSeat = async () => {
        try {
            await axios.post('http://localhost:5001/api/bookings/release', {
                date: selectedDate
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setActionMessage({ text: 'Seat released for leave successfully!', type: 'success' });
            fetchAvailability(selectedDate);
        } catch (err) {
            setActionMessage({ text: err.response?.data?.message || 'Failed to release', type: 'error' });
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-200">
            {/* Navbar */}
            <nav className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center rounded-b-2xl mb-8">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 shadow-lg" />
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                        Smart Hybrid Booking
                    </h1>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm font-medium mr-4">
                        Hi, {user?.name}
                        <span className="ml-2 px-2 py-1 rounded bg-slate-800 text-xs border border-slate-700">
                            {user?.role === 'standard' ? `Batch ${user?.batch}` : user?.role}
                        </span>
                    </span>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition border border-slate-700 text-sm"
                    >
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto px-6 pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Controls */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="glass p-6 rounded-2xl">
                            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-blue-400" /> Date Selection
                            </h2>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                            />
                            {availability.scheduledBatch && (
                                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg text-sm text-blue-200">
                                    Scheduled Batch for this day: <strong className="text-blue-400">{availability.scheduledBatch}</strong>
                                </div>
                            )}
                        </div>

                        <div className="glass p-6 rounded-2xl">
                            <h2 className="text-lg font-semibold mb-4">Actions</h2>

                            {actionMessage.text && (
                                <div className={`mb-4 p-3 rounded-lg text-sm ${actionMessage.type === 'error' ? 'bg-red-500/20 text-red-200 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'}`}>
                                    {actionMessage.text}
                                </div>
                            )}

                            <div className="space-y-3">
                                <button
                                    onClick={handleBookSeat}
                                    disabled={!selectedSeat}
                                    className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <PlusCircle className="w-5 h-5" />
                                    Book Selected Seat
                                </button>

                                <button
                                    onClick={handleReleaseSeat}
                                    className="w-full flex justify-center items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-3 px-4 rounded-lg transition border border-slate-600"
                                >
                                    <UserMinus className="w-5 h-5" />
                                    Mark on Leave (Release Seat)
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Seat Map */}
                    <div className="lg:col-span-2">
                        <div className="glass p-6 rounded-2xl min-h-[500px]">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-semibold">Seat Availability Mapping</h2>
                                <div className="text-sm text-slate-400">
                                    {availability.seats.length} total seats
                                </div>
                            </div>

                            <SeatMap
                                seats={availability.seats}
                                bookings={availability.bookings}
                                onSelectSeat={setSelectedSeat}
                                selectedSeat={selectedSeat}
                                loading={loading}
                            />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;

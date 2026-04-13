import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../api/client";
import SeatGrid from "../components/SeatGrid";

const CATEGORY_EMOJI = {
  "Standup Comedy": "🎤", "Concert": "🎵", "Theatre": "🎭",
  "Festival": "🎪", "Sports": "🏟️", "Conference": "🧠", "Other": "✨",
};

function EventBookingPage() {
  const { eventId, slotId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent]           = useState(null);
  const [seatState, setSeatState]   = useState({ bookedSeats: [], lockedSeats: [] });
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const slot = useMemo(() => event?.slots?.find((s) => s._id === slotId), [event, slotId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [eventRes, seatRes] = await Promise.all([
        api.get(`/events/${eventId}`),
        api.get(`/booking/seats/status/${slotId}`),
      ]);
      setEvent(eventRes.data);
      setSeatState(seatRes.data);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load booking details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [eventId, slotId]);

  const toggleSeat = (label) =>
    setSelectedSeats((cur) =>
      cur.includes(label) ? cur.filter((s) => s !== label) : [...cur, label]
    );

  const proceedToPayment = async () => {
    if (!slot || selectedSeats.length === 0) { setError("Select at least one seat."); return; }
    setSubmitting(true);
    setError("");
    try {
      await api.post("/booking/seats/lock", { showId: slotId, seatNumbers: selectedSeats });

      const res = await api.post("/booking/bookings", {
        movieId:       eventId,
        movieTitle:    event.title,
        showId:        slotId,
        showStartTime: slot.startTime,
        amount:        slot.price * selectedSeats.length,
        seatNumbers:   selectedSeats,
      });

      navigate(`/payment/${res.data._id}`);
    } catch (e) {
      setError(e.response?.data?.message || "Unable to create booking.");
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-shell text-center text-white/60">Loading seat map...</div>;
  if (!event || !slot) return <div className="page-shell text-center text-white/60">Slot not found.</div>;

  const emoji = CATEGORY_EMOJI[event.category] || "✨";

  return (
    <div className="page-shell">
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <SeatGrid
          totalSeats={slot.totalSeats}
          bookedSeats={seatState.bookedSeats}
          lockedSeats={seatState.lockedSeats}
          selectedSeats={selectedSeats}
          onToggleSeat={toggleSeat}
        />

        <div className="glass-panel rounded-[2rem] p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-amber-200/70">{emoji} {event.category}</p>
          <h1 className="title-font mt-3 text-3xl font-semibold">{event.title}</h1>
          <p className="mt-1 text-sm text-white/50 italic">{event.artist}</p>
          <p className="mt-3 text-sm text-white/65">
            {slot.venueName} · {slot.city} · {slot.section}
          </p>
          <p className="mt-2 text-sm text-white/80">{new Date(slot.startTime).toLocaleString()}</p>

          <div className="mt-6 space-y-3 rounded-3xl border border-white/10 bg-black/20 p-5">
            <div className="flex items-center justify-between">
              <span className="text-white/60">Selected seats</span>
              <span>{selectedSeats.length ? selectedSeats.join(", ") : "None"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Ticket price</span>
              <span>₹{slot.price}</span>
            </div>
            <div className="flex items-center justify-between text-lg font-semibold">
              <span>Total</span>
              <span className="text-amber-200">₹{slot.price * selectedSeats.length}</span>
            </div>
          </div>

          {error && <p className="mt-4 text-sm text-red-300">{error}</p>}

          <button
            type="button"
            disabled={submitting || selectedSeats.length === 0}
            onClick={proceedToPayment}
            className="mt-6 w-full rounded-2xl bg-amber-300 px-4 py-3 font-semibold text-black transition hover:bg-amber-200 disabled:opacity-60"
          >
            {submitting ? "Locking seats…" : "Proceed to Payment →"}
          </button>
        </div>
      </motion.section>
    </div>
  );
}

export default EventBookingPage;

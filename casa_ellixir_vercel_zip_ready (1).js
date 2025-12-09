// ---------------------------
// StackBlitz Ready React Project
// ---------------------------
// File structure:
// src/
//   App.jsx           <- main component with BookingApp code
// package.json        <- dependencies included automatically by StackBlitz

// ---------------------------
// src/App.jsx
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { v4 as uuidv4 } from "uuid";

export default function App() {
  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const [reservations, setReservations] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  // LocalStorage Persistence
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("reservations") || "[]");
      setReservations(stored);
    } catch {}
  }, []);

  const saveToStorage = (data) => {
    localStorage.setItem("reservations", JSON.stringify(data));
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setDate("");
    setTime("");
    setNotes("");
    setEditingId(null);
  };

  const addOrUpdateReservation = () => {
    if (!name || !email || !date || !time) return alert("Please fill all required fields");

    if (editingId) {
      const updated = reservations.map(r => r.id === editingId ? { ...r, name, email, date, time, notes } : r);
      setReservations(updated);
      saveToStorage(updated);
    } else {
      const newRes = { id: uuidv4(), name, email, date, time, notes, paid: false };
      const updated = [...reservations, newRes];
      setReservations(updated);
      saveToStorage(updated);
    }

    resetForm();
  };

  const editReservation = (id) => {
    const r = reservations.find(x => x.id === id);
    if (!r) return;
    setEditingId(id);
    setName(r.name);
    setEmail(r.email);
    setDate(r.date);
    setTime(r.time);
    setNotes(r.notes || "");
  };

  const deleteReservation = (id) => {
    if (!confirm("Delete this reservation?")) return;
    const updated = reservations.filter(r => r.id !== id);
    setReservations(updated);
    saveToStorage(updated);
  };

  const togglePaid = (id) => {
    const updated = reservations.map(r => r.id === id ? { ...r, paid: !r.paid } : r);
    setReservations(updated);
    saveToStorage(updated);
  };

  // Calendar helpers
  const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const firstDayOfMonth = (y, m) => new Date(y, m, 1).getDay();
  const totalDays = daysInMonth(viewYear, viewMonth);
  const startOffset = firstDayOfMonth(viewYear, viewMonth);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else setViewMonth(m => m + 1);
  };

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleString(undefined, { month: "long", year: "numeric" });
  }, [viewYear, viewMonth]);

  return (
    <div style={{ minHeight: '100vh', padding: '1rem', backgroundColor: '#E0F7FA' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '1rem' }}>CASA ELLIXIR RESORT</h1>
      <div style={{ maxWidth: '400px', margin: '0 auto' }}>
        <input placeholder="Customer name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <textarea placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button onClick={addOrUpdateReservation}>{editingId ? 'Update' : 'Add'} Reservation</button>
        <button onClick={resetForm}>Clear</button>
      </div>
      <div style={{ marginTop: '2rem' }}>
        <h2>{monthLabel}</h2>
        <button onClick={prevMonth}>Prev</button>
        <button onClick={nextMonth}>Next</button>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {Array.from({ length: startOffset }).map((_, i) => <div key={`empty-${i}`} style={{ width: '14.28%', height: '50px' }}></div>)}
          {Array.from({ length: totalDays }).map((_, idx) => {
            const dayNum = idx + 1;
            const iso = new Date(viewYear, viewMonth, dayNum).toISOString().slice(0,10);
            const dayReservations = reservations.filter(r => r.date === iso);
            return (
              <div key={iso} style={{ width: '14.28%', border: '1px solid #ccc', padding: '2px', marginBottom: '2px' }}>
                <div>{dayNum} ({dayReservations.length} bookings)</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

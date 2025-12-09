<script setup>
import HelloWorld from './components/HelloWorld.vue'
</script>

<template>
  <div>
    <a href="https://vite.dev" target="_blank">
      <img src="/vite.svg" class="logo" alt="Vite logo" />
    </a>
    <a href="https://vuejs.org/" target="_blank">
      <img src="./assets/vue.svg" class="logo vue" alt="Vue logo" />
    </a>
  </div>
  <HelloWorld msg="Vite + Vue" />
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
import { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { motion } from "framer-motion";
import { Calendar } from "lucide-react";

export default function App() {
  const [selectedDate, setSelectedDate] = useState(null);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [paid, setPaid] = useState(false);
  const [reservations, setReservations] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // Load saved data
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("casa-reservations") || "[]");
    setReservations(saved);
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem("casa-reservations", JSON.stringify(reservations));
  }, [reservations]);

  // Generate current month calendar
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const days = [];
  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push(new Date(year, month, i));
  }

  // Find reservations for a day
  const reservationsForDate = (d) =>
    reservations.filter((r) => r.date === d.toDateString());

  const handleSave = () => {
    if (!selectedDate) return alert("Please select a date.");
    if (!name.trim()) return alert("Name required.");

    if (editingId) {
      // Update existing reservation
      setReservations((prev) =>
        prev.map((r) =>
          r.id === editingId
            ? { ...r, name, notes, paid }
            : r
        )
      );
    } else {
      // Add new reservation
      setReservations((prev) => [
        ...prev,
        { id: uuidv4(), name, notes, paid, date: selectedDate.toDateString() },
      ]);
    }

    resetForm();
  };

  const resetForm = () => {
    setName("");
    setNotes("");
    setPaid(false);
    setEditingId(null);
  };

  const handleEdit = (res) => {
    setEditingId(res.id);
    setName(res.name);
    setNotes(res.notes);
    setPaid(res.paid);
    setSelectedDate(new Date(res.date));
  };

  const handleDelete = (id) => {
    if (confirm("Delete this reservation?")) {
      setReservations((prev) => prev.filter((r) => r.id !== id));
    }
  };

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        background: "#e8f4ff",
        minHeight: "100vh",
        padding: "20px",
      }}
    >
      <h1 style={{ textAlign: "center", fontSize: "28px", marginBottom: "15px" }}>
        🌴 CASA ELLIXIR RESORT — Booking Calendar
      </h1>

      {/* Calendar */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: "8px",
          margin: "20px auto",
          maxWidth: "900px",
        }}
      >
        {days.map((d) => {
          const resList = reservationsForDate(d);
          return (
            <motion.div
              key={d}
              whileHover={{ scale: 1.03 }}
              onClick={() => setSelectedDate(d)}
              style={{
                padding: "10px",
                background: selectedDate?.toDateString() === d.toDateString()
                  ? "#a6d8ff"
                  : "#fff",
                borderRadius: "10px",
                boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
                cursor: "pointer",
              }}
            >
              <strong>{d.getDate()}</strong>
              <div style={{ fontSize: "12px", marginTop: "4px" }}>
                {resList.length > 0 ? (
                  resList.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        marginTop: "4px",
                        padding: "4px",
                        background: r.paid ? "#d4ffd6" : "#ffe4d4",
                        borderRadius: "5px",
                        fontSize: "11px",
                      }}
                    >
                      {r.name} ({r.paid ? "Paid" : "Unpaid"})
                    </div>
                  ))
                ) : (
                  <span style={{ opacity: 0.5 }}>No bookings</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Booking Form */}
      <div
        style={{
          marginTop: "30px",
          padding: "20px",
          background: "#fff",
          borderRadius: "12px",
          boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
          maxWidth: "600px",
          marginInline: "auto",
        }}
      >
        <h2>
          <Calendar size={22} style={{ verticalAlign: "middle" }} />{" "}
          {editingId ? "Edit Reservation" : "Add Reservation"}
        </h2>

        <p>Date: <strong>{selectedDate ? selectedDate.toDateString() : "None selected"}</strong></p>

        <input
          placeholder="Guest Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: "100%", padding: "10px", marginTop: "10px" }}
        />

        <textarea
          placeholder="Notes..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "10px",
            height: "80px",
          }}
        ></textarea>

        <label style={{ display: "flex", marginTop: "10px", gap: "10px" }}>
          <input
            type="checkbox"
            checked={paid}
            onChange={(e) => setPaid(e.target.checked)}
          />
          Mark as Paid
        </label>

        <button
          onClick={handleSave}
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "15px",
            background: "#0099ff",
            color: "white",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
          }}
        >
          {editingId ? "Save Changes" : "Add Reservation"}
        </button>

        {editingId && (
          <button
            onClick={resetForm}
            style={{
              width: "100%",
              padding: "10px",
              marginTop: "10px",
              background: "#ccc",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Cancel Edit
          </button>
        )}

        <hr style={{ margin: "20px 0" }} />

        <h3>Reservations for {selectedDate?.toDateString()}</h3>

        {(selectedDate &&
          reservationsForDate(selectedDate).map((r) => (
            <div
              key={r.id}
              style={{
                background: "#f5f5f5",
                padding: "10px",
                borderRadius: "8px",
                marginTop: "10px",
              }}
            >
              <strong>{r.name}</strong> — {r.paid ? "Paid" : "Unpaid"}
              <br />
              <em>{r.notes}</em>

              <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
                <button
                  onClick={() => handleEdit(r)}
                  style={{ padding: "6px 10px" }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(r.id)}
                  style={{ padding: "6px 10px", background: "#ff6b6b", color: "white" }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))) || <p>No reservations for this day.</p>}
      </div>
    </div>
  );
}

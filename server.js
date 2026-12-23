const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ========== SUPABASE CONFIG ==========
const SUPABASE_URL = 'https://gobfxmfrwsuucigqyhre.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvYmZ4bWZyd3N1dWNpZ3F5aHJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwNDEwMjcsImV4cCI6MjExMzYxNzAyN30.cckKxCtGRpTsVZCT3UKKmyXnTiPP9_HkFfXpELInC7A';

function supabaseHeaders() {
  return {
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
  };
}
// ======================================

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Routes ---

// Get all services
app.get('/api/services', (req, res) => {
  const SERVICES = [
    { id: 1, name: 'Plain Nails', price: 30, description: 'Simple polish application, clean and classic', duration: '45 min' },
    { id: 2, name: 'Nails with Design', price: 40, description: 'Custom nail art and designs', duration: '60 min' },
  ];
  res.json(SERVICES);
});

// Get all appointments
app.get('/api/appointments', async (req, res) => {
  try {
    const response = await fetch(`${SUPABASE_URL}appointments?order=created_at.desc`, {
      headers: supabaseHeaders(),
    });
    const appointments = await response.json();
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new appointment
app.post('/api/appointments', async (req, res) => {
  const { customer_name, customer_email, customer_phone, service, service_price, appointment_date, appointment_time, notes } = req.body;

  if (!customer_name || !customer_email || !customer_phone || !service || !appointment_date || !appointment_time) {
    return res.status(400).json({ error: 'All required fields must be filled' });
  }

  try {
    const response = await fetch(`${SUPABASE_URL}appointments`, {
      method: 'POST',
      headers: { ...supabaseHeaders(), Prefer: 'return=representation' },
      body: JSON.stringify({
        customer_name,
        customer_email,
        customer_phone,
        service,
        service_price: service_price || 0,
        appointment_date,
        appointment_time,
        notes: notes || '',
        status: 'pending',
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Booking failed');
    res.json({ id: data[0].id, message: 'Appointment booked successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update appointment status
app.patch('/api/appointments/:id/status', async (req, res) => {
  const id = req.params.id;
  const { status } = req.body;

  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const response = await fetch(`${SUPABASE_URL}appointments?id=eq.${id}`, {
      method: 'PATCH',
      headers: { ...supabaseHeaders(), Prefer: 'return=representation' },
      body: JSON.stringify({ status }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Update failed');
    if (data.length === 0) return res.status(404).json({ error: 'Appointment not found' });
    res.json({ message: 'Appointment status updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete an appointment
app.delete('/api/appointments/:id', async (req, res) => {
  const id = req.params.id;

  try {
    const response = await fetch(`${SUPABASE_URL}appointments?id=eq.${id}`, {
      method: 'DELETE',
      headers: supabaseHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Delete failed');
    res.json({ message: 'Appointment deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Nail Painting Service server running on http://localhost:${PORT}`);
});
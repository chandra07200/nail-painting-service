const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- JSON file database helpers ---
function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { appointments: [] };
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return { appointments: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

let db = readData();

// --- Routes ---

// Get all services
app.get('/api/services', (req, res) => {
  const services = [
    { id: 1, name: 'Classic Manicure', price: 35, description: 'Nail shaping, cuticle care, and polish application', duration: '45 min' },
    { id: 2, name: 'Gel Manicure', price: 45, description: 'Long-lasting gel polish with UV cure', duration: '60 min' },
    { id: 3, name: 'Acrylic Full Set', price: 65, description: 'Full acrylic nail extensions with shaping', duration: '90 min' },
    { id: 4, name: 'Acrylic Fill', price: 40, description: 'Fill-in for existing acrylic nails', duration: '45 min' },
    { id: 5, name: 'Nail Art Design', price: 25, description: 'Custom nail art per nail (add-on)', duration: '30 min' },
    { id: 6, name: 'Spa Pedicure', price: 55, description: 'Relaxing foot soak, exfoliation, and polish', duration: '60 min' },
  ];
  res.json(services);
});

// Get all appointments
app.get('/api/appointments', (req, res) => {
  db = readData();
  const appointments = [...db.appointments].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(appointments);
});

// Create a new appointment
app.post('/api/appointments', (req, res) => {
  const { customer_name, customer_email, customer_phone, service, service_price, appointment_date, appointment_time, notes } = req.body;

  if (!customer_name || !customer_email || !customer_phone || !service || !appointment_date || !appointment_time) {
    return res.status(400).json({ error: 'All required fields must be filled' });
  }

  db = readData();
  const newId = db.appointments.length > 0 ? Math.max(...db.appointments.map(a => a.id)) + 1 : 1;
  const appointment = {
    id: newId,
    customer_name,
    customer_email,
    customer_phone,
    service,
    service_price: service_price || 0,
    appointment_date,
    appointment_time,
    notes: notes || '',
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  db.appointments.push(appointment);
  writeData(db);

  res.json({ id: newId, message: 'Appointment booked successfully' });
});

// Update appointment status
app.patch('/api/appointments/:id/status', (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;

  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  db = readData();
  const appt = db.appointments.find(a => a.id === id);
  if (!appt) {
    return res.status(404).json({ error: 'Appointment not found' });
  }

  appt.status = status;
  writeData(db);

  res.json({ message: 'Appointment status updated' });
});

// Delete an appointment
app.delete('/api/appointments/:id', (req, res) => {
  const id = parseInt(req.params.id);
  db = readData();
  const index = db.appointments.findIndex(a => a.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Appointment not found' });
  }

  db.appointments.splice(index, 1);
  writeData(db);

  res.json({ message: 'Appointment deleted' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Nail Painting Service server running on http://localhost:${PORT}`);
});
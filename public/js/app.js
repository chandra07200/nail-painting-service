// API base URL (same origin)
const API = '/api';

// --- Load Services ---
async function loadServices() {
  try {
    const res = await fetch(`${API}/services`);
    const services = await res.json();
    const grid = document.getElementById('services-grid');
    grid.innerHTML = services.map(s => `
      <div class="service-card">
        <h3>${s.name}</h3>
        <p>${s.description}</p>
        <div class="price">$${s.price}</div>
        <div class="duration">${s.duration}</div>
      </div>
    `).join('');
  } catch (err) {
    console.error('Error loading services:', err);
  }
}

// --- Populate Service Select ---
async function populateServiceSelect() {
  try {
    const res = await fetch(`${API}/services`);
    const services = await res.json();
    const select = document.getElementById('service-select');
    select.innerHTML = '<option value="">-- Choose a service --</option>' +
      services.map(s => `<option value="${s.name}" data-price="${s.price}">${s.name} - $${s.price}</option>`).join('');
  } catch (err) {
    console.error('Error populating services:', err);
  }
}

// --- Set min date to today ---
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('appointment-date').min = today;
});

// --- Booking Form ---
document.getElementById('booking-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('booking-message');
  msg.innerHTML = '';
  msg.style.color = '';

  const serviceSelect = document.getElementById('service-select');
  const selectedOption = serviceSelect.options[serviceSelect.selectedIndex];
  const servicePrice = selectedOption.dataset.price || 0;

  const payload = {
    customer_name: document.getElementById('customer-name').value,
    customer_email: document.getElementById('customer-email').value,
    customer_phone: document.getElementById('customer-phone').value,
    service: serviceSelect.value,
    service_price: parseFloat(servicePrice),
    appointment_date: document.getElementById('appointment-date').value,
    appointment_time: document.getElementById('appointment-time').value,
    notes: document.getElementById('notes').value,
  };

  try {
    const res = await fetch(`${API}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Booking failed');
    msg.style.color = 'var(--success)';
    msg.textContent = '✅ ' + data.message;
    document.getElementById('booking-form').reset();
  } catch (err) {
    msg.style.color = 'var(--danger)';
    msg.textContent = '❌ ' + err.message;
  }
});
// --- Admin Dashboard ---
let appointments = [];

async function loadAppointments() {
  try {
    const res = await fetch(`${API}/appointments`);
    appointments = await res.json();
    renderAppointments(appointments);
  } catch (err) {
    console.error('Error loading appointments:', err);
  }
}

function renderAppointments(list) {
  const tbody = document.getElementById('appointments-tbody');
  tbody.innerHTML = list.map(appt => `
    <tr>
      <td>#${appt.id}</td>
      <td>${appt.customer_name}</td>
      <td>${appt.service}</td>
      <td>${appt.appointment_date}</td>
      <td>${appt.appointment_time}</td>
      <td>$${appt.service_price}</td>
      <td><span class="status-badge status-${appt.status}">${appt.status}</span></td>
      <td>
        <select class="status-select" data-id="${appt.id}">
          <option value="pending" ${appt.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="confirmed" ${appt.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
          <option value="completed" ${appt.status === 'completed' ? 'selected' : ''}>Completed</option>
          <option value="cancelled" ${appt.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
        <button class="btn-action delete" onclick="deleteAppointment(${appt.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

// Status change
document.getElementById('appointments-table').addEventListener('change', async (e) => {
  if (e.target.classList.contains('status-select')) {
    const id = e.target.dataset.id;
    const status = e.target.value;
    try {
      const res = await fetch(`${API}/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Update failed');
      loadAppointments();
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  }
});

// Delete
window.deleteAppointment = async (id) => {
  if (!confirm('Delete this appointment?')) return;
  try {
    const res = await fetch(`${API}/appointments/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    loadAppointments();
  } catch (err) {
    alert('Failed to delete: ' + err.message);
  }
};

// Search + filter
document.getElementById('admin-search').addEventListener('input', (e) => {
  const term = e.target.value.toLowerCase();
  const status = document.getElementById('admin-status-filter').value;
  const filtered = appointments.filter(a => {
    const matchText = a.customer_name.toLowerCase().includes(term) ||
      a.service.toLowerCase().includes(term);
    const matchStatus = !status || a.status === status;
    return matchText && matchStatus;
  });
  renderAppointments(filtered);
});

document.getElementById('admin-status-filter').addEventListener('change', (e) => {
  const term = document.getElementById('admin-search').value.toLowerCase();
  const status = e.target.value;
  const filtered = appointments.filter(a => {
    const matchText = a.customer_name.toLowerCase().includes(term) ||
      a.service.toLowerCase().includes(term);
    const matchStatus = !status || a.status === status;
    return matchText && matchStatus;
  });
  renderAppointments(filtered);
});

document.getElementById('admin-refresh').addEventListener('click', loadAppointments);

// --- Init ---
loadServices();
populateServiceSelect();

// Load admin only if on admin section (simple check)
if (document.getElementById('appointments-table')) {
  loadAppointments();
}
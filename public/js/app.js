// ========== ADMIN LOGIN SETTINGS ==========
const ADMIN_PASSWORD = 'glow2026@#'; // Change this to your own password
// ==========================================

// API base URL (same origin)
const API = '/api';

// --- Login Functions ---
function isLoggedIn() {
  return sessionStorage.getItem('admin_logged_in') === 'true';
}

function showLoginModal() {
  document.getElementById('login-modal').classList.add('active');
}

function hideLoginModal() {
  document.getElementById('login-modal').classList.remove('active');
}

function showAdmin() {
  const admin = document.getElementById('admin');
  const navLink = document.getElementById('admin-nav-link');
  const logout = document.getElementById('admin-logout');
  if (admin) admin.classList.add('visible');
  if (navLink) navLink.style.display = 'none';
  if (logout) logout.style.display = 'block';
  loadAppointments();
}

function hideAdmin() {
  const admin = document.getElementById('admin');
  const navLink = document.getElementById('admin-nav-link');
  const logout = document.getElementById('admin-logout');
  if (admin) admin.classList.remove('visible');
  if (navLink) navLink.style.display = 'block';
  if (logout) logout.style.display = 'none';
}

// Login form handler
document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const password = document.getElementById('login-password').value;
  const error = document.getElementById('login-error');

  if (password === ADMIN_PASSWORD) {
    sessionStorage.setItem('admin_logged_in', 'true');
    hideLoginModal();
    document.getElementById('login-password').value = '';
    error.style.display = 'none';
    showAdmin();
  } else {
    error.style.display = 'block';
    error.textContent = 'Incorrect password. Try again.';
  }
});

// Logout handler
document.getElementById('admin-logout').addEventListener('click', (e) => {
  e.preventDefault();
  sessionStorage.removeItem('admin_logged_in');
  hideAdmin();
});

// Close modal when clicking X
document.querySelector('.close-btn').addEventListener('click', hideLoginModal);

// Close modal when clicking outside
document.getElementById('login-modal').addEventListener('click', (e) => {
  if (e.target.id === 'login-modal') hideLoginModal();
});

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

// --- Load Portfolio ---
const PORTFOLIO_ITEMS = [
  { title: 'Floral Gel Design', image: 'https://images.unsplash.com/photo-1606971509272-2772be91a77a?w=400&h=400&fit=crop', description: 'Delicate hand-painted flowers on gel base' },
  { title: 'Classic French', image: 'https://images.unsplash.com/photo-1544504551-e8e3bd99487c?w=400&h=400&fit=crop', description: 'Timeless French tip manicure' },
  { title: 'Acrylic Extensions', image: 'https://images.unsplash.com/photo-1623954186100-0c007ba5e465?w=400&h=400&fit=crop', description: 'Long acrylic nails with nude finish' },
  { title: 'Glitter Ombre', image: 'https://images.unsplash.com/photo-1595883941742-e3c899764c1e?w=400&h=400&fit=crop', description: 'Sparkling gradient nail art' },
  { title: 'Marble Effect', image: 'https://images.unsplash.com/photo-1588676759353-1c85409648ad?w=400&h=400&fit=crop', description: 'Elegant white marble nail design' },
  { title: 'Bold Red', image: 'https://images.unsplash.com/photo-1621006124870-127891ca2929?w=400&h=400&fit=crop', description: 'Vibrant red classic polish' },
];

function loadPortfolio() {
  const grid = document.getElementById('portfolio-grid');
  if (!grid) return;
  grid.innerHTML = PORTFOLIO_ITEMS.map(item => `
    <div class="portfolio-item">
      <img src="${item.image}" alt="${item.title}" loading="lazy" />
      <div class="portfolio-overlay">
        <h3>${item.title}</h3>
        <p>${item.description}</p>
      </div>
    </div>
  `).join('');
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
loadPortfolio();

// Admin link click - show login modal
document.getElementById('admin-nav-link').addEventListener('click', (e) => {
  e.preventDefault();
  if (isLoggedIn()) {
    showAdmin();
  } else {
    showLoginModal();
  }
});

// Check login state on page load
if (isLoggedIn()) {
  showAdmin();
} else {
  hideAdmin();
}
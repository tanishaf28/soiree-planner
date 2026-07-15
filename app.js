// ---- Configuration -------------------------------------------------

// Opening night's golden hour. Adjust to match the real date/time of your soirée.
const GOLDEN_HOUR = new Date('2026-07-18T19:45:00');

const DIETS = ['none', 'vegetarian', 'vegan', 'gluten-free'];

const GUESTS = [
  { name: 'Priya Nair', rsvp: 'yes', plusOne: 'Dev Nair', diet: 'vegetarian' },
  { name: 'Marcus Lee', rsvp: 'yes', plusOne: '—', diet: 'none' },
  { name: 'Sofia Alvarez', rsvp: 'maybe', plusOne: 'TBD', diet: 'gluten-free' },
  { name: 'Jordan Blake', rsvp: 'yes', plusOne: 'Casey Blake', diet: 'vegan' },
  { name: 'Amara Obi', rsvp: 'no', plusOne: '—', diet: 'none' },
  { name: 'Tom Reilly', rsvp: 'maybe', plusOne: '—', diet: 'gluten-free' },
];

// Fire code caps attendance at this many confirmed guests (including plus-ones).
const GUEST_CAP = 120;

const WAITLIST = [];

// Venue has 15 round tables, 8 seats apiece.
const TABLE_COUNT = 15;
const SEATS_PER_TABLE = 8;

const DRINKS = [
  { night: 'Night One', name: 'Peach Sunset Spritz', desc: 'Prosecco, peach purée, and a splash of soda.', icon: '🥂' },
  { night: 'Night Two', name: 'Smoky Paloma', desc: 'Mezcal, grapefruit, lime, and a chili-salt rim.', icon: '🍹' },
  { night: 'Night Three', name: 'Golden Hour Mule', desc: 'Bourbon, ginger beer, and a squeeze of honey-lime.', icon: '🍯' },
];

// ---- Guest list ------------------------------------------------------

function rsvpBadge(rsvp) {
  const labels = { yes: 'Yes', maybe: 'Maybe', no: 'No' };
  return `<span class="rsvp-badge rsvp-${rsvp}">${labels[rsvp] ?? rsvp}</span>`;
}

function dietBadge(diet) {
  const labels = { none: 'None', vegetarian: 'Vegetarian', vegan: 'Vegan', 'gluten-free': 'Gluten-Free' };
  return `<span class="diet-badge diet-${diet}">${labels[diet] ?? diet}</span>`;
}

// A confirmed "yes" guest takes 1 spot, plus 1 more if they're bringing a plus-one.
function partySize(guest) {
  return 1 + (guest.plusOne && guest.plusOne !== '—' ? 1 : 0);
}

function confirmedCount() {
  return GUESTS
    .filter(guest => guest.rsvp === 'yes')
    .reduce((total, guest) => total + partySize(guest), 0);
}

function spotsRemaining() {
  return Math.max(0, GUEST_CAP - confirmedCount());
}

function renderGuestList() {
  const tbody = document.getElementById('guest-list');
  tbody.innerHTML = GUESTS.map(guest => `
    <tr>
      <td>${guest.name}</td>
      <td>${rsvpBadge(guest.rsvp)}</td>
      <td>${guest.plusOne}</td>
      <td>${dietBadge(guest.diet)}</td>
    </tr>
  `).join('');
}

function renderCapStatus() {
  const el = document.getElementById('cap-status');
  const remaining = spotsRemaining();
  el.textContent = remaining > 0
    ? `${remaining} of ${GUEST_CAP} spots remaining.`
    : `Fire code limit reached — new RSVPs join the waitlist.`;
}

function renderWaitlist() {
  const tbody = document.getElementById('waitlist');

  if (WAITLIST.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state">No one's waitlisted — yet!</td></tr>`;
    return;
  }

  tbody.innerHTML = WAITLIST.map(guest => `
    <tr>
      <td>${guest.name}</td>
      <td>${rsvpBadge(guest.rsvp)}</td>
      <td>${guest.plusOne}</td>
      <td>${dietBadge(guest.diet)}</td>
    </tr>
  `).join('');
}

// ---- Dietary summary ---------------------------------------------------

function dietCounts() {
  const counts = { none: 0, vegetarian: 0, vegan: 0, 'gluten-free': 0 };
  GUESTS
    .filter(guest => guest.rsvp === 'yes')
    .forEach(guest => { counts[guest.diet] = (counts[guest.diet] ?? 0) + 1; });
  return counts;
}

function renderDietSummary() {
  const container = document.getElementById('diet-summary');
  const counts = dietCounts();
  const labels = { none: 'None', vegetarian: 'Vegetarian', vegan: 'Vegan', 'gluten-free': 'Gluten-Free' };

  container.innerHTML = DIETS.map(diet => `
    <div class="diet-count diet-count-${diet}">
      <span class="diet-count-label">${labels[diet]}</span>
      <span class="diet-count-value">${counts[diet]}</span>
    </div>
  `).join('');
}

// ---- Seating chart ------------------------------------------------------

// Fills tables in RSVP order, keeping each guest and their plus-one at the
// same table. A party that doesn't fit in what's left of a table spills over
// to the next table rather than splitting the couple.
function assignSeats() {
  const tables = Array.from({ length: TABLE_COUNT }, () => []);
  let tableIndex = 0;

  for (const guest of GUESTS.filter(g => g.rsvp === 'yes')) {
    const party = [{ name: guest.name, diet: guest.diet }];
    if (guest.plusOne && guest.plusOne !== '—') {
      party.push({ name: guest.plusOne, diet: guest.diet });
    }

    if (tables[tableIndex].length + party.length > SEATS_PER_TABLE) tableIndex++;
    if (tableIndex >= TABLE_COUNT) break; // guest cap keeps this from happening

    tables[tableIndex].push(...party);
  }

  return tables;
}

function renderSeatingChart() {
  const container = document.getElementById('seating-chart');
  const tables = assignSeats();

  container.innerHTML = tables.map((occupants, i) => {
    const seats = Array.from({ length: SEATS_PER_TABLE }, (_, seatIndex) => {
      const occupant = occupants[seatIndex];
      return occupant
        ? `<div class="seat seat-filled"><span class="seat-name">${occupant.name}</span>${dietBadge(occupant.diet)}</div>`
        : '<div class="seat"></div>';
    }).join('');

    return `
      <div class="table-card">
        <div class="table-label">Table ${i + 1}</div>
        <div class="seat-grid">${seats}</div>
      </div>
    `;
  }).join('');
}

// ---- Drink menu -------------------------------------------------------

function renderDrinkMenu() {
  const container = document.getElementById('drink-menu');
  container.innerHTML = DRINKS.map(drink => `
    <div class="drink-card">
      <div>
        <div class="drink-night">${drink.night}</div>
        <p class="drink-name">${drink.name}</p>
        <p class="drink-desc">${drink.desc}</p>
      </div>
      <div class="drink-icon">${drink.icon}</div>
    </div>
  `).join('');
}

// ---- Countdown to golden hour ------------------------------------------

function updateCountdown() {
  const msRemaining = GOLDEN_HOUR - new Date();
  const message = document.getElementById('countdown-message');

  if (msRemaining <= 0) {
    document.getElementById('cd-hours').textContent = '00';
    document.getElementById('cd-minutes').textContent = '00';
    document.getElementById('cd-seconds').textContent = '00';
    message.textContent = "Golden hour is here — let's soirée! 🌇";
    return;
  }

  const totalSeconds = Math.floor(msRemaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
  document.getElementById('cd-minutes').textContent = String(minutes).padStart(2, '0');
  document.getElementById('cd-seconds').textContent = String(seconds).padStart(2, '0');
  message.textContent = 'Until the sky turns gold on opening night.';
}

// ---- RSVP form --------------------------------------------------------

function handleRsvpSubmit(event) {
  event.preventDefault();

  const nameInput = document.getElementById('rsvp-name');
  const plusOneInput = document.getElementById('rsvp-plus-one');
  const dietInput = document.getElementById('rsvp-diet');
  const feedback = document.getElementById('rsvp-feedback');
  const rsvp = document.querySelector('input[name="rsvp-attending"]:checked').value;

  const name = nameInput.value.trim();
  if (!name) return;

  const guest = {
    name,
    rsvp,
    plusOne: plusOneInput.value.trim() || '—',
    diet: dietInput.value,
  };

  if (rsvp === 'yes' && partySize(guest) > spotsRemaining()) {
    WAITLIST.push(guest);
    feedback.textContent = `${name}, the guest list is full — you've been added to the waitlist.`;
  } else {
    GUESTS.push(guest);
    feedback.textContent = '';
  }

  renderGuestList();
  renderWaitlist();
  renderCapStatus();
  renderDietSummary();
  renderSeatingChart();
  event.target.reset();
  nameInput.focus();
}

// ---- Init ---------------------------------------------------------------

renderGuestList();
renderWaitlist();
renderCapStatus();
renderDietSummary();
renderSeatingChart();
renderDrinkMenu();
updateCountdown();
setInterval(updateCountdown, 1000);
document.getElementById('rsvp-form').addEventListener('submit', handleRsvpSubmit);

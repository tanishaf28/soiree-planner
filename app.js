// ---- Configuration -------------------------------------------------

// Opening night's golden hour. Adjust to match the real date/time of your soirée.
const GOLDEN_HOUR = new Date('2026-07-18T19:45:00');

const GUESTS = [
  { name: 'Priya Nair', rsvp: 'yes', plusOne: 'Dev Nair' },
  { name: 'Marcus Lee', rsvp: 'yes', plusOne: '—' },
  { name: 'Sofia Alvarez', rsvp: 'maybe', plusOne: 'TBD' },
  { name: 'Jordan Blake', rsvp: 'yes', plusOne: 'Casey Blake' },
  { name: 'Amara Obi', rsvp: 'no', plusOne: '—' },
  { name: 'Tom Reilly', rsvp: 'maybe', plusOne: '—' },
];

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

function renderGuestList() {
  const tbody = document.getElementById('guest-list');
  tbody.innerHTML = GUESTS.map(guest => `
    <tr>
      <td>${guest.name}</td>
      <td>${rsvpBadge(guest.rsvp)}</td>
      <td>${guest.plusOne}</td>
    </tr>
  `).join('');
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
  const rsvp = document.querySelector('input[name="rsvp-attending"]:checked').value;

  const name = nameInput.value.trim();
  if (!name) return;

  GUESTS.push({
    name,
    rsvp,
    plusOne: plusOneInput.value.trim() || '—',
  });

  renderGuestList();
  event.target.reset();
  nameInput.focus();
}

// ---- Init ---------------------------------------------------------------

renderGuestList();
renderDrinkMenu();
updateCountdown();
setInterval(updateCountdown, 1000);
document.getElementById('rsvp-form').addEventListener('submit', handleRsvpSubmit);

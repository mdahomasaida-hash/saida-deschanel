// 1. COMPTE À REBOURS JUSQU'AU 5 JUIN 2027 À 14H00
const weddingDate = new Date('2027-06-05T14:00:00').getTime();

function updateCountdown() {
  const now = new Date().getTime();
  const distance = weddingDate - now;

  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  if (distance <= 0) {
    daysEl.textContent = '000';
    hoursEl.textContent = '00';
    minutesEl.textContent = '00';
    secondsEl.textContent = '00';
    return;
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  daysEl.textContent = String(days).padStart(3, '0');
  hoursEl.textContent = String(hours).padStart(2, '0');
  minutesEl.textContent = String(minutes).padStart(2, '0');
  secondsEl.textContent = String(seconds).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);

// 2. HEADER TRANSPARENT PUIS IVOIRE AU SCROLL + MENU MOBILE
const navbar = document.getElementById('navbar');
const navBrandText = document.getElementById('nav-brand-text');
const navLinks = document.getElementById('nav-links');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-link');

function handleScrollNavbar() {
  if (!navbar) return;
  if (window.scrollY > 40) {
    navbar.classList.add('bg-ivoire/95', 'backdrop-blur-md', 'shadow-sm', 'py-3', 'border-b', 'border-sable/60');
    navbar.classList.remove('py-4');
    if (navBrandText) {
      navBrandText.classList.remove('text-ivoire');
      navBrandText.classList.add('text-olive');
    }
    if (navLinks) {
      navLinks.classList.remove('text-ivoire/95');
      navLinks.classList.add('text-olive');
    }
  } else {
    navbar.classList.remove('bg-ivoire/95', 'backdrop-blur-md', 'shadow-sm', 'py-3', 'border-b', 'border-sable/60');
    navbar.classList.add('py-4');
    if (navBrandText) {
      navBrandText.classList.add('text-ivoire');
      navBrandText.classList.remove('text-olive');
    }
    if (navLinks) {
      navLinks.classList.add('text-ivoire/95');
      navLinks.classList.remove('text-olive');
    }
  }
}

window.addEventListener('scroll', handleScrollNavbar);
handleScrollNavbar();

if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });
}

mobileLinks.forEach((link) => {
  link.addEventListener('click', () => {
    if (mobileMenu) mobileMenu.classList.add('hidden');
  });
});

// 3. NAVIGATION RAPIDE SUR LES CARTES LOGEMENT
const lodgingTrack = document.getElementById('lodging-track');
const prevLodgingBtn = document.getElementById('prev-lodging');
const nextLodgingBtn = document.getElementById('next-lodging');

if (lodgingTrack && prevLodgingBtn && nextLodgingBtn) {
  nextLodgingBtn.addEventListener('click', () => {
    lodgingTrack.appendChild(lodgingTrack.firstElementChild);
  });

  prevLodgingBtn.addEventListener('click', () => {
    lodgingTrack.prepend(lodgingTrack.lastElementChild);
  });
}

// 4. REPLI PROPRE SI UN PICTO OU UNE FLEUR N'EST PAS ENCORE PRÉSENTE
document.querySelectorAll('img').forEach((img) => {
  img.addEventListener('error', () => {
    img.style.display = 'none';
  });
});

// 5. GESTION DYNAMIQUE DU FORMULAIRE RSVP (Q1 à Q6) + GOOGLE SHEETS
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzhLxxDSiqGVuAi1V85I5f029LXKJeDcpbD1cUwne4mouqaT9PZfVKtgz5osiEs1ll35A/exec';

const rsvpForm = document.getElementById('rsvp-form');
const rsvpConfirmation = document.getElementById('rsvp-confirmation');
const attendanceSelect = document.getElementById('guest-attendance');
const plusOneSelect = document.getElementById('guest-plusone');
const blockQ4 = document.getElementById('block-q4');
const blockMenu1 = document.getElementById('block-menu-1');
const blockMenu2 = document.getElementById('block-menu-2');

function updateRsvpVisibility() {
  if (!attendanceSelect || !plusOneSelect) return;
  const isAttending = attendanceSelect.value === 'oui';
  const hasPlusOne = plusOneSelect.value === 'oui';

  if (blockQ4) blockQ4.classList.toggle('hidden', !isAttending);
  if (blockMenu1) blockMenu1.classList.toggle('hidden', !isAttending);
  if (blockMenu2) blockMenu2.classList.toggle('hidden', !(isAttending && hasPlusOne));
}

if (attendanceSelect && plusOneSelect) {
  attendanceSelect.addEventListener('change', updateRsvpVisibility);
  plusOneSelect.addEventListener('change', updateRsvpVisibility);
  updateRsvpVisibility();
}

if (rsvpForm && rsvpConfirmation) {
  rsvpForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(rsvpForm);
    const isAttending = formData.get('attendance') === 'oui';
    const hasPlusOne = isAttending && formData.get('plusOne') === 'oui';

    const payload = {
      guestName: formData.get('guestName') || '',
      guestPhone: formData.get('guestPhone') || '',
      attendance: formData.get('attendance') || '',
      plusOne: isAttending ? (formData.get('plusOne') || 'non') : 'non',
      starter1: isAttending ? (formData.get('starter1') || '') : '',
      main1: isAttending ? (formData.get('main1') || '') : '',
      guest2Name: hasPlusOne ? (formData.get('guest2Name') || '') : '',
      starter2: hasPlusOne ? (formData.get('starter2') || '') : '',
      main2: hasPlusOne ? (formData.get('main2') || '') : ''
    };

    const submitBtn = rsvpForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours...';
    }

    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      const name = payload.guestName || 'Invité';
      const statusText = isAttending ? 'confirmé votre présence' : 'indiqué votre absence';
      rsvpConfirmation.classList.remove('hidden');
      rsvpConfirmation.innerHTML = `Merci <strong>${name}</strong> ! Votre réponse (${statusText}) a bien été enregistrée.`;
      rsvpForm.reset();
      updateRsvpVisibility();
    } catch (err) {
      rsvpConfirmation.classList.remove('hidden');
      rsvpConfirmation.innerHTML = "L'envoi n'a pas pu aboutir. Merci de réessayer dans quelques instants.";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Envoyer ma réponse';
      }
    }
  });
}

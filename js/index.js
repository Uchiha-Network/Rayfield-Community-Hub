// ── Mobile menu ──
function toggleMenu(btn) {
  const menu = document.getElementById('mobile-menu');
  const isOpen = menu.classList.toggle('open');
  btn.setAttribute('aria-expanded', isOpen);
}

function closeMobileMenu() {
  document.getElementById('mobile-menu').classList.remove('open');
  document.querySelector('.hamburger').setAttribute('aria-expanded', 'false');
}

// ── Accordion ──
function toggleAccordion(trigger, id) {
  const body = document.getElementById(id);
  const isOpen = body.classList.toggle('open');
  trigger.classList.toggle('open', isOpen);
  trigger.setAttribute('aria-expanded', isOpen);
}

// ── Wizard ──
let currentStep = 1;
const totalSteps = 3;

function nextStep(step) {
  if (step === 1) {
    const event = document.getElementById('event-select').value;
    if (!event) { alert('Please select an event to continue.'); return; }
  }
  if (step === 2) {
    const first = document.getElementById('first-name').value.trim();
    const last = document.getElementById('last-name').value.trim();
    const email = document.getElementById('email').value.trim();
    if (!first || !last || !email) { alert('Please fill in your name and email address to continue.'); return; }
  }
  if (step === 2) buildSummary();
  goToStep(step + 1);
}

function prevStep(step) { goToStep(step - 1); }

function goToStep(n) {
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  document.getElementById('form-step-' + n).classList.add('active');
  for (let i = 1; i <= totalSteps; i++) {
    const ind = document.getElementById('step-indicator-' + i);
    ind.classList.remove('active', 'completed');
    if (i < n) ind.classList.add('completed');
    if (i === n) ind.classList.add('active');
  }
  currentStep = n;
  document.getElementById('form-step-' + n).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function buildSummary() {
  const sel = document.getElementById('event-select');
  const event = sel.options[sel.selectedIndex].text;
  const places = document.getElementById('num-places').value;
  const name = document.getElementById('first-name').value + ' ' + document.getElementById('last-name').value;
  const email = document.getElementById('email').value;
  document.getElementById('booking-summary').innerHTML =
    '<strong>Event:</strong> ' + event + '<br>' +
    '<strong>Places:</strong> ' + places + '<br>' +
    '<strong>Name:</strong> ' + name + '<br>' +
    '<strong>Email:</strong> ' + email;
}

function submitBooking() {
  const terms = document.getElementById('terms').checked;
  if (!terms) { alert('Please confirm you agree to the terms and privacy policy.'); return; }
  document.getElementById('success-modal').classList.add('active');
  document.getElementById('success-modal').focus();
}

function closeModal() {
  document.getElementById('success-modal').classList.remove('active');
  goToStep(1);
  document.getElementById('event-select').value = '';
  document.getElementById('first-name').value = '';
  document.getElementById('last-name').value = '';
  document.getElementById('email').value = '';
  document.getElementById('phone').value = '';
  document.getElementById('terms').checked = false;
}

// ── Contact form ──
function handleContactSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('c-name').value.trim();
  const email = document.getElementById('c-email').value.trim();
  const msg = document.getElementById('c-message').value.trim();
  if (!name || !email || !msg) { alert('Please fill in all required fields.'); return; }
  document.getElementById('contact-modal').classList.add('active');
}

function closeContactModal() {
  document.getElementById('contact-modal').classList.remove('active');
  document.getElementById('c-name').value = '';
  document.getElementById('c-email').value = '';
  document.getElementById('c-subject').value = '';
  document.getElementById('c-message').value = '';
}

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', function(e) {
    if (e.target === this) {
      this.classList.remove('active');
    }
  });
});

// ── Scroll fade animations ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

function setupNavbarScrollTransition() {
  const nav = document.querySelector('nav');
  const targetSelector = document.body.dataset.navTransitionTarget || '#services';
  const target = document.querySelector(targetSelector);
  if (!nav || !target) return;
  const navHeight = nav.offsetHeight || 68;
  const updateNavState = () => {
    const targetTop = target.getBoundingClientRect().top + window.pageYOffset;
    const shouldTransition = window.pageYOffset >= targetTop - navHeight - 16;
    nav.classList.toggle('nav-transition', shouldTransition);
  };
  window.addEventListener('scroll', updateNavState, { passive: true });
  window.addEventListener('resize', updateNavState);
  updateNavState();
}

setupNavbarScrollTransition();

// ── Keyboard: close mobile menu on Escape ──
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closeMobileMenu();
    closeModal();
    closeContactModal();
  }
});

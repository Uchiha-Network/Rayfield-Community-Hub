function toggleMenu(btn) {
  const menu = document.getElementById("mobile-menu");
  const isOpen = menu.classList.toggle("open");
  btn.setAttribute("aria-expanded", String(isOpen));
}

function closeMobileMenu() {
  const menu = document.getElementById("mobile-menu");
  const hamburger = document.querySelector(".hamburger");
  if (menu) menu.classList.remove("open");
  if (hamburger) hamburger.setAttribute("aria-expanded", "false");
}

function setupNavbarScrollTransition() {
  const nav = document.querySelector('nav');
  const targetSelector = document.body.dataset.navTransitionTarget || '#content-trigger';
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

document.addEventListener("keydown", function(e) {
  if (e.key === "Escape") {
    closeMobileMenu();
  }
});

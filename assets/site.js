const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('.mobile-nav');
const closeMobileNav = () => {
  mobileNav?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', '메뉴 열기');
};
menuButton?.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
});
mobileNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  closeMobileNav();
}));

const dropdowns = [...document.querySelectorAll('.nav-dropdown')];
dropdowns.forEach(dropdown => dropdown.addEventListener('toggle', () => {
  if (dropdown.open) dropdowns.filter(other => other !== dropdown).forEach(other => { other.open = false; });
}));
document.addEventListener('click', event => {
  if (!event.target.closest('.nav-dropdown')) dropdowns.forEach(dropdown => { dropdown.open = false; });
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    dropdowns.forEach(dropdown => { dropdown.open = false; });
    if (mobileNav?.classList.contains('open')) {
      closeMobileNav();
      menuButton?.focus();
    }
  }
});

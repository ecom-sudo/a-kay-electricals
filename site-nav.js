const drawer = document.querySelector('#mobile-menu');
const trigger = document.querySelector('.menu-toggle');
const desktopMenu = document.querySelector('.shell-navigation');

function closeDesktopMenus(except) {
  for (const group of desktopMenu.querySelectorAll('details[open]')) {
    if (group !== except) group.open = false;
  }
}

trigger.addEventListener('click', () => drawer.showModal());
drawer.addEventListener('click', (event) => {
  if (event.target === drawer || event.target.closest('a')) drawer.close();
});
drawer.addEventListener('close', () => trigger.focus({ preventScroll: true }));

desktopMenu.addEventListener('click', (event) => {
  const summary = event.target.closest('summary');
  if (summary) closeDesktopMenus(summary.parentElement);
  if (event.target.closest('a')) closeDesktopMenus();
});
document.addEventListener('click', (event) => {
  if (!desktopMenu.contains(event.target)) closeDesktopMenus();
});
desktopMenu.addEventListener('keydown', (event) => {
  const openGroup = event.target.closest('details[open]');
  if (event.key === 'Escape' && openGroup) {
    openGroup.open = false;
    openGroup.querySelector('summary').focus();
  }
});

const mobile = matchMedia('(max-width: 1120px)');
mobile.addEventListener('change', ({ matches }) => {
  if (!matches && drawer.open) drawer.close();
  closeDesktopMenus();
});
document.documentElement.classList.add('navigation-ready');

document.addEventListener('DOMContentLoaded', () => {
  const toolbar = document.querySelector('.journal-filter-tabs');
  const grid = document.getElementById('projectsGrid');
  const resultCount = document.getElementById('projectFilterStatus');
  if (!toolbar || !grid || !resultCount) return;

  const buttons = Array.from(toolbar.querySelectorAll('[data-filter]'));
  const cards = Array.from(grid.querySelectorAll('[data-category]'));

  function activateFilter(activeButton) {
    buttons.forEach(button => {
      const isActive = button === activeButton;
      button.setAttribute('aria-pressed', String(isActive));
      button.tabIndex = isActive ? 0 : -1;
    });

    const category = activeButton.dataset.filter;
    let visibleCount = 0;

    cards.forEach(card => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
      if (!card.hidden) visibleCount += 1;
    });

    resultCount.textContent = 'Showing ' + visibleCount + ' of ' + cards.length + ' work examples.';
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => activateFilter(button));
    button.addEventListener('keydown', event => {
      let nextIndex;
      switch (event.key) {
        case 'ArrowLeft':
          nextIndex = (index - 1 + buttons.length) % buttons.length;
          break;
        case 'ArrowRight':
          nextIndex = (index + 1) % buttons.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = buttons.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      activateFilter(buttons[nextIndex]);
      buttons[nextIndex].focus();
    });
  });

  toolbar.closest('.journal-filter-bar').hidden = false;
  activateFilter(buttons[0]);
});

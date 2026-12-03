// ===================================================================
// MAIN JAVASCRIPT - Torn Nav Menu Toggle, Carousel, Contact Form & Utilities
// ===================================================================

document.addEventListener('DOMContentLoaded', () => {
  // 1. Torn Page Menu Toggle (Accessible click, outside-click & Escape support)
  const navMenuWrapper = document.getElementById('navMenuWrapper');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileMenu = window.matchMedia('(max-width: 768px)');

  function setMenuOpen(isOpen) {
    if (!navMenuWrapper || !hamburgerBtn) return;
    navMenuWrapper.classList.toggle('is-open', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    hamburgerBtn.setAttribute('aria-label', isOpen ? 'Close Navigation Menu' : 'Open Navigation Menu');
  }

  if (navMenuWrapper && hamburgerBtn) {
    navMenuWrapper.classList.add('has-menu-toggle');
    hamburgerBtn.addEventListener('click', () => {
      const willOpen = !navMenuWrapper.classList.contains('is-open');
      setMenuOpen(willOpen);
    });

    // Close when clicking anywhere outside
    document.addEventListener('click', (e) => {
      if (!navMenuWrapper.contains(e.target) && navMenuWrapper.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });

    mobileMenu.addEventListener('change', () => setMenuOpen(false));

    // Close when pressing Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenuWrapper.classList.contains('is-open')) {
        setMenuOpen(false);
        hamburgerBtn.focus();
      }
    });
    navMenuWrapper.addEventListener('focusout', (e) => {
      if (!navMenuWrapper.contains(e.relatedTarget)) setMenuOpen(false);
    });
  }

  // 2. Dynamic Footer Year
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // 3. Interactive Growth Playbook Carousel Controller
  setupPlaybookCarousel();

  // 4. Contact Page Interactions (One-Click Copy & Email Draft)
  setupContactInteractions();
});

async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Some browsers restrict Clipboard API access, so try the selection fallback.
  }

  const previousFocus = document.activeElement;
  const tempInput = document.createElement('textarea');
  tempInput.value = text;
  tempInput.readOnly = true;
  tempInput.style.position = 'fixed';
  tempInput.style.opacity = '0';
  document.body.appendChild(tempInput);

  try {
    tempInput.select();
    if (!document.execCommand('copy')) throw new Error('Clipboard copy failed');
  } finally {
    tempInput.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function setupPlaybookCarousel() {
  const wrapper = document.getElementById('playbookCarouselWrapper');
  const track = document.getElementById('playbookCarouselTrack');
  if (!wrapper || !track) return;

  const cards = Array.from(track.querySelectorAll('.playbook-card'));
  if (!cards.length) return;

  const prevBtn = document.getElementById('playbookPrevBtn');
  const nextBtn = document.getElementById('playbookNextBtn');
  const dotsContainer = document.getElementById('playbookCarouselDots');
  const controls = prevBtn.closest('.carousel-controls-bar');
  const counterCurrent = controls.querySelector('.counter-current');
  const counterTotal = controls.querySelector('.counter-total');
  let snapPositions = [];
  let activeIndex = -1;

  // Reuse the same dots when the viewport changes.
  const dots = cards.map((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', 'Go to carousel position ' + (index + 1));
    dot.setAttribute('aria-controls', wrapper.id);
    dot.addEventListener('click', () => goTo(index));
    dotsContainer.appendChild(dot);
    return dot;
  });

  function updateControls() {
    const offset = wrapper.scrollLeft;
    let closestIndex = 0;

    snapPositions.forEach((position, index) => {
      if (Math.abs(offset - position) < Math.abs(offset - snapPositions[closestIndex])) {
        closestIndex = index;
      }
    });

    if (closestIndex === activeIndex) return;
    activeIndex = closestIndex;
    counterCurrent.textContent = String(activeIndex + 1).padStart(2, '0');

    dots.forEach((dot, index) => {
      if (index === activeIndex) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    prevBtn.setAttribute('aria-disabled', String(activeIndex === 0));
    nextBtn.setAttribute('aria-disabled', String(activeIndex === snapPositions.length - 1));
  }

  function measureSnapPositions() {
    const firstCardLeft = cards[0].getBoundingClientRect().left;
    const maxScroll = wrapper.scrollWidth - wrapper.clientWidth;

    // Several card starts can share the same end stop when multiple cards fit.
    snapPositions = Array.from(new Set(cards.map(card => {
      const cardLeft = Math.round(card.getBoundingClientRect().left - firstCardLeft);
      return Math.min(cardLeft, maxScroll);
    })));

    controls.hidden = snapPositions.length < 2;
    dotsContainer.hidden = controls.hidden;
    counterTotal.textContent = String(snapPositions.length).padStart(2, '0');
    dots.forEach((dot, index) => { dot.hidden = index >= snapPositions.length; });
    activeIndex = -1;
    updateControls();
  }

  function goTo(index) {
    if (index < 0 || index >= snapPositions.length) return;
    wrapper.scrollTo({ left: snapPositions[index] });
  }

  prevBtn.addEventListener('click', () => goTo(activeIndex - 1));
  nextBtn.addEventListener('click', () => goTo(activeIndex + 1));
  wrapper.addEventListener('scroll', updateControls, { passive: true });
  measureSnapPositions();

  const observer = new ResizeObserver(measureSnapPositions);
  observer.observe(wrapper);
  observer.observe(track);
}

function setupContactInteractions() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const emailLink = document.getElementById('contactEmail');
  const recipient = emailLink.textContent.trim();
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyEmailStatus = document.getElementById('copyEmailStatus');
  const service = form.elements.service;
  const draft = document.getElementById('emailDraft');
  const draftTitle = document.getElementById('emailDraftTitle');
  const gmailLink = document.getElementById('directGmailLink');
  const mailLink = document.getElementById('directDefaultMailLink');
  const copyDraftBtn = document.getElementById('copyMessageTextBtn');
  const copyDraftStatus = document.getElementById('copyDraftStatus');
  const manualDraft = document.getElementById('manualEmailDraft');
  let preparedText = '';

  const requestedService = new URLSearchParams(window.location.search).get('service');
  if (requestedService && Array.from(service.options).some(option => option.value === requestedService)) {
    service.value = requestedService;
  }

  copyEmailBtn.addEventListener('click', async () => {
    try {
      await copyTextToClipboard(recipient);
      copyEmailStatus.textContent = 'Email address copied.';
    } catch {
      copyEmailStatus.textContent = 'Select and copy the email address above.';
    }
  });
  copyEmailBtn.hidden = false;

  const fields = [
    [form.elements.name, 'Please enter your full name.'],
    [form.elements.email, 'Please enter your email address.'],
    [service, 'Please select an area of collaboration.'],
    [form.elements.message, 'Please share a few details about your project.']
  ].map(([input, missingMessage]) => ({
    input,
    missingMessage,
    error: document.getElementById(input.getAttribute('aria-describedby'))
  }));

  function validateField({ input, missingMessage, error }) {
    let message = '';
    if (!input.value.trim()) {
      message = missingMessage;
    } else if (input.validity.typeMismatch) {
      message = 'Enter an email address in the format name@example.com.';
    }

    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }

    if (error.textContent !== message) error.textContent = message;
    return !message;
  }

  fields.forEach(field => {
    field.input.addEventListener('input', () => {
      draft.hidden = true;
      if (field.input.hasAttribute('aria-invalid')) validateField(field);
    });
  });

  copyDraftBtn.addEventListener('click', async () => {
    const textToCopy = preparedText;
    try {
      await copyTextToClipboard(textToCopy);
      if (draft.hidden || preparedText !== textToCopy) return;
      manualDraft.hidden = true;
      copyDraftStatus.textContent = 'Email draft copied.';
    } catch {
      if (draft.hidden || preparedText !== textToCopy) return;
      manualDraft.value = textToCopy;
      manualDraft.hidden = false;
      manualDraft.focus();
      manualDraft.select();
      copyDraftStatus.textContent = 'Copy the selected draft text.';
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();

    const invalidFields = fields.filter(field => !validateField(field));
    if (invalidFields.length) {
      draft.hidden = true;
      invalidFields[0].input.focus();
      return;
    }

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const project = form.elements.message.value.trim();
    const serviceLabel = service.options[service.selectedIndex].text;
    const subject = 'Portfolio inquiry: ' + name + ' - ' + serviceLabel;
    const body = [
      'Hi Ankita,',
      '',
      'Name: ' + name,
      'Email: ' + email,
      'Area of collaboration: ' + serviceLabel,
      '',
      'Project details:',
      project.replace(/\r?\n/g, '\r\n')
    ].join('\r\n');

    const gmailParams = new URLSearchParams({ view: 'cm', fs: '1', to: recipient, su: subject, body });
    gmailLink.href = 'https://mail.google.com/mail/?' + gmailParams;
    mailLink.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    preparedText = ['To: ' + recipient, 'Subject: ' + subject, '', body].join('\r\n');

    copyDraftStatus.textContent = '';
    manualDraft.hidden = true;
    draft.hidden = false;
    draftTitle.focus();
  });

  form.hidden = false;
}

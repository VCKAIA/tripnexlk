const header = document.querySelector('.site-header');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');

function createFooterSocials() {
  const socials = document.createElement('div');
  socials.className = 'footer-socials';

  [
    { name: 'Instagram', id: 'instagram', href: null },
    { name: 'Facebook', id: 'facebook', href: null },
    { name: 'WhatsApp', id: 'whatsapp', href: 'https://wa.me/94771234567' }
  ].forEach(({ name, id, href }) => {
    const item = document.createElement(href ? 'a' : 'span');
    item.className = href ? 'footer-social-link' : 'footer-social-placeholder';
    item.setAttribute('aria-label', href ? name : `${name} account link not set`);
    item.title = href ? name : `${name} account link not set`;
    if (href) {
      item.href = href;
      item.target = '_blank';
      item.rel = 'noopener noreferrer';
    }
    item.innerHTML = `<svg aria-hidden="true" focusable="false"><use href="assets/social-icons.svg#${id}"></use></svg>`;
    socials.append(item);
  });

  return socials;
}

const footerMain = document.querySelector('.footer-main');
const followColumn = [...document.querySelectorAll('.footer-col')]
  .find(column => column.querySelector('h3')?.textContent.trim().toLowerCase() === 'follow');

if (followColumn) {
  const heading = followColumn.querySelector('h3');
  followColumn.replaceChildren(heading, createFooterSocials());
} else if (footerMain) {
  const column = document.createElement('div');
  column.className = 'footer-col';
  const heading = document.createElement('h3');
  heading.textContent = 'Follow';
  column.append(heading, createFooterSocials());
  footerMain.append(column);
}

if (nav && !nav.querySelector('a[href="plan.html"]')) {
  const plannerLink = document.createElement('a');
  plannerLink.className = 'btn nav-cta';
  plannerLink.href = 'plan.html';
  plannerLink.textContent = 'Plan a Trip';
  nav.append(plannerLink);
}

window.addEventListener('scroll', () => {
  header?.classList.toggle('scrolled', window.scrollY > 80);
}, { passive: true });

toggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(isOpen));
  toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
});

nav?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', 'Open menu');
  });
});

function closeCustomSelect(select, restoreFocus = false) {
  if (!select) return;
  select.classList.remove('open');
  select.querySelector('.custom-select-trigger')?.setAttribute('aria-expanded', 'false');
  if (restoreFocus) select.querySelector('.custom-select-trigger')?.focus();
}

document.querySelectorAll('.custom-select').forEach(select => {
  const trigger = select.querySelector('.custom-select-trigger');
  const options = [...select.querySelectorAll('[role="option"]')];
  const valueLabel = trigger?.querySelector('span');
  if (!trigger || !valueLabel || options.length === 0) return;

  trigger.addEventListener('click', () => {
    const shouldOpen = !select.classList.contains('open');
    document.querySelectorAll('.custom-select.open').forEach(openSelect => closeCustomSelect(openSelect));
    if (!shouldOpen) return;
    select.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    (options.find(option => option.dataset.value === select.dataset.value) || options[0]).focus();
  });

  options.forEach((option, index) => {
    option.addEventListener('click', () => {
      select.dataset.value = option.dataset.value;
      valueLabel.textContent = option.textContent.trim();
      options.forEach(item => item.setAttribute('aria-selected', String(item === option)));
      closeCustomSelect(select);
      select.dispatchEvent(new CustomEvent('change', { bubbles: true }));
      trigger.focus();
    });

    option.addEventListener('keydown', event => {
      let nextIndex = index;
      if (event.key === 'ArrowDown') nextIndex = (index + 1) % options.length;
      else if (event.key === 'ArrowUp') nextIndex = (index - 1 + options.length) % options.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = options.length - 1;
      else if (event.key === 'Escape') {
        event.preventDefault();
        closeCustomSelect(select, true);
        return;
      } else return;
      event.preventDefault();
      options[nextIndex].focus();
    });
  });

  select.addEventListener('focusout', event => {
    if (!select.contains(event.relatedTarget)) closeCustomSelect(select);
  });

  trigger.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      trigger.click();
      const selected = options.find(option => option.dataset.value === select.dataset.value);
      if (selected && event.key === 'ArrowUp') {
        const index = options.indexOf(selected);
        options[(index - 1 + options.length) % options.length].focus();
      }
    }
  });
});

document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.custom-select')) {
    document.querySelectorAll('.custom-select.open').forEach(select => closeCustomSelect(select));
  }
});

const filterButtons = [...document.querySelectorAll('.filter-pills button')];
const tourCards = [...document.querySelectorAll('.tour-card')];
const tourCount = document.querySelector('#tour-count');

function applyTourFilter(filter) {
  filterButtons.forEach(button => {
    const active = button.dataset.filter === filter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  let visibleCount = 0;
  tourCards.forEach(card => {
    const visible = filter === 'all' || card.dataset.category === filter;
    card.classList.toggle('hidden', !visible);
    card.setAttribute('aria-hidden', String(!visible));
    if (visible) visibleCount += 1;
  });
  if (tourCount) tourCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'journey' : 'journeys'}`;
}

filterButtons.forEach(button => {
  button.addEventListener('click', () => applyTourFilter(button.dataset.filter));
});

if (tourCards.length) {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('style')?.toLowerCase();
  const filter = ['culture', 'nature', 'coast', 'family'].includes(requested) ? requested : 'all';
  applyTourFilter(filter);
}

const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox?.querySelector('img');
let lightboxOpener = null;

function closeLightbox() {
  lightbox?.classList.remove('open');
  lightbox?.setAttribute('aria-hidden', 'true');
  lightboxOpener?.focus();
}

document.querySelectorAll('.gallery-item').forEach(item => {
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'button');
  item.addEventListener('click', () => {
    const image = item.querySelector('img');
    if (!lightbox || !lightboxImage || !image) return;
    lightboxOpener = item;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    lightbox.querySelector('button')?.focus();
  });
  item.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      item.click();
    }
  });
});

lightbox?.querySelector('button')?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', event => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    document.querySelectorAll('.custom-select.open').forEach(select => closeCustomSelect(select, true));
    if (lightbox?.classList.contains('open')) closeLightbox();
  }
});

const contactForm = document.querySelector('.contact-form');
contactForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  const fields = new FormData(contactForm);
  const message = [
    `Name: ${fields.get('name') || ''}`,
    `Email: ${fields.get('email') || ''}`,
    `Travelers: ${document.querySelector('[data-select="travelers"]')?.querySelector('.custom-select-trigger span')?.textContent || 'Not specified'}`,
    `Travel dates: ${fields.get('dates') || 'Flexible'}`,
    '',
    fields.get('interests') || 'I would like help planning a Sri Lanka trip.'
  ].join('\n');
  const status = contactForm.querySelector('.form-status');
  if (status) {
    status.textContent = 'Your email app will open with this enquiry ready. The message is only sent after you press Send there.';
    status.style.display = 'block';
  }
  window.location.href = `mailto:hello@tripnex.lk?subject=${encodeURIComponent('Sri Lanka trip enquiry')}&body=${encodeURIComponent(message)}`;
});

const plannerForm = document.querySelector('#planner-form');
if (plannerForm) {
  const panels = [...plannerForm.querySelectorAll('.planner-step-panel')];
  const markers = [...document.querySelectorAll('.planner-step-marker')];
  const results = document.querySelector('#itinerary-results');
  const travelerOutput = document.querySelector('#traveler-count');
  const departureInput = plannerForm.querySelector('#planner-date');
  const today = new Date();
  const minimumDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  departureInput.min = minimumDate;
  let travelerCount = 2;

  const showStep = step => {
    panels.forEach(panel => { panel.hidden = Number(panel.dataset.panel) !== step; });
    plannerForm.querySelector('.planner-progress')?.classList.toggle('step-two', step === 2);
    markers.forEach(marker => {
      const active = Number(marker.dataset.marker) === step;
      marker.classList.toggle('active', active);
      marker.classList.toggle('complete', Number(marker.dataset.marker) < step);
    });
    plannerForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  plannerForm.querySelectorAll('[data-next-step]').forEach(button => {
    button.addEventListener('click', () => {
      const error = document.querySelector('#planner-step-one-error');
      if (departureInput.value && departureInput.value < minimumDate) {
        error.textContent = 'Choose a future date, or leave the date blank if you’re flexible.';
        departureInput.focus();
        return;
      }
      error.textContent = '';
      showStep(2);
    });
  });

  plannerForm.querySelectorAll('[data-previous-step]').forEach(button => {
    button.addEventListener('click', () => showStep(1));
  });

  plannerForm.querySelectorAll('[data-travelers]').forEach(button => {
    button.addEventListener('click', () => {
      travelerCount = Math.max(1, Math.min(12, travelerCount + Number(button.dataset.travelers)));
      travelerOutput.value = travelerCount;
      travelerOutput.textContent = travelerCount;
    });
  });

  plannerForm.addEventListener('submit', event => {
    event.preventDefault();
    const selectedInterests = [...plannerForm.querySelectorAll('input[name="interest"]:checked')].map(input => input.value);
    const error = document.querySelector('#planner-step-two-error');
    if (!selectedInterests.length) {
      error.textContent = 'Pick at least one interest so we can shape your route around you.';
      plannerForm.querySelector('.interest-picker input')?.focus();
      return;
    }
    error.textContent = '';

    const destination = plannerForm.querySelector('[data-select="destination"]').dataset.value;
    const duration = Number(plannerForm.querySelector('[data-select="duration"]').dataset.value);
    const pace = plannerForm.querySelector('input[name="pace"]:checked')?.value || 'balanced';
    const budget = plannerForm.querySelector('[data-select="budget"] .custom-select-trigger span')?.textContent.trim() || 'Flexible';
    const departure = plannerForm.querySelector('#planner-date').value;
    const routeSets = {
      anywhere: ['Colombo', 'Sigiriya & Dambulla', 'Kandy', 'Ella & the tea country', 'Yala', 'Galle & the south coast'],
      culture: ['Colombo', 'Anuradhapura', 'Sigiriya & Dambulla', 'Polonnaruwa', 'Kandy'],
      highlands: ['Colombo', 'Kandy', 'Nuwara Eliya', 'Ella', 'Galle'],
      wildlife: ['Colombo', 'Sigiriya', 'Minneriya', 'Ella', 'Yala', 'Galle'],
      coast: ['Colombo', 'Galle', 'Mirissa', 'Tangalle', 'Yala'],
      colombo: ['Colombo', 'Negombo', 'Galle', 'Bentota']
    };
    const route = routeSets[destination] || routeSets.anywhere;
    const stopCount = Math.min(route.length, pace === 'relaxed' ? Math.max(2, Math.ceil(duration / 4)) : pace === 'active' ? Math.max(3, Math.ceil(duration / 2.5)) : Math.max(3, Math.ceil(duration / 3)));
    const stops = route.slice(0, stopCount);
    const nightsPerStop = Math.floor(duration / stops.length);
    let extraNights = duration % stops.length;
    let day = 1;
    const routeContainer = document.querySelector('#itinerary-route');
    routeContainer.replaceChildren();

    stops.forEach((stop, index) => {
      const nights = nightsPerStop + (extraNights-- > 0 ? 1 : 0);
      const lastDay = day + nights - 1;
      const card = document.createElement('article');
      card.className = 'itinerary-stop';
      const marker = document.createElement('span');
      marker.className = 'itinerary-stop-number';
      marker.textContent = String(index + 1).padStart(2, '0');
      const body = document.createElement('div');
      const timing = document.createElement('small');
      timing.textContent = `DAY ${day}${lastDay > day ? `–${lastDay}` : ''} · ${nights} ${nights === 1 ? 'night' : 'nights'}`;
      const title = document.createElement('h3');
      title.textContent = stop;
      const note = document.createElement('p');
      note.textContent = index === 0
        ? 'Arrive, settle in and ease into the island.'
        : `A suggested stop for ${selectedInterests.slice(index % selectedInterests.length, index % selectedInterests.length + 1).join('').toLowerCase()} and time at your own pace.`;
      body.append(timing, title, note);
      card.append(marker, body);
      routeContainer.append(card);
      day = lastDay + 1;
    });

    const destinationLabel = plannerForm.querySelector('[data-select="destination"] .custom-select-trigger span').textContent.trim();
    document.querySelector('#itinerary-title').textContent = `${duration} days, ${travelerCount} ${travelerCount === 1 ? 'traveler' : 'travelers'}${destination === 'anywhere' ? ' across Sri Lanka' : ` around ${destinationLabel}`}`;
    document.querySelector('#itinerary-summary').textContent = `${selectedInterests.join(' · ')} · ${pace === 'relaxed' ? 'Slow & easy' : pace === 'active' ? 'See it all' : 'A bit of both'} · ${budget}${departure ? ` · From ${new Date(`${departure}T00:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}` : ' · Flexible dates'}`;

    const enquiry = new URLSearchParams({
      destination: destinationLabel,
      duration: `${duration} days`,
      travelers: String(travelerCount),
      dates: departure || 'Flexible dates',
      interests: selectedInterests.join(', '),
      pace,
      budget,
      route: stops.join(' → ')
    });
    document.querySelector('#send-plan').href = `contact.html?${enquiry.toString()}`;
    results.hidden = false;
    results.classList.add('results-visible');
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.querySelector('#edit-plan')?.addEventListener('click', () => showStep(1));
}

const planParams = new URLSearchParams(window.location.search);
if (contactForm && planParams.has('route')) {
  const summary = [
    `I’d like to discuss this suggested Sri Lanka trip:`,
    `Destination: ${planParams.get('destination') || 'Sri Lanka'}`,
    `Duration: ${planParams.get('duration') || 'Flexible'}`,
    `Travelers: ${planParams.get('travelers') || 'Not specified'}`,
    `Dates: ${planParams.get('dates') || 'Flexible'}`,
    `Interests: ${planParams.get('interests') || 'Not specified'}`,
    `Pace: ${planParams.get('pace') || 'Not specified'}`,
    `Budget style: ${planParams.get('budget') || 'Flexible'}`,
    `Suggested route: ${planParams.get('route') || 'To be discussed'}`
  ].join('\n');
  const interests = contactForm.querySelector('#interests');
  if (interests) interests.value = summary;
  const dates = contactForm.querySelector('#dates');
  if (dates) dates.value = planParams.get('dates') === 'Flexible dates' ? '' : planParams.get('dates') || '';
  const travelerSelect = document.querySelector('[data-select="travelers"]');
  if (travelerSelect) {
    const travelers = Number(planParams.get('travelers'));
    const options = [...travelerSelect.querySelectorAll('[role="option"]')];
    const upperBounds = [2, 4, 8];
    const selectedIndex = upperBounds.findIndex(max => travelers <= max);
    const option = options[selectedIndex < 0 ? options.length - 1 : selectedIndex];
    if (option && Number.isFinite(travelers)) option.click();
  }
}

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.section, .journey-card, .tour-card, .blog-card, .gallery-item, .value-card, .post-card').forEach((item, index) => {
    item.classList.add('reveal');
    item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    revealObserver.observe(item);
  });
} else {
  document.querySelectorAll('.section, .journey-card, .tour-card, .blog-card, .gallery-item, .value-card, .post-card').forEach(item => item.classList.add('visible'));
}

function startSlides(container, interval = 4200) {
  const slides = [...container.querySelectorAll('img')];
  if (slides.length < 2) return;
  let current = 0;
  slides[0].classList.add('active');
  const dots = [
    ...container.querySelectorAll('.tour-dots i, .gallery-dots i'),
    ...(container.parentElement?.querySelectorAll('.tour-dots i, .gallery-dots i') || [])
  ];
  window.setInterval(() => {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
  }, interval);
}

document.querySelectorAll('.tour-slides').forEach((slides, index) => startSlides(slides, 3800 + index * 300));
document.querySelectorAll('.blog-slides').forEach((slides, index) => startSlides(slides, 5000 + index * 250));
const galleryShow = document.querySelector('.gallery-slideshow');
if (galleryShow) startSlides(galleryShow, 5500);

const tripQuery = new URLSearchParams(window.location.search);
const tourName = tripQuery.get('tour');
if (tourName) {
  const interests = document.querySelector('#interests');
  if (interests) interests.value = `I am interested in the "${tourName}" package.`;
}
const placeName = tripQuery.get('place');
if (placeName) {
  const interests = document.querySelector('#interests');
  if (interests && !interests.value) interests.value = `I am interested in visiting ${placeName} in Sri Lanka.`;
}

document.querySelectorAll('a[href^="https://wa.me"]').forEach(link => {
  link.setAttribute('target', '_blank');
  link.setAttribute('rel', 'noopener');
});

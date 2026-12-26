const header = document.querySelector('.site-header');

window.addEventListener('scroll', () => {
  header?.classList.toggle('scrolled', window.scrollY > 80);
});

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
toggle?.addEventListener('click', () => nav.classList.toggle('open'));

document.querySelectorAll('.filter-pills button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-pills button').forEach(b => b.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    document.querySelectorAll('.tour-card').forEach(card => {
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
    });
  });
});

const lightbox = document.querySelector('.lightbox');
const lightboxImage = document.querySelector('.lightbox img');
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    lightboxImage.src = item.querySelector('img').src;
    lightbox.classList.add('open');
  });
});
lightbox?.querySelector('button')?.addEventListener('click', () => lightbox.classList.remove('open'));
lightbox?.addEventListener('click', event => {
  if (event.target === lightbox) lightbox.classList.remove('open');
});

document.querySelector('.contact-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const status = event.currentTarget.querySelector('.form-status');
  status.style.display = 'block';
  event.currentTarget.reset();
});

document.querySelector('.trip-finder')?.addEventListener('submit', event => {
  event.preventDefault();
  const params = new URLSearchParams({
    destination: document.querySelector('#destination')?.value || '',
    duration: document.querySelector('#duration')?.value || '',
    style: document.querySelector('#style')?.value || '',
    month: document.querySelector('#month')?.value || ''
  });
  window.location.href = `tours.html?${params.toString()}`;
});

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

document.querySelectorAll('a[href^="https://wa.me"]').forEach(link => {
  link.setAttribute('target', '_blank');
  link.setAttribute('rel', 'noopener');
});

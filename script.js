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
  window.location.href = 'tours.html';
});

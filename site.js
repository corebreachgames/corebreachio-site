/* Progressive enhancements. Content, downloads and navigation work without JS. */
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');

if (menuButton && navigation) {
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  };
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
  });
  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  matchMedia('(min-width: 601px)').addEventListener('change', closeMenu);
}

const gameplayVideos = document.querySelectorAll('.video-frame video');
for (const video of gameplayVideos) {
  const frame = video.closest('.video-frame');
  const videoCover = frame.querySelector('.video-cover');
  videoCover.hidden = false;
  videoCover.addEventListener('click', async () => {
    videoCover.hidden = true;
    try {
      await video.play();
      video.focus();
    } catch {
      // Leave the native controls exposed so playback can be retried.
      video.focus();
    }
  });
  video.addEventListener('play', () => {
    for (const other of gameplayVideos) {
      if (other !== video) other.pause();
    }
    videoCover.hidden = true;
    frame.classList.add('is-playing');
  });
  video.addEventListener('ended', () => {
    frame.classList.remove('is-playing');
    videoCover.hidden = false;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });
}

const lightbox = document.querySelector('#screenshot-dialog');
if (lightbox && typeof lightbox.showModal === 'function') {
  const image = lightbox.querySelector('#lightbox-image');
  const game = lightbox.querySelector('.lightbox-game');
  const caption = lightbox.querySelector('#lightbox-caption');
  const counter = lightbox.querySelector('.lightbox-counter');
  let gallery;
  let activeIndex = 0;
  let opener;
  const showImage = (index) => {
    activeIndex = (index + gallery.length) % gallery.length;
    const item = gallery[activeIndex];
    image.src = item.href;
    image.alt = item.querySelector('img').alt;
    caption.textContent = `${game.textContent} — ${item.dataset.caption}`;
    counter.textContent = `${activeIndex + 1} / ${gallery.length}`;
  };
  for (const group of document.querySelectorAll('.screenshot-gallery')) {
    const items = group.querySelectorAll('[data-gallery]');
    items.forEach((item, index) => item.addEventListener('click', (event) => {
      // Preserve normal new-tab and download behavior for modified clicks.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = item;
      gallery = items;
      game.textContent = group.dataset.game;
      lightbox.classList.toggle('portrait', group.classList.contains('portrait-gallery'));
      showImage(index);
      lightbox.showModal();
      document.body.classList.add('modal-open');
    }));
  }
  lightbox.querySelector('[data-close-lightbox]').addEventListener('click', () => lightbox.close());
  lightbox.querySelector('.gallery-prev').addEventListener('click', () => showImage(activeIndex - 1));
  lightbox.querySelector('.gallery-next').addEventListener('click', () => showImage(activeIndex + 1));
  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  lightbox.addEventListener('click', (event) => {
    if (event.target !== lightbox) return;
    const rect = lightbox.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    opener?.focus({preventScroll: true});
  });
}

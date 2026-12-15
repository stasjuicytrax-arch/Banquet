{
  const menu = document.querySelector('.rd-mobile-nav');
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  const playLink = document.querySelector('[data-video-play]');
  const video = document.querySelector('#tour video');
  playLink.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !video.canPlayType('video/mp4')) return;
    event.preventDefault();
    video.focus();
    video.play().catch(() => window.location.assign(playLink.href));
  });
}

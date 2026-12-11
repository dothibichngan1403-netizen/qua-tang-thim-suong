(() => {
  'use strict';

  const TOTAL_PAGES = 6;
  let currentPage = 1;
  let fontScale = 1;

  const welcomeOverlay = document.getElementById('welcomeOverlay');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicStatusText = document.getElementById('musicStatusText');

  const pages = Array.from(document.querySelectorAll('.loc-page'));
  const dots = Array.from(document.querySelectorAll('.page-dot'));
  const prevPageBtn = document.getElementById('prevPageBtn');
  const nextPageBtn = document.getElementById('nextPageBtn');
  const stage = document.getElementById('stage');

  const fontDecBtn = document.getElementById('fontDecBtn');
  const fontIncBtn = document.getElementById('fontIncBtn');

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const toast = document.getElementById('toast');

  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  function updateMusicUI(isPlaying) {
    musicToggleBtn.classList.toggle('is-playing', isPlaying);
    musicToggleBtn.setAttribute('aria-pressed', String(isPlaying));
    musicStatusText.textContent = isPlaying ? 'Nhạc: Đang phát' : 'Nhạc: Tắt';
  }

  async function startMusic() {
    if (!bgMusic) return;
    try {
      bgMusic.volume = 0.65;
      await bgMusic.play();
      updateMusicUI(true);
    } catch {
      updateMusicUI(false);
    }
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      startMusic();
    } else {
      bgMusic.pause();
      updateMusicUI(false);
    }
  }

  function goToPage(target) {
    const next = Math.max(1, Math.min(TOTAL_PAGES, Number(target)));
    currentPage = next;

    pages.forEach((page) => {
      const pNum = Number(page.dataset.page);
      page.classList.toggle('is-active', pNum === currentPage);
    });

    dots.forEach((dot) => {
      const dNum = Number(dot.dataset.target);
      const active = dNum === currentPage;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });

    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === TOTAL_PAGES;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Mở thiệp & phát nhạc
  if (openGiftBtn) {
    openGiftBtn.addEventListener('click', () => {
      welcomeOverlay.classList.add('is-hidden');
      startMusic();
    });
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', toggleMusic);
  }

  // Điều hướng Trang Lộc
  prevPageBtn.addEventListener('click', () => goToPage(currentPage - 1));
  nextPageBtn.addEventListener('click', () => goToPage(currentPage + 1));

  dots.forEach((dot) => {
    dot.addEventListener('click', () => goToPage(dot.dataset.target));
  });

  // Phím mũi tên & Escape
  document.addEventListener('keydown', (e) => {
    if (!lightbox.hidden && e.key === 'Escape') {
      closeLightbox();
      return;
    }
    if (!welcomeOverlay.classList.contains('is-hidden')) return;
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
    if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
  });

  // Vuốt cảm ứng trên điện thoại
  let touchStartX = 0;
  let touchStartY = 0;

  stage.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  stage.addEventListener('touchend', (e) => {
    if (!lightbox.hidden) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goToPage(currentPage + 1);
      else goToPage(currentPage - 1);
    }
  }, { passive: true });

  // Điều chỉnh cỡ chữ
  function applyFontScale(nextScale) {
    fontScale = Math.max(0.85, Math.min(1.35, Number(nextScale.toFixed(2))));
    document.documentElement.style.setProperty('--fs-scale', String(fontScale));
    showToast(`Cỡ chữ: ${Math.round(fontScale * 100)}%`);
  }

  fontDecBtn.addEventListener('click', () => applyFontScale(fontScale - 0.08));
  fontIncBtn.addEventListener('click', () => applyFontScale(fontScale + 0.08));

  // Lightbox phòng trưng bày
  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Khoảnh khắc kỷ niệm của Bé Duyên';
    lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = '';
  }

  document.querySelectorAll('.gallery-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      openLightbox(tile.dataset.src, tile.dataset.caption);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Sao chép số điện thoại
  document.querySelectorAll('.copy-phone-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const phone = btn.dataset.phone || '0902.65.2225';
      try {
        await navigator.clipboard.writeText(phone);
        showToast(`Đã sao chép số điện thoại: ${phone}`);
      } catch {
        showToast(`Số điện thoại: ${phone}`);
      }
    });
  });

  // Khởi tạo trang 1
  goToPage(1);
})();

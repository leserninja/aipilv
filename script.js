
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
}

const animated = document.querySelectorAll('[data-animate]');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  animated.forEach((element) => observer.observe(element));
} else {
  animated.forEach((element) => element.classList.add('is-visible'));
}

const gallerySliders = document.querySelectorAll('.gallery-slider');

gallerySliders.forEach((slider) => {
  const track = slider.querySelector('.slider-track');
  const slides = slider.querySelectorAll('.slider-slide');
  const prevButton = slider.querySelector('.slider-button.prev');
  const nextButton = slider.querySelector('.slider-button.next');
  let currentIndex = 0;

  function getSlideWidth() {
    if (slides.length === 0) return 0;
    return slides[0].getBoundingClientRect().width;
  }

  const updateSlider = () => {
    const slideWidth = getSlideWidth();
    track.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
    if (prevButton) prevButton.disabled = currentIndex === 0;
    if (nextButton) nextButton.disabled = currentIndex === slides.length - 1;
  };

  if (prevButton) {
    prevButton.addEventListener('click', () => {
      currentIndex = Math.max(0, currentIndex - 1);
      updateSlider();
    });
  }

  if (nextButton) {
    nextButton.addEventListener('click', () => {
      currentIndex = Math.min(slides.length - 1, currentIndex + 1);
      updateSlider();
    });
  }

  slides.forEach((slide, slideIndex) => {
    slide.addEventListener('click', () => {
      const slideImages = Array.from(slides).map((item) => {
        const img = item.querySelector('img');
        return {
          src: img?.src || '',
          alt: img?.alt || ''
        };
      });
      openGalleryModal(slideImages, slideIndex);
    });
  });

  window.addEventListener('resize', updateSlider);
  updateSlider();
});

const galleryModal = document.querySelector('.gallery-modal');
const galleryModalImage = document.querySelector('.gallery-modal__image');
const galleryModalCaption = document.querySelector('.gallery-modal__caption');
const galleryModalCounter = document.querySelector('.gallery-modal__counter');
const galleryModalPrev = document.querySelector('.gallery-modal__nav.prev');
const galleryModalNext = document.querySelector('.gallery-modal__nav.next');
const galleryModalClose = document.querySelector('.gallery-modal__close');
let modalImages = [];
let modalIndex = 0;

const updateGalleryModal = () => {
  const current = modalImages[modalIndex];
  if (!current) return;
  galleryModalImage.src = current.src;
  galleryModalImage.alt = current.alt;
  galleryModalCaption.textContent = current.alt || '';
  galleryModalCounter.textContent = `${modalIndex + 1} / ${modalImages.length}`;
  if (galleryModalPrev) galleryModalPrev.disabled = modalIndex === 0;
  if (galleryModalNext) galleryModalNext.disabled = modalIndex === modalImages.length - 1;
};

const openGalleryModal = (images, index) => {
  modalImages = images;
  modalIndex = index;
  updateGalleryModal();
  galleryModal?.classList.add('is-open');
  galleryModal?.setAttribute('aria-hidden', 'false');
};

const closeGalleryModal = () => {
  galleryModal?.classList.remove('is-open');
  galleryModal?.setAttribute('aria-hidden', 'true');
};

galleryModalPrev?.addEventListener('click', () => {
  modalIndex = Math.max(0, modalIndex - 1);
  updateGalleryModal();
});

galleryModalNext?.addEventListener('click', () => {
  modalIndex = Math.min(modalImages.length - 1, modalIndex + 1);
  updateGalleryModal();
});

galleryModalClose?.addEventListener('click', closeGalleryModal);

galleryModal?.addEventListener('click', (event) => {
  if (event.target === galleryModal) {
    closeGalleryModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (!galleryModal?.classList.contains('is-open')) return;
  if (event.key === 'Escape') {
    closeGalleryModal();
  } else if (event.key === 'ArrowLeft') {
    modalIndex = Math.max(0, modalIndex - 1);
    updateGalleryModal();
  } else if (event.key === 'ArrowRight') {
    modalIndex = Math.min(modalImages.length - 1, modalIndex + 1);
    updateGalleryModal();
  }
});

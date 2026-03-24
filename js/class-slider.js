class Slider {
  constructor(selector, config = {}) {
    this.container = document.querySelector(selector);

    if (!this.container) {
      throw new Error(`Елемент ${selector} не знайдено`);
    }

    this.track = this.container.querySelector('.slider-track');
    this.slides = this.container.querySelectorAll('.slide');

    if (!this.track || !this.slides.length) {
      throw new Error('Потрібні .slider-track і .slide всередині слайдера');
    }

    this.currentIndex = 0;
    this.slideWidth = this.container.clientWidth;
    this.timer = null;

    this.config = {
      autoplay: true,
      interval: 3000,
      showDots: true,
      showArrows: true,
      pauseOnHover: true,
      ...config
    };

    this.init();
  }

  init() {
    this.createControls();
    this.updateSlider();
    this.addEvents();

    if (this.config.autoplay) {
      this.startAutoplay();
    }

    window.addEventListener('resize', () => this.handleResize());
  }

  createControls() {
    if (this.config.showArrows) {
      this.prevBtn = document.createElement('button');
      this.prevBtn.className = 'slider-btn prev';
      this.prevBtn.type = 'button';
      this.prevBtn.textContent = '‹';

      this.nextBtn = document.createElement('button');
      this.nextBtn.className = 'slider-btn next';
      this.nextBtn.type = 'button';
      this.nextBtn.textContent = '›';

      this.container.append(this.prevBtn, this.nextBtn);
    }

    if (this.config.showDots) {
      this.dotsWrapper = document.createElement('div');
      this.dotsWrapper.className = 'slider-dots';
      this.dots = [];

      this.slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = 'slider-dot';
        dot.type = 'button';
        dot.dataset.index = index;
        this.dotsWrapper.appendChild(dot);
        this.dots.push(dot);
      });

      this.container.appendChild(this.dotsWrapper);
    }
  }

  updateSlider() {
    this.slideWidth = this.container.clientWidth;
    this.track.style.transform = `translateX(-${this.currentIndex * this.slideWidth}px)`;

    if (this.dots) {
      this.dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === this.currentIndex);
      });
    }
  }

  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.slides.length;
    this.updateSlider();
  }

  prevSlide() {
    this.currentIndex = (this.currentIndex - 1 + this.slides.length) % this.slides.length;
    this.updateSlider();
  }

  goToSlide(index) {
    if (index < 0 || index >= this.slides.length) return;
    this.currentIndex = index;
    this.updateSlider();
  }

  startAutoplay() {
    this.stopAutoplay();
    this.timer = setInterval(() => {
      this.nextSlide();
    }, this.config.interval);
  }

  stopAutoplay() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  handleResize() {
    this.updateSlider();
  }

  addEvents() {
    if (this.prevBtn && this.nextBtn) {
      this.prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.prevSlide();
      });

      this.nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.nextSlide();
      });
    }

    if (this.dots) {
      this.dots.forEach(dot => {
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          this.goToSlide(Number(dot.dataset.index));
        });
      });
    }

    if (this.config.pauseOnHover) {
      this.container.addEventListener('mouseenter', () => this.stopAutoplay());
      this.container.addEventListener('mouseleave', () => {
        if (this.config.autoplay) {
          this.startAutoplay();
        }
      });
    }
  }
}

class AdvancedSlider extends Slider {
  constructor(selector, config = {}) {
    super(selector, config);

    this.startX = 0;
    this.currentX = 0;
    this.isDragging = false;
    this.isTouching = false;
    this.swipeThreshold = 50;
  }

  addEvents() {
    super.addEvents();

    this.container.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: true });
    this.container.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: true });
    this.container.addEventListener('touchend', () => this.onTouchEnd());

    this.container.addEventListener('mousedown', (e) => this.onMouseDown(e));
    document.addEventListener('mousemove', (e) => this.onMouseMove(e));
    document.addEventListener('mouseup', () => this.onMouseUp());
  }

  isControlElement(target) {
    return target.closest('.slider-btn, .slider-dot');
  }

  onTouchStart(e) {
    if (this.isControlElement(e.target)) return;

    this.isTouching = true;
    this.startX = e.touches[0].clientX;
    this.currentX = this.startX;
  }

  onTouchMove(e) {
    if (!this.isTouching) return;
    this.currentX = e.touches[0].clientX;
  }

  onTouchEnd() {
    if (!this.isTouching) return;

    const diff = this.startX - this.currentX;

    if (Math.abs(diff) > this.swipeThreshold) {
      if (diff > 0) {
        this.nextSlide();
      } else {
        this.prevSlide();
      }
    }

    this.isTouching = false;
    this.startX = 0;
    this.currentX = 0;
  }

  onMouseDown(e) {
    if (this.isControlElement(e.target)) return;

    this.isDragging = true;
    this.startX = e.clientX;
    this.currentX = e.clientX;
  }

  onMouseMove(e) {
    if (!this.isDragging) return;
    this.currentX = e.clientX;
  }

  onMouseUp() {
    if (!this.isDragging) return;

    const diff = this.startX - this.currentX;

    if (Math.abs(diff) > this.swipeThreshold) {
      if (diff > 0) {
        this.nextSlide();
      } else {
        this.prevSlide();
      }
    }

    this.isDragging = false;
    this.startX = 0;
    this.currentX = 0;
  }
}

new AdvancedSlider('#mySlider', {
  autoplay: true,
  interval: 2000,
  showDots: true,
  showArrows: true,
  pauseOnHover: true
});
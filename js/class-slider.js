class Slider {
  constructor(selector, config = {}) {
    this.container = document.querySelector(selector);
    this.track = this.container.querySelector('.slider-track');
    this.slides = this.container.querySelectorAll('.slide');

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
      this.prevBtn.textContent = '‹';

      this.nextBtn = document.createElement('button');
      this.nextBtn.className = 'slider-btn next';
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
    }
  }

  handleResize() {
    this.updateSlider();
  }

  addEvents() {
    if (this.prevBtn && this.nextBtn) {
      this.prevBtn.addEventListener('click', () => this.prevSlide());
      this.nextBtn.addEventListener('click', () => this.nextSlide());
    }

    if (this.dots) {
      this.dots.forEach(dot => {
        dot.addEventListener('click', () => {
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
  }

  addEvents() {
    super.addEvents();

    this.container.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: true });
    this.container.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: true });
    this.container.addEventListener('touchend', () => this.onTouchEnd());

    this.container.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.container.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.container.addEventListener('mouseup', () => this.onMouseUp());
    this.container.addEventListener('mouseleave', () => this.onMouseUp());
  }

  onTouchStart(e) {
    this.startX = e.touches[0].clientX;
  }

  onTouchMove(e) {
    this.currentX = e.touches[0].clientX;
  }

  onTouchEnd() {
    const diff = this.startX - this.currentX;

    if (diff > 50) {
      this.nextSlide();
    } else if (diff < -50) {
      this.prevSlide();
    }
  }

  onMouseDown(e) {
    this.isDragging = true;
    this.startX = e.clientX;
  }

  onMouseMove(e) {
    if (!this.isDragging) return;
    this.currentX = e.clientX;
  }

  onMouseUp() {
    if (!this.isDragging) return;

    const diff = this.startX - this.currentX;

    if (diff > 50) {
      this.nextSlide();
    } else if (diff < -50) {
      this.prevSlide();
    }

    this.isDragging = false;
  }
}

new AdvancedSlider('#mySlider', {
  autoplay: true,
  interval: 2000,
  showDots: true,
  showArrows: true,
  pauseOnHover: true
});
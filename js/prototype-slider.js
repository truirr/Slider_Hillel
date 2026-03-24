function Slider(selector, config) {
  this.container = document.querySelector(selector);

  if (!this.container) {
    throw new Error(`Элемент ${selector} не найден`);
  }

  this.track = this.container.querySelector('.slider-track');
  this.slides = this.container.querySelectorAll('.slide');

  if (!this.track || !this.slides.length) {
    throw new Error('Нужны .slider-track и .slide внутри слайдера');
  }

  this.currentIndex = 0;
  this.slideWidth = this.container.clientWidth;

  this.config = Object.assign({
    autoplay: true,
    interval: 3000,
    showDots: true,
    showArrows: true
  }, config);

  this.timer = null;
}

Slider.prototype.init = function () {
  this.createControls();
  this.updateSlider();
  this.addEvents();

  if (this.config.autoplay) {
    this.startAutoplay();
  }

  this._resizeHandler = this.handleResize.bind(this);
  window.addEventListener('resize', this._resizeHandler);
};

Slider.prototype.createControls = function () {
  if (this.config.showArrows) {
    const prevBtn = document.createElement('button');
    prevBtn.className = 'slider-btn prev';
    prevBtn.textContent = '‹';

    const nextBtn = document.createElement('button');
    nextBtn.className = 'slider-btn next';
    nextBtn.textContent = '›';

    this.container.appendChild(prevBtn);
    this.container.appendChild(nextBtn);

    this.prevBtn = prevBtn;
    this.nextBtn = nextBtn;
  }

  if (this.config.showDots) {
    const dotsWrapper = document.createElement('div');
    dotsWrapper.className = 'slider-dots';

    this.dots = [];

    for (let i = 0; i < this.slides.length; i++) {
      const dot = document.createElement('button');
      dot.className = 'slider-dot';
      dot.dataset.index = i;
      dotsWrapper.appendChild(dot);
      this.dots.push(dot);
    }

    this.container.appendChild(dotsWrapper);
    this.dotsWrapper = dotsWrapper;
  }
};

Slider.prototype.updateSlider = function () {
  this.slideWidth = this.container.clientWidth;
  this.track.style.transform = `translateX(-${this.currentIndex * this.slideWidth}px)`;

  if (this.dots) {
    this.dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === this.currentIndex);
    });
  }
};

Slider.prototype.nextSlide = function () {
  this.currentIndex = (this.currentIndex + 1) % this.slides.length;
  this.updateSlider();
};

Slider.prototype.prevSlide = function () {
  this.currentIndex = (this.currentIndex - 1 + this.slides.length) % this.slides.length;
  this.updateSlider();
};

Slider.prototype.goToSlide = function (index) {
  if (index < 0 || index >= this.slides.length) return;
  this.currentIndex = index;
  this.updateSlider();
};

Slider.prototype.startAutoplay = function () {
  this.stopAutoplay();
  this.timer = setInterval(() => {
    this.nextSlide();
  }, this.config.interval);
};

Slider.prototype.stopAutoplay = function () {
  if (this.timer) {
    clearInterval(this.timer);
    this.timer = null;
  }
};

Slider.prototype.handleResize = function () {
  this.updateSlider();
};

Slider.prototype.addEvents = function () {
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
};


/* Наследование */
function AdvancedSlider(selector, config) {
  Slider.call(this, selector, config);

  this.startX = 0;
  this.currentX = 0;
  this.isDragging = false;
  this.isTouching = false;
  this.swipeThreshold = 50;

  this.init();
}

AdvancedSlider.prototype = Object.create(Slider.prototype);
AdvancedSlider.prototype.constructor = AdvancedSlider;

AdvancedSlider.prototype.addEvents = function () {
  Slider.prototype.addEvents.call(this);

  this.container.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });
  this.container.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: true });
  this.container.addEventListener('touchend', this.onTouchEnd.bind(this));

  this.container.addEventListener('mousedown', this.onMouseDown.bind(this));
  document.addEventListener('mousemove', this.onMouseMove.bind(this));
  document.addEventListener('mouseup', this.onMouseUp.bind(this));
};

AdvancedSlider.prototype.onTouchStart = function (e) {
  this.isTouching = true;
  this.startX = e.touches[0].clientX;
  this.currentX = this.startX;
};

AdvancedSlider.prototype.onTouchMove = function (e) {
  if (!this.isTouching) return;
  this.currentX = e.touches[0].clientX;
};

AdvancedSlider.prototype.onTouchEnd = function () {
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
};

AdvancedSlider.prototype.onMouseDown = function (e) {
  this.isDragging = true;
  this.startX = e.clientX;
  this.currentX = e.clientX;
};

AdvancedSlider.prototype.onMouseMove = function (e) {
  if (!this.isDragging) return;
  this.currentX = e.clientX;
};

AdvancedSlider.prototype.onMouseUp = function () {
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
};

new AdvancedSlider('#mySlider', {
  autoplay: true,
  interval: 2500,
  showDots: true,
  showArrows: true
});
/* ============================================
   MARANA - Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ============================================
    // NAVBAR
    // ============================================
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });

    // Force scrolled state on non-homepage pages (no hero)
    if (!document.querySelector('.hero')) {
        navbar.classList.add('scrolled');
    }

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.classList.toggle('nav-open');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // On mobile, toggle dropdown instead of navigating
            const parentDropdown = link.closest('.nav-dropdown');
            if (parentDropdown && window.innerWidth <= 768) {
                const dropdownMenu = parentDropdown.querySelector('.dropdown-menu');
                if (dropdownMenu) {
                    e.preventDefault();
                    parentDropdown.classList.toggle('open');
                    return;
                }
            }
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.classList.remove('nav-open');
        });
    });

    // Close mobile menu when clicking dropdown item
    document.querySelectorAll('.dropdown-menu a').forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.classList.remove('nav-open');
        });
    });

    // ============================================
    // SCROLL ANIMATIONS
    // ============================================
    const animElements = document.querySelectorAll('.animate-on-scroll');
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animElements.forEach(el => observer.observe(el));

    // ============================================
    // COUNTER ANIMATION (homepage only)
    // ============================================
    const counters = document.querySelectorAll('.hero-stat-value');
    let countersAnimated = false;

    function animateCounters() {
        if (countersAnimated) return;
        countersAnimated = true;

        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            const duration = 2000;
            const startTime = performance.now();

            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                counter.textContent = Math.floor(target * eased);

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = target;
                }
            }
            requestAnimationFrame(update);
        });
    }

    const heroCard = document.querySelector('.hero-card');
    if (heroCard) {
        const counterObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateCounters();
                counterObserver.unobserve(heroCard);
            }
        }, { threshold: 0.5 });
        counterObserver.observe(heroCard);
    }

    // ============================================
    // SLIDER CLASS (used on homepage for references)
    // ============================================
    class Slider {
        constructor(trackId, prevId, nextId, dotsId) {
            this.track = document.getElementById(trackId);
            this.prevBtn = document.getElementById(prevId);
            this.nextBtn = document.getElementById(nextId);
            this.dotsContainer = document.getElementById(dotsId);
            this.cards = this.track ? Array.from(this.track.children) : [];
            this.currentIndex = 0;
            this.cardsPerView = 3;
            this.autoplayInterval = null;

            if (!this.track || this.cards.length === 0) return;

            this.init();
        }

        init() {
            this.updateCardsPerView();
            this.createDots();
            this.update();
            this.bindEvents();
            this.startAutoplay();
        }

        updateCardsPerView() {
            const width = window.innerWidth;
            if (width <= 480) this.cardsPerView = 1;
            else if (width <= 1024) this.cardsPerView = 2;
            else this.cardsPerView = 3;
        }

        get maxIndex() {
            return Math.max(0, this.cards.length - this.cardsPerView);
        }

        createDots() {
            if (!this.dotsContainer) return;
            this.dotsContainer.innerHTML = '';
            const totalDots = this.maxIndex + 1;
            for (let i = 0; i < totalDots; i++) {
                const dot = document.createElement('button');
                dot.classList.add('slider-dot');
                if (i === 0) dot.classList.add('active');
                dot.setAttribute('aria-label', `Slajd ${i + 1}`);
                dot.addEventListener('click', () => this.goTo(i));
                this.dotsContainer.appendChild(dot);
            }
        }

        updateDots() {
            if (!this.dotsContainer) return;
            const dots = this.dotsContainer.querySelectorAll('.slider-dot');
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === this.currentIndex);
            });
        }

        update() {
            if (this.cards.length === 0) return;
            const card = this.cards[0];
            const gap = 24;
            const cardWidth = card.offsetWidth + gap;
            this.track.style.transform = `translateX(-${this.currentIndex * cardWidth}px)`;
            this.updateDots();
        }

        goTo(index) {
            this.currentIndex = Math.max(0, Math.min(index, this.maxIndex));
            this.update();
        }

        next() {
            if (this.currentIndex >= this.maxIndex) {
                this.goTo(0);
            } else {
                this.goTo(this.currentIndex + 1);
            }
        }

        prev() {
            if (this.currentIndex <= 0) {
                this.goTo(this.maxIndex);
            } else {
                this.goTo(this.currentIndex - 1);
            }
        }

        startAutoplay() {
            this.autoplayInterval = setInterval(() => this.next(), 5000);
        }

        stopAutoplay() {
            clearInterval(this.autoplayInterval);
        }

        resetAutoplay() {
            this.stopAutoplay();
            this.startAutoplay();
        }

        bindEvents() {
            if (this.prevBtn) {
                this.prevBtn.addEventListener('click', () => {
                    this.prev();
                    this.resetAutoplay();
                });
            }
            if (this.nextBtn) {
                this.nextBtn.addEventListener('click', () => {
                    this.next();
                    this.resetAutoplay();
                });
            }

            // Touch/swipe support
            let startX = 0;
            let isDragging = false;

            this.track.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
                isDragging = true;
                this.stopAutoplay();
            }, { passive: true });

            this.track.addEventListener('touchmove', (e) => {
                if (!isDragging) return;
            }, { passive: true });

            this.track.addEventListener('touchend', (e) => {
                if (!isDragging) return;
                isDragging = false;
                const endX = e.changedTouches[0].clientX;
                const diff = startX - endX;
                if (Math.abs(diff) > 50) {
                    if (diff > 0) this.next();
                    else this.prev();
                }
                this.startAutoplay();
            });

            // Pause autoplay on hover
            const wrapper = this.track.closest('.slider-wrapper');
            if (wrapper) {
                wrapper.addEventListener('mouseenter', () => {
                    this.stopAutoplay();
                });
                wrapper.addEventListener('mouseleave', () => {
                    this.startAutoplay();
                });
            }

            // Resize
            let resizeTimeout;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimeout);
                resizeTimeout = setTimeout(() => {
                    this.updateCardsPerView();
                    this.createDots();
                    if (this.currentIndex > this.maxIndex) {
                        this.currentIndex = this.maxIndex;
                    }
                    this.update();
                }, 250);
            });
        }
    }

    // Initialize sliders only if elements exist
    if (document.getElementById('servicesTrack')) {
        new Slider('servicesTrack', 'servicesPrev', 'servicesNext', 'servicesDots');
    }
    if (document.getElementById('refTrack')) {
        new Slider('refTrack', 'refPrev', 'refNext', 'refDots');
    }

    // ============================================
    // CONTACT FORM
    // ============================================
    const contactForm = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const inputs = contactForm.querySelectorAll('input, textarea');
            let isValid = true;

            inputs.forEach(input => {
                if (input.hasAttribute('required') && !input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#E53E3E';
                    setTimeout(() => {
                        input.style.borderColor = '';
                    }, 2000);
                }
            });

            if (!isValid) return;

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Wysyłanie...';
            submitBtn.disabled = true;

            setTimeout(() => {
                formSuccess.classList.add('show');
                submitBtn.textContent = 'Wyślij wiadomość';
                submitBtn.disabled = false;
                contactForm.reset();

                setTimeout(() => {
                    formSuccess.classList.remove('show');
                }, 5000);
            }, 1000);
        });
    }

    // ============================================
    // SMOOTH SCROLL for anchor links (homepage)
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ============================================
    // PARALLAX on hero shapes (throttled with rAF)
    // ============================================
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shapes = document.querySelectorAll('.shape');

    if (!prefersReducedMotion && shapes.length > 0) {
        let parallaxTicking = false;
        window.addEventListener('scroll', () => {
            if (!parallaxTicking) {
                parallaxTicking = true;
                requestAnimationFrame(() => {
                    const scrollY = window.scrollY;
                    if (scrollY < window.innerHeight) {
                        shapes.forEach((shape, i) => {
                            const speed = (i + 1) * 0.03;
                            shape.style.transform = `translateY(${scrollY * speed}px)`;
                        });
                    }
                    parallaxTicking = false;
                });
            }
        }, { passive: true });
    }

});

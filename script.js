document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const backToTop = document.getElementById('backToTop');
    const bookingForm = document.getElementById('bookingForm');
    const bookingModal = document.getElementById('bookingModal');
    const closeModal = document.getElementById('closeModal');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const sliderDots = document.getElementById('sliderDots');
    const testimonialsTrack = document.getElementById('testimonialsTrack');

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;

        if (scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        if (scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }

        updateActiveNavLink();
    });

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });

    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 150;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    darkModeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    let statsAnimated = false;

    function animateStats() {
        if (statsAnimated) return;

        const heroStats = document.querySelector('.hero-stats');
        if (!heroStats) return;

        const rect = heroStats.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            statsAnimated = true;

            statNumbers.forEach(stat => {
                const target = parseInt(stat.getAttribute('data-target'));
                const duration = 2000;
                const step = target / (duration / 16);
                let current = 0;

                const timer = setInterval(() => {
                    current += step;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    stat.textContent = Math.floor(current).toLocaleString() + (target >= 1000 ? '+' : '+');
                }, 16);
            });
        }
    }

    window.addEventListener('scroll', animateStats);
    animateStats();

    const animateElements = document.querySelectorAll('[data-animate]');

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animateElements.forEach(el => observer.observe(el));

    const testimonialCards = document.querySelectorAll('.testimonial-card');
    let currentSlide = 0;
    let slidesPerView = 3;
    let totalSlides = testimonialCards.length;
    let maxSlide = 0;

    function updateSlidesPerView() {
        if (window.innerWidth <= 768) {
            slidesPerView = 1;
        } else if (window.innerWidth <= 1024) {
            slidesPerView = 2;
        } else {
            slidesPerView = 3;
        }
        maxSlide = Math.max(0, totalSlides - slidesPerView);
        if (currentSlide > maxSlide) currentSlide = maxSlide;
        updateSlider();
        createDots();
    }

    function createDots() {
        sliderDots.innerHTML = '';
        for (let i = 0; i <= maxSlide; i++) {
            const dot = document.createElement('button');
            dot.classList.add('slider-dot');
            if (i === currentSlide) dot.classList.add('active');
            dot.addEventListener('click', () => {
                currentSlide = i;
                updateSlider();
            });
            sliderDots.appendChild(dot);
        }
    }

    function updateSlider() {
        const cardWidth = testimonialCards[0].offsetWidth + 24;
        testimonialsTrack.style.transform = `translateX(-${currentSlide * cardWidth}px)`;

        document.querySelectorAll('.slider-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    }

    prevBtn.addEventListener('click', () => {
        currentSlide = currentSlide > 0 ? currentSlide - 1 : maxSlide;
        updateSlider();
    });

    nextBtn.addEventListener('click', () => {
        currentSlide = currentSlide < maxSlide ? currentSlide + 1 : 0;
        updateSlider();
    });

    let autoSlide = setInterval(() => {
        currentSlide = currentSlide < maxSlide ? currentSlide + 1 : 0;
        updateSlider();
    }, 5000);

    const slider = document.querySelector('.testimonials-slider');
    slider.addEventListener('mouseenter', () => clearInterval(autoSlide));
    slider.addEventListener('mouseleave', () => {
        autoSlide = setInterval(() => {
            currentSlide = currentSlide < maxSlide ? currentSlide + 1 : 0;
            updateSlider();
        }, 5000);
    });

    window.addEventListener('resize', updateSlidesPerView);
    updateSlidesPerView();

    const resultCards = document.querySelectorAll('.result-card');

    resultCards.forEach(card => {
        const handle = card.querySelector('.result-slider-handle');
        const comparison = card.querySelector('.result-comparison');
        const after = card.querySelector('.result-after');
        let isDragging = false;

        const updatePosition = (x) => {
            const rect = comparison.getBoundingClientRect();
            let percent = ((x - rect.left) / rect.width) * 100;
            percent = Math.max(10, Math.min(90, percent));
            after.style.width = `${percent}%`;
            after.style.position = 'absolute';
            after.style.right = '0';
            handle.style.left = `${percent}%`;
        };

        handle.addEventListener('mousedown', () => isDragging = true);
        handle.addEventListener('touchstart', () => isDragging = true);

        window.addEventListener('mouseup', () => isDragging = false);
        window.addEventListener('touchend', () => isDragging = false);

        window.addEventListener('mousemove', (e) => {
            if (isDragging) updatePosition(e.clientX);
        });

        window.addEventListener('touchmove', (e) => {
            if (isDragging) updatePosition(e.touches[0].clientX);
        });
    });

    if (bookingForm) {
        const submitBtn = bookingForm.querySelector('button[type="submit"]');
        const btnIcon = submitBtn.querySelector('i');
        const btnLabel = submitBtn.querySelector('.btn-label');
        const formError = document.getElementById('formError');

        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();

            formError.classList.remove('visible');
            formError.textContent = '';
            submitBtn.disabled = true;
            btnIcon.style.display = 'none';
            btnLabel.textContent = 'Enviando...';
            const spinner = document.createElement('span');
            spinner.className = 'spinner';
            submitBtn.appendChild(spinner);

            const formData = new FormData(bookingForm);
            const data = Object.fromEntries(formData.entries());

            fetch('/api/reservas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
                .then(async res => {
                    const result = await res.json();
                    if (!res.ok) throw new Error(result.error || 'Error del servidor');
                    return result;
                })
                .then(result => {
                    console.log('Respuesta del backend:', result);
                    bookingForm.reset();
                    bookingModal.classList.add('active');
                })
                .catch(err => {
                    console.error('Error al guardar la reserva:', err);
                    formError.textContent = 'No pudimos procesar tu reserva. ' + err.message;
                    formError.classList.add('visible');
                })
                .finally(() => {
                    submitBtn.disabled = false;
                    btnIcon.style.display = '';
                    btnLabel.textContent = 'Confirmar Reserva';
                    spinner.remove();
                });
        });
    }

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            bookingModal.classList.remove('active');
        });
    }

    bookingModal.addEventListener('click', (e) => {
        if (e.target === bookingModal) {
            bookingModal.classList.remove('active');
        }
    });

    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    let lastScroll = 0;
    const floatingButtons = document.querySelector('.floating-buttons');

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;

        if (currentScroll > lastScroll && currentScroll > 300) {
            floatingButtons.style.transform = 'translateY(100px)';
        } else {
            floatingButtons.style.transform = 'translateY(0)';
        }

        lastScroll = currentScroll;
    });

    floatingButtons.style.transition = 'transform 0.3s ease';

    const style = document.createElement('style');
    style.textContent = `
        @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
        }
    `;
    document.head.appendChild(style);

    console.log('MAO Odontología Familiar - Website loaded successfully');
});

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

    // ============================================
    // CHATBOT WIDGET - Versión de prueba (sin WhatsApp)
    // ============================================
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotContainer = document.getElementById('chatbotContainer');
    const chatbotClose = document.getElementById('chatbotClose');
    const chatbotIcon = document.getElementById('chatbotIcon');
    const chatbotBadge = document.getElementById('chatbotBadge');
    const chatbotBody = document.getElementById('chatbotBody');
    const chatbotOptions = document.getElementById('chatbotOptions');
    const chatbotFooter = document.querySelector('.chatbot-footer');

    const WHATSAPP_NUMBER = '56948603194';

    // Base de conocimiento del chatbot
    const chatbotKnowledge = {
        servicios: {
            message: `🦷 <strong>Nuestros servicios principales:</strong>

✨ <strong>Limpieza Dental</strong> - $30.000
😁 <strong>Ortodoncia</strong> - Evaluación $10.000
🔩 <strong>Implantes Dentales</strong> - Desde $700.000
💎 <strong>Blanqueamiento Láser</strong> - $120.000
🔧 <strong>Endodoncia</strong> - Desde $120.000
💎 <strong>Carillas Estéticas</strong> - Desde $180.000
👶 <strong>Odontopediatría</strong> - Desde $20.000
🚨 <strong>Urgencias Dentales</strong> - Atención inmediata

<em>*Los precios pueden variar según cada caso</em>`,
            followUp: ['agendar', 'horarios']
        },
        horarios: {
            message: `📅 <strong>Horarios de atención:</strong>

🕐 Lunes a Viernes: <strong>10:30 - 19:00 hrs</strong>
🚫 Sábados y Domingos: <strong>A llamado</strong>

📍 <strong>Dirección:</strong>
Pedro Montt 774
Villarrica, Región de la Araucanía
Chile

🚗 Estacionamiento disponible en la zona`,
            followUp: ['agendar']
        },
        agendar: {
            message: `📝 <strong>Para agendar tu cita, necesito algunos datos:</strong>

1️⃣ Nombre completo
2️⃣ Teléfono de contacto
3️⃣ Servicio que necesitas
4️⃣ Fecha preferida
5️⃣ Hora preferida (entre 10:30 - 19:00)

<strong>Opciones para agendar:</strong>

📱 <strong>WhatsApp:</strong> Más rápido y directo
📅 <strong>Formulario web:</strong> Justo debajo en esta página
📞 <strong>Llamada:</strong> +56 9 4860 3194

Una vez que envíes tus datos, te confirmamos en menos de 24 horas. ✅`,
            followUp: ['whatsapp', 'formulario']
        },
        doctores: {
            message: `👩‍⚕️ <strong>Nuestras especialistas:</strong>

<strong>Dra. María José Muñoz Ortega</strong>
• Co-Fundadora de MAO
• Especialista en ortodoncia invisible y brackets estéticos
• +15 años de experiencia
• +2000 casos exitosos
• ⭐ 5.0 en reseñas

<strong>Dra. Myri Gebert</strong>
• Co-Fundadora de MAO
• Especialista en ortodoncia y tratamientos integrales
• +15 años de experiencia
• +3000 pacientes atendidos
• ⭐ 5.0 en reseñas

Ambas doctoras están comprometidas con tu salud bucal y tu mejor sonrisa. 😁`,
            followUp: ['agendar', 'servicios']
        },
        urgencia: {
            message: `🚨 <strong>¿Emergencia dental?</strong>

Entendemos que necesitas atención urgente.

<strong>Horario de atención:</strong>
Lunes a Viernes: 10:30 - 19:00 hrs

<strong>Opciones inmediatas:</strong>

📱 <strong>WhatsApp directo:</strong> Te atendemos lo antes posible
📞 <strong>Llamar ahora:</strong> +56 9 4860 3194
🏃 <strong>Ven directamente:</strong> Pedro Montt 774, Villarrica

Si es fuera de horario, déjanos un mensaje y te contactamos a primera hora mañana.`,
            followUp: ['whatsapp', 'llamar']
        }
    };

    // Abrir/cerrar chatbot
    if (chatbotToggle) {
        chatbotToggle.addEventListener('click', () => {
            const isOpen = chatbotContainer.classList.contains('open');
            if (isOpen) {
                chatbotContainer.classList.remove('open');
                chatbotToggle.classList.remove('active');
                chatbotIcon.className = 'fas fa-comment-dots';
            } else {
                chatbotContainer.classList.add('open');
                chatbotToggle.classList.add('active');
                chatbotIcon.className = 'fas fa-times';
                chatbotBadge.classList.add('hidden');
            }
        });
    }

    if (chatbotClose) {
        chatbotClose.addEventListener('click', () => {
            chatbotContainer.classList.remove('open');
            chatbotToggle.classList.remove('active');
            chatbotIcon.className = 'fas fa-comment-dots';
        });
    }

    // Mostrar badge después de 3 segundos
    setTimeout(() => {
        if (chatbotBadge) {
            chatbotBadge.classList.remove('hidden');
        }
    }, 3000);

    // Función para agregar mensaje del bot
    function addBotMessage(message, delay = 0) {
        setTimeout(() => {
            const botMessage = document.createElement('div');
            botMessage.className = 'chatbot-message';
            botMessage.innerHTML = `
                <div class="chatbot-avatar">
                    <img src="logo_mao_transparente.png" alt="MAO">
                </div>
                <div class="chatbot-bubble">
                    ${message}
                    <span class="chatbot-time">Ahora</span>
                </div>
            `;
            chatbotBody.appendChild(botMessage);
            chatbotBody.scrollTop = chatbotBody.scrollHeight;
        }, delay);
    }

    // Función para agregar mensaje del usuario
    function addUserMessage(message) {
        const userMessage = document.createElement('div');
        userMessage.className = 'chatbot-message';
        userMessage.style.justifyContent = 'flex-end';
        userMessage.innerHTML = `
            <div class="chatbot-bubble user-bubble">
                <p>${message}</p>
                <span class="chatbot-time">Ahora</span>
            </div>
        `;
        chatbotBody.appendChild(userMessage);
        chatbotBody.scrollTop = chatbotBody.scrollHeight;
    }

    // Función para crear botones de seguimiento
    function createFollowUpButtons(options) {
        const followUpDiv = document.createElement('div');
        followUpDiv.className = 'chatbot-options';
        followUpDiv.style.marginTop = '8px';
        followUpDiv.style.animation = 'chatbotFadeIn 0.4s ease-out';

        options.forEach((opt, index) => {
            const btn = document.createElement('button');
            btn.className = 'chatbot-option';
            btn.setAttribute('data-followup-key', String(index + 1));
            
            let icon = 'fas fa-arrow-right';
            let label = '';

            if (opt === 'whatsapp') {
                icon = 'fab fa-whatsapp';
                label = 'Contactar por WhatsApp';
                btn.addEventListener('click', () => {
                    addUserMessage('Contactar por WhatsApp');
                    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola, quiero agendar una cita en MAO Odontología Familiar')}`;
                    setTimeout(() => window.open(whatsappURL, '_blank'), 500);
                });
            } else if (opt === 'llamar') {
                icon = 'fas fa-phone';
                label = 'Llamar ahora';
                btn.addEventListener('click', () => {
                    addUserMessage('Llamar ahora');
                    setTimeout(() => window.location.href = 'tel:+56948603194', 500);
                });
            } else if (opt === 'formulario') {
                icon = 'fas fa-calendar-check';
                label = 'Ir al formulario de reserva';
                btn.addEventListener('click', () => {
                    addUserMessage('Ir al formulario de reserva');
                    setTimeout(() => {
                        document.querySelector('#reserva').scrollIntoView({ behavior: 'smooth' });
                        chatbotContainer.classList.remove('open');
                        chatbotToggle.classList.remove('active');
                        chatbotIcon.className = 'fas fa-comment-dots';
                    }, 500);
                });
            } else if (opt === 'agendar') {
                icon = 'fas fa-calendar-check';
                label = 'Agendar una cita';
                btn.addEventListener('click', () => handleOptionClick('agendar', 'Agendar una cita'));
            } else if (opt === 'servicios') {
                icon = 'fas fa-tooth';
                label = 'Ver servicios y precios';
                btn.addEventListener('click', () => handleOptionClick('servicios', 'Ver servicios y precios'));
            } else if (opt === 'horarios') {
                icon = 'fas fa-clock';
                label = 'Horarios y ubicación';
                btn.addEventListener('click', () => handleOptionClick('horarios', 'Horarios y ubicación'));
            }

            btn.innerHTML = `<span class="chatbot-option-number">${index + 1}</span><i class="${icon}"></i><span>${label}</span>`;
            followUpDiv.appendChild(btn);
        });

        chatbotBody.appendChild(followUpDiv);
        chatbotBody.scrollTop = chatbotBody.scrollHeight;
        
        // Agregar mensaje de ayuda para números
        const helpMessage = document.createElement('div');
        helpMessage.className = 'chatbot-message';
        helpMessage.innerHTML = `
            <div class="chatbot-avatar">
                <img src="logo_mao_transparente.png" alt="MAO">
            </div>
            <div class="chatbot-bubble">
                <p style="font-size: 0.75rem; color: var(--text-muted, #6b7280);">💡 Escribe un número (1-${options.length}) o haz clic en una opción</p>
            </div>
        `;
        chatbotBody.appendChild(helpMessage);
        chatbotBody.scrollTop = chatbotBody.scrollHeight;
        
        // Actualizar estado de seguimiento activo
        updateFollowUpState(followUpDiv);
    }

    // Estado de seguimiento activo
    let activeFollowUp = null;
    
    function updateFollowUpState(followUpDiv) {
        // Desactivar seguimiento anterior si existe
        if (activeFollowUp) {
            const oldButtons = activeFollowUp.querySelectorAll('.chatbot-option');
            oldButtons.forEach(opt => {
                opt.style.pointerEvents = 'none';
                opt.style.opacity = '0.5';
            });
        }
        activeFollowUp = followUpDiv;
    }

    // Manejar clic en opciones principales
    function handleOptionClick(action, label) {
        // Deshabilitar opciones principales
        const allOptions = chatbotOptions.querySelectorAll('.chatbot-option');
        allOptions.forEach(opt => {
            opt.style.pointerEvents = 'none';
            opt.style.opacity = '0.5';
        });

        // Agregar mensaje del usuario
        addUserMessage(label);

        // Obtener respuesta del conocimiento
        const response = chatbotKnowledge[action];
        if (response) {
            // Agregar respuesta del bot
            addBotMessage(response.message, 800);

            // Agregar botones de seguimiento si existen
            if (response.followUp && response.followUp.length > 0) {
                setTimeout(() => {
                    createFollowUpButtons(response.followUp);
                }, 1200);
            }
        }
    }

    // Event listener para opciones del chatbot
    if (chatbotOptions) {
        chatbotOptions.addEventListener('click', (e) => {
            const option = e.target.closest('.chatbot-option');
            if (!option) return;

            const action = option.getAttribute('data-action');
            const label = option.querySelector('span:last-child').textContent;
            
            // Si es WhatsApp, abrir directamente
            if (action === 'whatsapp') {
                // Deshabilitar opciones
                const allOptions = chatbotOptions.querySelectorAll('.chatbot-option');
                allOptions.forEach(opt => {
                    opt.style.pointerEvents = 'none';
                    opt.style.opacity = '0.5';
                });
                option.style.opacity = '1';
                
                addUserMessage(label);
                
                addBotMessage('¡Perfecto! Te voy a conectar con nuestro equipo por WhatsApp. Serás redirigido en un momento... 💬', 800);
                
                setTimeout(() => {
                    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola! Vi la información en su web y tengo una consulta.')}`;
                    window.open(whatsappURL, '_blank');
                }, 2000);
                return;
            }
            
            handleOptionClick(action, label);
        });
    }

    // Event listener para teclado (números 1-6)
    document.addEventListener('keydown', (e) => {
        // Solo funcionar si el chatbot está abierto
        if (!chatbotContainer.classList.contains('open')) return;
        
        // Verificar si se presionó un número del 1 al 6
        const key = e.key;
        if (['1', '2', '3', '4', '5', '6'].includes(key)) {
            // Primero verificar si hay botones de seguimiento activos
            const allFollowUpContainers = chatbotBody.querySelectorAll('.chatbot-options');
            const followUpContainers = Array.from(allFollowUpContainers).filter(container => 
                container !== chatbotOptions && container.querySelector('.chatbot-option')
            );
            
            // Si hay botones de seguimiento, usarlos
            if (followUpContainers.length > 0) {
                const lastFollowUp = followUpContainers[followUpContainers.length - 1];
                const followUpButtons = lastFollowUp.querySelectorAll('.chatbot-option');
                const optionIndex = parseInt(key) - 1;
                
                if (followUpButtons[optionIndex] && followUpButtons[optionIndex].style.pointerEvents !== 'none') {
                    followUpButtons[optionIndex].click();
                }
            } else {
                // Si no hay botones de seguimiento, usar las opciones principales
                const options = chatbotOptions.querySelectorAll('.chatbot-option');
                const optionIndex = parseInt(key) - 1;
                
                if (options[optionIndex]) {
                    options[optionIndex].click();
                }
            }
        }
    });

    // Ocultar badge cuando el usuario hace scroll después de ver el chatbot
    let chatbotShownBadge = false;
    if (chatbotBadge) {
        window.addEventListener('scroll', () => {
            if (!chatbotShownBadge && window.scrollY > 300) {
                chatbotBadge.classList.remove('hidden');
                chatbotShownBadge = true;
            }
        });
    }

    // Cambiar texto del footer
    if (chatbotFooter) {
        chatbotFooter.innerHTML = `
            <p class="chatbot-footer-text">
                <i class="fas fa-info-circle"></i> Modo de prueba - Las respuestas son automáticas
            </p>
        `;
    }
});

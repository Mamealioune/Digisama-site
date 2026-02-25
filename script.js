document.addEventListener('DOMContentLoaded', () => {
    // ============================================
    // 1. HAMBURGER MENU
    // ============================================
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.getElementById('nav-links');

    function closeMenu() {
        if (!navLinks || !hamburger) return;
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
        document.body.style.overflow = '';
    }

    function toggleMenu() {
        if (!navLinks || !hamburger) return;
        const open = navLinks.classList.toggle('open');
        hamburger.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.classList.toggle('menu-open', open);
        document.body.style.overflow = open ? 'hidden' : '';
    }

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });

        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && navLinks.classList.contains('open')) {
                if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
                    closeMenu();
                }
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768 && navLinks.classList.contains('open')) {
                closeMenu();
            }
        });
    }

    // Smooth scroll and close mobile menu
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            if (window.innerWidth <= 768) {
                closeMenu();
            }
        });
    });

    // Navbar background on scroll
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('nav');
        if (window.scrollY > 100) {
            nav.style.background = 'rgba(255, 255, 255, 0.98)';
            nav.style.boxShadow = '0 5px 30px rgba(0,0,0,0.1)';
        } else {
            nav.style.background = 'rgba(255, 255, 255, 0.95)';
            nav.style.boxShadow = '0 2px 20px rgba(0,0,0,0.05)';
        }
    });

    // ============================================
    // 2. ANIMATE ELEMENTS ON SCROLL
    // ============================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.service-card, .portfolio-item, .testimonial-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease-out';
        observer.observe(el);
    });

    // ============================================
    // 2.b UNDERLINE DRAW ANIMATION
    // Draws the SVG path under the highlighted words when in view
    // ============================================
    (function(){
        const wraps = document.querySelectorAll('.underline-wrap');
        if (!wraps || wraps.length === 0) return;

        wraps.forEach(wrap => {
            const path = wrap.querySelector('.underline-path');
            if (!path) return;
            // compute path length after layout
            const length = path.getTotalLength();
            path.style.strokeDasharray = length;
            path.style.strokeDashoffset = length;
            path.style.transition = 'stroke-dashoffset 1.25s cubic-bezier(.22,.8,.37,1)';
            path.style.opacity = '1';
        });

        const underlineObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const path = entry.target.querySelector('.underline-path');
                    if (path) path.style.strokeDashoffset = '0';
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        wraps.forEach(wrap => underlineObserver.observe(wrap));
    })();

    // ============================================
    // 3. HERO LOGO GRANULAR DISPERSION
    // ============================================
    (function () {
        const wrapper = document.getElementById('hero-logo');
        if (!wrapper) return;
        const dispm = document.getElementById('dispm');
        const noise = document.getElementById('noise');
        const dispImg = wrapper.querySelector('.hero-logo-disp');

        const MAX_SCALE = 80;
        const MIN_SCALE = 0;
        const MIN_BF = 0.02;
        const MAX_BF = 0.12;
        const RADIUS = 160;

        function setDisplacement(scale, bf) {
            if (dispm) dispm.setAttribute('scale', scale.toFixed(1));
            if (noise) noise.setAttribute('baseFrequency', bf.toFixed(3));
        }

        function handleMove(e) {
            const rect = wrapper.getBoundingClientRect();
            const clientX = (e.touches ? e.touches[0].clientX : e.clientX);
            const clientY = (e.touches ? e.touches[0].clientY : e.clientY);
            const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
            const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const dx = (x - cx);
            const dy = (y - cy);
            const dist = Math.sqrt(dx*dx + dy*dy);
            const maxDist = Math.sqrt(cx*cx + cy*cy);
            const norm = Math.min(1, dist / maxDist);

            const scale = MIN_SCALE + (1 - norm) * MAX_SCALE;
            const bf = MIN_BF + (1 - norm) * (MAX_BF - MIN_BF);

            setDisplacement(scale, bf);

            dispImg.style.clipPath = `circle(${RADIUS}px at ${x}px ${y}px)`;
            dispImg.style.webkitClipPath = `circle(${RADIUS}px at ${x}px ${y}px)`;
            dispImg.style.opacity = 1;
        }

        function handleEnter() {
            dispImg.style.opacity = 1;
        }

        function handleLeave() {
            dispImg.style.opacity = 0;
            setDisplacement(0, MIN_BF);
            dispImg.style.clipPath = `circle(0px at 50% 50%)`;
            dispImg.style.webkitClipPath = `circle(0px at 50% 50%)`;
        }

        wrapper.addEventListener('mousemove', handleMove);
        wrapper.addEventListener('mouseenter', handleEnter);
        wrapper.addEventListener('mouseleave', handleLeave);

        wrapper.addEventListener('touchstart', (e) => {
            handleMove(e);
            e.preventDefault();
        }, { passive: false });

        wrapper.addEventListener('touchmove', (e) => {
            handleMove(e);
            e.preventDefault();
        }, { passive: false });

        wrapper.addEventListener('touchend', handleLeave);
    })();

    // ============================================
    // 4. COUNT-UP ANIMATION FOR STATS
    // ============================================
    (function () {
        const statEls = document.querySelectorAll('.stat-number');
        if (!statEls || statEls.length === 0) return;

        function animateCount(el, duration = 1400) {
            if (el.dataset.animated === 'true') return;
            const target = parseInt(el.dataset.target, 10) || 0;
            const suffix = el.dataset.suffix || '';
            const startTime = performance.now();

            function step(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const ease = 1 - Math.pow(1 - progress, 3);
                const current = Math.floor(ease * target);
                el.textContent = `${current}${suffix}`;
                if (progress < 1) {
                    requestAnimationFrame(step);
                } else {
                    el.textContent = `${target}${suffix}`;
                    el.dataset.animated = 'true';
                }
            }
            requestAnimationFrame(step);
        }

        const statObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.45 });

        statEls.forEach(el => {
            el.textContent = '0';
            statObserver.observe(el);
        });
    })();

    // ============================================
    // 5. HERO DECOR PARALLAX
    // ============================================
    (function () {
        const heroVisual = document.querySelector('.hero-visual');
        const decor = document.querySelector('.hero-decor');
        if (!heroVisual || !decor) return;

        let raf = null;
        let lastX = 0;
        let lastY = 0;

        function onMove(e) {
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            const rect = heroVisual.getBoundingClientRect();
            const x = (clientX - rect.left) / rect.width - 0.5;
            const y = (clientY - rect.top) / rect.height - 0.5;
            lastX = x;
            lastY = y;
            if (!raf) raf = requestAnimationFrame(updateDecor);
        }

        function updateDecor() {
            raf = null;
            const moveX = lastX * 12;
            const moveY = lastY * 10;
            decor.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) rotate(-8deg)`;
        }

        function resetDecor() {
            if (raf) cancelAnimationFrame(raf);
            raf = null;
            decor.style.transform = `rotate(-8deg)`;
        }

        heroVisual.addEventListener('mousemove', onMove);
        heroVisual.addEventListener('touchmove', onMove, { passive: true });
        heroVisual.addEventListener('mouseleave', resetDecor);
        heroVisual.addEventListener('touchend', resetDecor);
    })();

    // ============================================
    // 6. PRICING TOGGLE
    // ============================================
    (function () {
        const toggle = document.getElementById('pricing-toggle');
        if (!toggle) return;
        const priceEls = document.querySelectorAll('.bundle-price');

        function parseNumber(v) {
            if (v == null) return 0;
            return Number(String(v).replace(/\s/g, '').replace(',', '.')) || 0;
        }

        function formatCurrency(value, currency) {
            if (!currency) currency = 'EUR';
            if (currency.toUpperCase() === 'XOF' || currency.toUpperCase() === 'FCFA') {
                return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(value)) + ' FCFA';
            }
            return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(value);
        }

        function updatePrices(isAnnual) {
            priceEls.forEach(el => {
                const monthly = parseNumber(el.dataset.monthly);
                const annual = el.dataset.annual ? parseNumber(el.dataset.annual) : Math.round(monthly * 0.9);
                const currency = (el.dataset.currency || 'EUR').toUpperCase();

                if (isAnnual) {
                    el.innerHTML = `${formatCurrency(annual, currency)}<span class="billing">/mois (Annuel)</span>`;
                } else {
                    el.innerHTML = `${formatCurrency(monthly, currency)}<span class="billing">/mois</span>`;
                }
            });
        }

        updatePrices(false);
        toggle.addEventListener('change', () => updatePrices(toggle.checked));
    })();

    // ============================================
    // 7. FAQ ACCORDION
    // ============================================
    (function () {
        const faqSection = document.getElementById('faq');
        if (!faqSection) {
            console.log('FAQ section not found');
            return;
        }

        const items = Array.from(faqSection.querySelectorAll('.faq-item'));
        console.log('FAQ items found:', items.length);

        const backdrop = document.getElementById('faq-backdrop');

        const closeAll = () => {
            items.forEach(item => {
                const btn = item.querySelector('.faq-toggle');
                const panel = item.querySelector('.faq-panel');
                item.classList.remove('open');
                if (btn) btn.setAttribute('aria-expanded', 'false');
                if (panel) panel.style.maxHeight = null;
            });
            if (backdrop) backdrop.classList.remove('visible');
        };

        function openItem(item) {
            items.forEach(i => {
                if (i !== item) {
                    const btn = i.querySelector('.faq-toggle');
                    const panel = i.querySelector('.faq-panel');
                    i.classList.remove('open');
                    if (btn) btn.setAttribute('aria-expanded', 'false');
                    if (panel) panel.style.maxHeight = null;
                }
            });

            const btn = item.querySelector('.faq-toggle');
            const panel = item.querySelector('.faq-panel');

            if (!btn || !panel) {
                console.warn('Button or panel missing for item:', item);
                return;
            }

            if (item.classList.contains('open')) {
                // close
                item.classList.remove('open');
                btn.setAttribute('aria-expanded', 'false');
                panel.style.maxHeight = panel.scrollHeight + 'px';
                requestAnimationFrame(() => {
                    panel.style.maxHeight = '0px';
                });
                //if (backdrop) backdrop.classList.remove('visible');
            } else {
                // open
                item.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
                panel.style.maxHeight = panel.scrollHeight + 'px';
                const onTransitionEnd = () => {
                    if (item.classList.contains('open')) {
                        panel.style.maxHeight = 'none';
                    }
                    panel.removeEventListener('transitionend', onTransitionEnd);
                };
                panel.addEventListener('transitionend', onTransitionEnd);
                //if (backdrop) backdrop.classList.add('visible');
            }
        }

        items.forEach((item) => {
            const btn = item.querySelector('.faq-toggle');
            if (!btn) {
                console.warn('No button found in FAQ item:', item);
                return;
            }
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openItem(item);
            });
        });

        if (backdrop) {
            backdrop.addEventListener('click', () => closeAll());
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeAll();
        });

        document.addEventListener('click', (event) => {
            if (!faqSection.contains(event.target)) {
                const anyOpen = items.some(i => i.classList.contains('open'));
                if (anyOpen) closeAll();
            }
        });

        window.addEventListener('resize', () => {
            items.forEach(item => {
                if (item.classList.contains('open')) {
                    const panel = item.querySelector('.faq-panel');
                    if (panel) {
                        panel.style.maxHeight = panel.scrollHeight + 'px';
                        setTimeout(() => { panel.style.maxHeight = 'none'; }, 250);
                    }
                }
            });
        });
    })();

});

const NO_CLIP = "polygon(0 0, 100% 0, 100% 100%, 0% 100%)";
const BOTTOM_RIGHT_CLIP = "polygon(0 0, 100% 0, 0 0, 0% 100%)";
const TOP_RIGHT_CLIP = "polygon(0 0, 0 100%, 100% 100%, 0% 100%)";
const BOTTOM_LEFT_CLIP = "polygon(100% 100%, 100% 0, 100% 100%, 0 100%)";
const TOP_LEFT_CLIP = "polygon(0 0, 100% 0, 100% 100%, 100% 0)";

const ENTRANCE_KEYFRAMES = {
    left: [BOTTOM_RIGHT_CLIP, NO_CLIP],
    bottom: [BOTTOM_RIGHT_CLIP, NO_CLIP],
    top: [BOTTOM_RIGHT_CLIP, NO_CLIP],
    right: [TOP_LEFT_CLIP, NO_CLIP],
};

const EXIT_KEYFRAMES = {
    left: [NO_CLIP, TOP_RIGHT_CLIP],
    bottom: [NO_CLIP, TOP_RIGHT_CLIP],
    top: [NO_CLIP, TOP_RIGHT_CLIP],
    right: [NO_CLIP, BOTTOM_LEFT_CLIP],
};

function getNearestSide(e, box) {
    const proximityToLeft = {
        proximity: Math.abs(box.left - e.clientX),
        side: "left",
    };
    const proximityToRight = {
        proximity: Math.abs(box.right - e.clientX),
        side: "right",
    };
    const proximityToTop = {
        proximity: Math.abs(box.top - e.clientY),
        side: "top",
    };
    const proximityToBottom = {
        proximity: Math.abs(box.bottom - e.clientY),
        side: "bottom",
    };

    const sortedProximity = [
        proximityToLeft,
        proximityToRight,
        proximityToTop,
        proximityToBottom,
    ].sort((a, b) => a.proximity - b.proximity);

    return sortedProximity[0].side;
}

function animateClipPath(element, keyframes) {
    element.animate(
        { clipPath: keyframes },
        { duration: 400, fill: "forwards", easing: "ease" }
    );
}

document.querySelectorAll('.link-box').forEach(link => {
    const overlay = link.querySelector('.overlay');

    link.addEventListener('mouseenter', (e) => {
        const box = link.getBoundingClientRect();
        const side = getNearestSide(e, box);
        animateClipPath(overlay, ENTRANCE_KEYFRAMES[side]);
    });

    link.addEventListener('mouseleave', (e) => {
        const box = link.getBoundingClientRect();
        const side = getNearestSide(e, box);
        animateClipPath(overlay, EXIT_KEYFRAMES[side]);
    });
});

const toggleButtons = document.querySelectorAll('.toggle-btn');
        const companyField = document.getElementById('companyField');
        const phoneField = document.getElementById('phoneField');
        const individualImage = document.getElementById('individualImage');
        const companyImage = document.getElementById('companyImage');
        const form = document.getElementById('contactForm');
        
        let currentType = 'individual';

        toggleButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.dataset.type;
                
                if (type === currentType) return;
                
                currentType = type;

                toggleButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                if (type === 'company') {
                    companyField.classList.remove('hidden');
                    phoneField.classList.remove('hidden');
                    individualImage.classList.add('hidden');
                    companyImage.classList.remove('hidden');
                } else {
                    companyField.classList.add('hidden');
                    phoneField.classList.add('hidden');
                    individualImage.classList.remove('hidden');
                    companyImage.classList.add('hidden');
                }
            });
        });

        companyField.classList.add('hidden');
        phoneField.classList.add('hidden');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('name').value,
                type: currentType,
                email: document.getElementById('email').value,
                message: document.getElementById('message').value
            };

            if (currentType === 'company') {
                formData.companyName = document.getElementById('companyName').value;
                formData.phone = document.getElementById('phone').value;
            }

            console.log('Form submitted:', formData);
            alert('Formulaire envoyé avec succès! (voir console pour les données)');
        });
        
        // Slider functionality
        let currentSlide = 0;
        const slides = document.querySelectorAll('.slide');
        const dots = document.querySelectorAll('.dot');
        const totalSlides = slides.length;

        function showSlide(index) {
            slides.forEach((slide, i) => {
                slide.classList.remove('active');
                dots[i].classList.remove('active');
            });

            if (index >= totalSlides) {
                currentSlide = 0;
            } else if (index < 0) {
                currentSlide = totalSlides - 1;
            } else {
                currentSlide = index;
            }

            slides[currentSlide].classList.add('active');
            dots[currentSlide].classList.add('active');
        }

        document.getElementById('nextSlide').addEventListener('click', () => {
            showSlide(currentSlide + 1);
        });

        document.getElementById('prevSlide').addEventListener('click', () => {
            showSlide(currentSlide - 1);
        });

        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showSlide(index);
            });
        });

        // Auto slide every 7 seconds
        setInterval(() => {
            showSlide(currentSlide + 1);
        }, 7000);


        /**
 * ============================================
 * FICHIER: partners.js
 * Scripts pour la section Nos Partenaires - Digisama
 * ============================================
 */

// Attendre que le DOM soit complètement chargé
document.addEventListener('DOMContentLoaded', function() {
    
    // ============================================
    // 1. ANIMATION AU SCROLL POUR LES PARTENAIRES
    // ============================================
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const fadeInObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Animation décalée pour chaque item
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 50); // Délai de 50ms entre chaque item
                
                fadeInObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Appliquer l'animation à tous les items partenaires
    const partnerItems = document.querySelectorAll('.partner-item');
    partnerItems.forEach((item) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = 'all 0.6s ease-out';
        fadeInObserver.observe(item);
    });

    // ============================================
    // 2. ANIMATION DES STATISTIQUES (COMPTEURS)
    // ============================================
    
    function animateCounter(element) {
        const text = element.textContent;
        const target = parseInt(text);
        const suffix = text.replace(/[0-9]/g, ''); // Extraire +, %, etc.
        
        if (isNaN(target)) return;
        
        const duration = 2000; // Durée en ms
        const increment = target / (duration / 16); // 60 FPS
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target + suffix;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current) + suffix;
            }
        }, 16);
    }

    // Observer pour les statistiques
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const statNumbers = entry.target.querySelectorAll('.stat-number');
                statNumbers.forEach(stat => {
                    animateCounter(stat);
                });
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.partners-stats');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }

    // ============================================
    // 3. TOGGLE ENTRE GRILLE ET MARQUEE
    // ============================================
    
    function toggleView() {
        const grid = document.querySelector('.partners-grid');
        const marquee = document.querySelector('.partners-marquee');
        
        if (!grid || !marquee) return;
        
        if (grid.style.display === 'none') {
            grid.style.display = 'grid';
            marquee.style.display = 'none';
            console.log('Mode: Grille');
        } else {
            grid.style.display = 'none';
            marquee.style.display = 'block';
            console.log('Mode: Marquee défilant');
        }
    }

    // Basculer avec la touche "M"
    document.addEventListener('keydown', (e) => {
        if (e.key === 'm' || e.key === 'M') {
            toggleView();
        }
    });

    // ============================================
    // 4. SUIVI DES CLICS SUR LES PARTENAIRES
    // ============================================
    
    partnerItems.forEach((item) => {
        item.addEventListener('click', function() {
            const img = this.querySelector('.partner-logo');
            const partnerName = img ? img.alt : 'Partenaire inconnu';
            
            console.log(`Clic sur le partenaire: ${partnerName}`);
            
            // Vous pouvez ici ajouter du tracking Analytics
            // Par exemple: gtag('event', 'partner_click', { partner_name: partnerName });
            
            // Animation de feedback visuel
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });

    // ============================================
    // 5. LAZY LOADING DES IMAGES
    // ============================================
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    
                    // Si l'image a un attribut data-src, le charger
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px' // Charger 50px avant d'être visible
        });

        // Observer toutes les images avec data-src
        const lazyImages = document.querySelectorAll('img[data-src]');
        lazyImages.forEach(img => {
            imageObserver.observe(img);
        });
    }

    // ============================================
    // 6. GESTION DU BOUTON CTA
    // ============================================
    
    const ctaButton = document.querySelector('.btn-partner');
    if (ctaButton) {
        ctaButton.addEventListener('click', function(e) {
            // Animation de clic
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
            
            console.log('Clic sur le bouton "Devenir Partenaire"');
            
            // Tracking Analytics (exemple)
            // gtag('event', 'cta_click', { button_name: 'become_partner' });
        });
    }

    // ============================================
    // 7. FILTRAGE DES PARTENAIRES (OPTIONNEL)
    // ============================================
    
    // Si vous ajoutez des boutons de filtre par catégorie
    const filterButtons = document.querySelectorAll('.filter-btn');
    if (filterButtons.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const category = this.dataset.category;
                
                // Retirer la classe active des autres boutons
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Filtrer les partenaires
                partnerItems.forEach(item => {
                    if (category === 'all' || item.dataset.category === category) {
                        item.style.display = 'flex';
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'translateY(0)';
                        }, 50);
                    } else {
                        item.style.opacity = '0';
                        item.style.transform = 'translateY(20px)';
                        setTimeout(() => {
                            item.style.display = 'none';
                        }, 300);
                    }
                });
                
                console.log(`Filtrage par catégorie: ${category}`);
            });
        });
    }

    // ============================================
    // 8. GESTION DE LA PERFORMANCE
    // ============================================
    
    // Désactiver les animations si l'utilisateur préfère réduire les mouvements
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('*').forEach(el => {
            el.style.animation = 'none';
            el.style.transition = 'none';
        });
        console.log('Animations désactivées (prefers-reduced-motion)');
    }

    // ============================================
    // 9. DÉTECTION DU SCROLL POUR EFFETS
    // ============================================
    
    let lastScrollTop = 0;
    const partnersSection = document.querySelector('.partners-section');
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Effet parallaxe léger (optionnel)
        if (partnersSection) {
            const rect = partnersSection.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                const offset = (window.innerHeight - rect.top) * 0.1;
                partnersSection.style.transform = `translateY(${offset}px)`;
            }
        }
        
        lastScrollTop = scrollTop;
    }, { passive: true });

    // ============================================
    // 10. RACCOURCIS CLAVIER (DEBUG)
    // ============================================
    
    document.addEventListener('keydown', (e) => {
        // CTRL + SHIFT + D = Mode debug
        if (e.ctrlKey && e.shiftKey && e.key === 'D') {
            console.log('=== MODE DEBUG ===');
            console.log('Nombre de partenaires:', partnerItems.length);
            console.log('Stats section visible:', !!statsSection);
            console.log('=================');
        }
    });

    // ============================================
    // INITIALISATION TERMINÉE
    // ============================================
    
    console.log('✓ Section Partenaires initialisée avec succès');
    console.log('💡 Astuce: Appuyez sur "M" pour basculer entre grille et marquee');
    console.log('💡 Astuce: Ctrl+Shift+D pour le mode debug');
});

// ============================================
// FONCTIONS UTILITAIRES
// ============================================

/**
 * Ajouter un nouveau partenaire dynamiquement
 * @param {string} name - Nom du partenaire
 * @param {string} logoUrl - URL du logo
 * @param {boolean} isPremium - Badge premium ou non
 */
function addPartner(name, logoUrl, isPremium = false) {
    const grid = document.querySelector('.partners-grid');
    if (!grid) return;
    
    const partnerItem = document.createElement('div');
    partnerItem.className = 'partner-item';
    partnerItem.innerHTML = `
        <img src="${logoUrl}" alt="${name}" class="partner-logo">
        ${isPremium ? '<span class="partner-badge">Premium</span>' : ''}
    `;
    
    grid.appendChild(partnerItem);
    console.log(`✓ Partenaire ajouté: ${name}`);
}

/**
 * Retirer un partenaire par son nom
 * @param {string} name - Nom du partenaire à retirer
 */
function removePartner(name) {
    const items = document.querySelectorAll('.partner-item');
    items.forEach(item => {
        const img = item.querySelector('.partner-logo');
        if (img && img.alt === name) {
            item.remove();
            console.log(`✓ Partenaire retiré: ${name}`);
        }
    });
}

// Exporter les fonctions pour utilisation externe
window.PartnersModule = {
    addPartner,
    removePartner
};

// Animation au scroll avec Intersection Observer
        document.addEventListener('DOMContentLoaded', function() {
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -100px 0px'
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);

            const cards = document.querySelectorAll('.service-card');
            cards.forEach((card, index) => {
                card.style.animationDelay = `${index * 0.1}s`;
                observer.observe(card);
            });

            // Effet de parallaxe léger sur les icônes
            cards.forEach(card => {
                card.addEventListener('mousemove', (e) => {
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    
                    const percentX = (x - centerX) / centerX;
                    const percentY = (y - centerY) / centerY;
                    
                    const icon = card.querySelector('.service-icon');
                    icon.style.transform = `scale(1.1) rotate(5deg) translate(${percentX * 10}px, ${percentY * 10}px)`;
                });

                card.addEventListener('mouseleave', () => {
                    const icon = card.querySelector('.service-icon');
                    icon.style.transform = 'scale(1.1) rotate(5deg)';
                });
            });

            console.log('✓ Section Services avec Font Awesome initialisée');
        });
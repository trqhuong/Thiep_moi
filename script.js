/* ==========================================================
   GRADUATION INVITATION - INTERACTIVE SCRIPT
   Features: 3D Envelope opening, Music play, Countdown,
             Canvas Particle system (Gold sparkles & Caps),
             Intersection Observer for Scroll Animations.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const preloader = document.getElementById('preloader');
    const envelopeWrapper = document.querySelector('.envelope-wrapper');
    const waxSealBtn = document.getElementById('wax-seal-btn');
    const envelopeScreen = document.getElementById('envelope-screen');
    const invitationScreen = document.getElementById('invitation-screen');
    
    const bgMusic = document.getElementById('bg-music');
    const musicBtn = document.getElementById('music-btn');
    const musicText = musicBtn.querySelector('.music-text');
    
    const shareBtn = document.getElementById('share-btn');
    const toast = document.getElementById('toast');

    // ==========================================
    // 1. PRELOADER DISMISS
    // ==========================================
    window.addEventListener('load', () => {
        setTimeout(() => {
            preloader.classList.add('fade-out');
        }, 1000); // Elegant 1-second delay
    });

    // Fallback if load event takes too long
    setTimeout(() => {
        if (!preloader.classList.contains('fade-out')) {
            preloader.classList.add('fade-out');
        }
    }, 3000);

    // ==========================================
    // 2. ENVELOPE OPENING & MUSIC START
    // ==========================================
    let envelopeOpened = false;

    waxSealBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Avoid triggering double click
        openEnvelope();
    });

    envelopeWrapper.addEventListener('click', () => {
        if (!envelopeOpened) {
            openEnvelope();
        }
    });

    function openEnvelope() {
        envelopeOpened = true;
        envelopeWrapper.classList.add('opened');

        // Play music (Browser allows audio play after user interactions)
        playMusic();

        // Step 1: Wait for envelope letter slide out transition
        setTimeout(() => {
            envelopeScreen.classList.add('zoom-away');
        }, 1200);

        // Step 2: Show the main invitation card
        setTimeout(() => {
            envelopeScreen.classList.add('hidden');
            invitationScreen.classList.remove('hidden');
            
            // Force reflow
            void invitationScreen.offsetWidth;
            
            invitationScreen.classList.add('active');
            
            // Init scroll observer once invitation screen is active
            initScrollAnimations();
        }, 2000);
    }

    // ==========================================
    // 3. BACKGROUND MUSIC CONTROLLER
    // ==========================================
    let isPlaying = false;

    function playMusic() {
        bgMusic.play().then(() => {
            isPlaying = true;
            musicBtn.classList.add('playing');
            musicText.textContent = "Music On";
        }).catch((err) => {
            console.log("Audio autoplay failed or was blocked by browser permissions:", err);
        });
    }

    function pauseMusic() {
        bgMusic.pause();
        isPlaying = false;
        musicBtn.classList.remove('playing');
        musicText.textContent = "Music Off";
    }

    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            pauseMusic();
        } else {
            playMusic();
        }
    });

    // ==========================================
    // 4. CEREMONY COUNTDOWN TIMER
    // ==========================================
    // Target date: June 21, 2026 at 08:00 AM (Vietnam Time)
    const targetDate = new Date('2026-06-21T08:00:00+07:00').getTime();

    const daysVal = document.getElementById('cd-days');
    const hoursVal = document.getElementById('cd-hours');
    const minsVal = document.getElementById('cd-mins');
    const secsVal = document.getElementById('cd-secs');

    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate - now;

        if (difference <= 0) {
            daysVal.textContent = "00";
            hoursVal.textContent = "00";
            minsVal.textContent = "00";
            secsVal.textContent = "00";
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        daysVal.textContent = days < 10 ? '0' + days : days;
        hoursVal.textContent = hours < 10 ? '0' + hours : hours;
        minsVal.textContent = minutes < 10 ? '0' + minutes : minutes;
        secsVal.textContent = seconds < 10 ? '0' + seconds : seconds;
    }

    updateCountdown(); // Run immediately
    setInterval(updateCountdown, 1000); // Refresh every second

    // ==========================================
    // 5. HTML5 CANVAS SPARKS & MORTARBOARD PARTICLES
    // ==========================================
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    const maxParticles = 65;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.reset();
            // Stagger start positions across screen heights initially
            this.y = Math.random() * canvas.height;
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = -20;
            this.size = Math.random() * 4 + 1; // Size of particle
            this.speedY = Math.random() * 0.8 + 0.3; // Fall speed
            this.speedX = Math.random() * 0.6 - 0.3; // Drift speed
            this.opacity = Math.random() * 0.5 + 0.3;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = Math.random() * 0.02 - 0.01;
            
            // 85% Sparkles/Dust, 15% graduation caps
            this.type = Math.random() > 0.85 ? 'cap' : 'sparkle';
            
            // Golden Hues
            const goldColors = ['#fcf6ba', '#bf953f', '#b38728', '#fbf5b7', '#d4af37'];
            this.color = goldColors[Math.floor(Math.random() * goldColors.length)];
        }

        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotationSpeed;

            // Reset when falling off screen bottom or side
            if (this.y > canvas.height + 20 || this.x < -20 || this.x > canvas.width + 20) {
                this.reset();
            }
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.globalAlpha = this.opacity;

            if (this.type === 'cap') {
                const capSize = this.size * 2.5 + 4;
                // Draw Cap Top Diamond
                ctx.beginPath();
                ctx.moveTo(0, -capSize / 2);
                ctx.lineTo(capSize, 0);
                ctx.lineTo(0, capSize / 2);
                ctx.lineTo(-capSize, 0);
                ctx.closePath();
                ctx.fillStyle = '#0e1a38'; // Dark Navy Cap
                ctx.fill();
                ctx.lineWidth = 1;
                ctx.strokeStyle = varColor('gold-solid');
                ctx.stroke();

                // Draw Cap bottom/wreath under
                ctx.beginPath();
                ctx.moveTo(-capSize * 0.5, capSize * 0.15);
                ctx.quadraticCurveTo(0, capSize * 0.6, capSize * 0.5, capSize * 0.15);
                ctx.lineTo(capSize * 0.3, capSize * 0.4);
                ctx.quadraticCurveTo(0, capSize * 0.7, -capSize * 0.3, capSize * 0.4);
                ctx.closePath();
                ctx.fillStyle = varColor('gold-solid');
                ctx.fill();

                // Draw Tassel
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(-capSize * 0.8, capSize * 0.5);
                ctx.lineTo(-capSize * 0.9, capSize * 0.9);
                ctx.strokeStyle = '#f3e5ab'; // Tassel champagne
                ctx.lineWidth = 1;
                ctx.stroke();
            } else {
                // Draw elegant glowing sparkle dot
                const radGrd = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size);
                radGrd.addColorStop(0, '#ffffff');
                radGrd.addColorStop(0.3, this.color);
                radGrd.addColorStop(1, 'rgba(10, 17, 40, 0)');
                ctx.fillStyle = radGrd;
                ctx.beginPath();
                ctx.arc(0, 0, this.size * 2.5, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }
    }

    // Helper to fetch colors safely
    function varColor(name) {
        return getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
    }

    // Initialize particles
    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
    }

    // Canvas animation loop
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ==========================================
    // 6. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
    // ==========================================
    function initScrollAnimations() {
        const animElements = document.querySelectorAll('.animate-on-scroll');
        
        const observerOptions = {
            root: null, // Viewport
            threshold: 0.15, // Trigger when 15% is visible
            rootMargin: "0px 0px -50px 0px" // Slightly trigger early
        };

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('appear');
                    // Unobserve after animating in
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        animElements.forEach(el => {
            observer.observe(el);
        });
    }

    // ==========================================
    // 7. SHARE INVITATION LINK
    // ==========================================
    shareBtn.addEventListener('click', () => {
        const inviteUrl = window.location.href;
        
        // Copy to clipboard
        navigator.clipboard.writeText(inviteUrl).then(() => {
            // Show toast message
            toast.classList.add('show');
            
            // Hide toast after 3 seconds
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }).catch(err => {
            console.error('Không thể sao chép liên kết: ', err);
            alert('Không thể tự động sao chép. Bạn có thể tự sao chép liên kết này: ' + inviteUrl);
        });
    });

});

window.addEventListener('DOMContentLoaded', () => {

    // --- 1. STARS BACKGROUND (Unchanged) ---
    const canvas = document.getElementById('star-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;
    let stars = [];

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    class Star {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2;
            this.speedY = Math.random() * 0.3 + 0.1;
            this.opacity = Math.random();
            this.fadeDir = Math.random() > 0.5 ? 0.01 : -0.01;
        }

        update() {
            this.y -= this.speedY;
            if (this.y < 0) this.y = height;

            this.opacity += this.fadeDir;
            if (this.opacity <= 0.1 || this.opacity >= 1) {
                this.fadeDir = -this.fadeDir;
            }
        }

        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initStars() {
        stars = [];
        const starCount = Math.floor((width * height) / 6000);
        for (let i = 0; i < starCount; i++) {
            stars.push(new Star());
        }
    }

    function animateStars() {
        ctx.clearRect(0, 0, width, height);
        stars.forEach(star => {
            star.update();
            star.draw();
        });
        requestAnimationFrame(animateStars);
    }

    window.addEventListener('resize', () => {
        resize();
        initStars();
    });

    resize();
    initStars();
    animateStars();


    // --- 2. CARD 3D EFFECT (Modified) ---

    const card = document.getElementById('card');
    const container = document.body;

    // Check if the device has a mouse (Desktop) vs Touch (Mobile)
    const isDesktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (isDesktop) {
        // --- DESKTOP: Follow Mouse Cursor ---
        container.addEventListener('mousemove', (e) => {
            const xAxis = (window.innerWidth / 2 - e.pageX) / 25;
            const yAxis = (window.innerHeight / 2 - e.pageY) / 25;

            card.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
        });

        // Reset when mouse leaves window
        container.addEventListener('mouseleave', () => {
            card.style.transform = `rotateY(0deg) rotateX(0deg)`;
        });

    } else {
        // --- MOBILE: Follow Gyroscope (Tilt) ---
        // We use 'requestPermission' for iOS 13+ if needed, though standard implementations vary.
        // For this snippet, we assume standard API access or Android behavior.

        if (window.DeviceOrientationEvent) {
            window.addEventListener("deviceorientation", (event) => {
                // Gamma: Left-to-Right tilt (-90 to 90). 
                // No change needed here; holding it straight means gamma is ~0.
                let rotateY = event.gamma / 5;

                // Beta: Front-to-Back tilt (-180 to 180).
                // 0 = Flat on table. 90 = Standing vertical.
                // We want 90 to be our "0" point.
                // So we take (beta - 90).
                let rotateX = (event.beta - 90) / 5;

                // --- LIMITS (Clamping) ---
                // We clamp the values so the card doesn't flip over completely
                const maxRotation = 20;

                if (rotateY > maxRotation) rotateY = maxRotation;
                if (rotateY < -maxRotation) rotateY = -maxRotation;

                if (rotateX > maxRotation) rotateX = maxRotation;
                if (rotateX < -maxRotation) rotateX = -maxRotation;

                // Apply rotation
                // Note: On mobile, positive Beta usually tilts toward user, so we might need to invert logic depending on preference.
                // Standard: rotateX is based on beta.
                card.style.transform = `rotateY(${rotateY}deg) rotateX(${rotateX}deg)`;
            }, true);
        }
    }


    // --- 3. MUSIC PLAYER (Unchanged) ---

    const audio = document.getElementById('bg-music');
    const musicBtn = document.getElementById('music-btn');
    let isPlaying = false;

    musicBtn.classList.add('pulsing');

    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            audio.pause();
            musicBtn.textContent = '🔇';
            musicBtn.classList.add('pulsing');
        } else {
            audio.play().then(() => {
                // Audio started successfully
            }).catch(error => {
                console.log("Audio play failed:", error);
            });
            musicBtn.textContent = '🔊';
            musicBtn.classList.remove('pulsing');
        }
        isPlaying = !isPlaying;
    });

    audio.volume = 0.5;

    // Try Auto-play
    audio.play().then(() => {
        isPlaying = true;
        musicBtn.textContent = '🔊';
        musicBtn.classList.remove('pulsing');
    }).catch(() => {
        console.log("Autoplay blocked. User interaction required.");
    });
});

/* ==========================================================================
   CANVAS PARTICLE ENGINE (CONFETTI, GLOW, FLOATING DECORATIONS)
   ========================================================================== */
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

// Particle arrays
const particles = [];
const confettiParticles = [];

// Mouse positions for glow effect
let mouseX = width / 2;
let mouseY = height / 2;
let targetMouseX = width / 2;
let targetMouseY = height / 2;

// Resize canvas
window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

// Track mouse movement
window.addEventListener('mousemove', (e) => {
    targetMouseX = e.clientX;
    targetMouseY = e.clientY;
});

// Particle Colors (Harmonious with Sapphire / Gold / Teal celebration theme)
const colors = [
    'rgba(212, 175, 55, 0.8)',   // gold
    'rgba(253, 242, 208, 0.8)',  // gold light
    'rgba(46, 196, 182, 0.8)',   // teal
    'rgba(203, 243, 240, 0.8)',  // teal light
    'rgba(0, 187, 249, 0.6)',    // electric blue
];

// Helper to get random number in range
const randomRange = (min, max) => Math.random() * (max - min) + min;

// Click Confetti Class
class ConfettiParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = randomRange(6, 12);
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.speedX = randomRange(-8, 8);
        this.speedY = randomRange(-15, -5);
        this.gravity = 0.35;
        this.wind = randomRange(-0.5, 0.5);
        this.rotation = randomRange(0, Math.PI * 2);
        this.rotationSpeed = randomRange(-0.1, 0.1);
        this.opacity = 1;
        this.shape = Math.random() > 0.5 ? 'circle' : 'square';
    }

    update() {
        this.speedY += this.gravity;
        this.x += this.speedX + this.wind;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;
        this.opacity -= 0.015;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        
        if (this.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        }
        ctx.restore();
    }
}

// Background Floating Particle Class (Sparkles & Stars)
class BackgroundParticle {
    constructor() {
        this.reset();
        this.y = randomRange(0, height); // Random starting Y on initial load
    }

    reset() {
        this.x = randomRange(0, width);
        this.y = height + randomRange(10, 100);
        this.size = randomRange(10, 20);
        this.speedY = randomRange(-1.5, -0.4);
        this.speedX = randomRange(-0.3, 0.3);
        this.opacity = randomRange(0.1, 0.4);
        this.type = Math.random() > 0.5 ? 'sparkle' : 'star';
        this.rotation = randomRange(0, Math.PI * 2);
        this.rotationSpeed = randomRange(-0.01, 0.01);
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.rotation += this.rotationSpeed;
        
        // Wrap around sides
        if (this.x < -20) this.x = width + 20;
        if (this.x > width + 20) this.x = -20;
        
        // Reset if float past top
        if (this.y < -20) {
            this.reset();
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        if (this.type === 'sparkle') {
            // Draw a luxury 4-point sparkle diamond
            ctx.fillStyle = '#cbf3f0';
            ctx.beginPath();
            const r = this.size / 2;
            ctx.moveTo(0, -r);
            ctx.quadraticCurveTo(0, 0, r, 0);
            ctx.quadraticCurveTo(0, 0, 0, r);
            ctx.quadraticCurveTo(0, 0, -r, 0);
            ctx.quadraticCurveTo(0, 0, 0, -r);
            ctx.closePath();
            ctx.fill();
        } else {
            // Draw a 5-point star
            ctx.fillStyle = '#ffd166';
            ctx.beginPath();
            const spikes = 5;
            const outerRadius = this.size / 2;
            const innerRadius = this.size / 4;
            let rot = Math.PI / 2 * 3;
            let cx = 0, cy = 0;
            const step = Math.PI / spikes;

            ctx.moveTo(0, -outerRadius);
            for (let i = 0; i < spikes; i++) {
                cx = Math.cos(rot) * outerRadius;
                cy = Math.sin(rot) * outerRadius;
                ctx.lineTo(cx, cy);
                rot += step;

                cx = Math.cos(rot) * innerRadius;
                cy = Math.sin(rot) * innerRadius;
                ctx.lineTo(cx, cy);
                rot += step;
            }
            ctx.lineTo(0, -outerRadius);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }
}

// Instantiate Background Particles
const initBackgroundParticles = () => {
    const count = Math.min(40, Math.floor(width / 30)); // Scale with screen width
    for (let i = 0; i < count; i++) {
        particles.push(new BackgroundParticle());
    }
};
initBackgroundParticles();

// Spawn click burst confetti
const triggerConfetti = (x, y, count = 35) => {
    for (let i = 0; i < count; i++) {
        confettiParticles.push(new ConfettiParticle(x, y));
    }
};

// Global click handler to generate confetti burst anywhere
document.addEventListener('click', (e) => {
    // Ignore clicks on buttons/interactive elements to avoid double explosions or UX issues
    if (e.target.tagName !== 'BUTTON' && !e.target.closest('.gallery-item') && !e.target.closest('#giftBox')) {
        triggerConfetti(e.clientX, e.clientY, 15);
    }
});

// Render Loop
const animate = () => {
    ctx.clearRect(0, 0, width, height);
    
    // 1. Draw Mouse Glow Effect (Premium Spotlight in gold/teal)
    // Lerp mouse coordinates for smooth lag-free movement
    mouseX += (targetMouseX - mouseX) * 0.08;
    mouseY += (targetMouseY - mouseY) * 0.08;
    
    const glowGradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 350);
    glowGradient.addColorStop(0, 'rgba(212, 175, 55, 0.06)');
    glowGradient.addColorStop(0.5, 'rgba(46, 196, 182, 0.03)');
    glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glowGradient;
    ctx.fillRect(0, 0, width, height);
    
    // 2. Draw Floating Background Elements
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    
    // 3. Draw Confetti Particles
    for (let i = confettiParticles.length - 1; i >= 0; i--) {
        const cp = confettiParticles[i];
        cp.update();
        cp.draw();
        
        if (cp.opacity <= 0) {
            confettiParticles.splice(i, 1);
        }
    }
    
    requestAnimationFrame(animate);
};
animate();


/* ==========================================================================
   DYNAMIC PREMIUM DYNAMIC BALLOON SPARKER (HTML/CSS Based)
   ========================================================================== */
const spawnBalloons = (count = 15) => {
    const balloonColors = [
        '#d4af37', // gold
        '#ffd166', // warm yellow
        '#2ec4b6', // teal
        '#00bbf9', // blue
        '#00f5d4', // neon teal
        '#cbf3f0'  // soft light teal
    ];
    
    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            const balloon = document.createElement('div');
            balloon.style.color = 'inherit'; // Safeguard reset
            balloon.className = 'balloon-element';
            
            // Random properties
            const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
            const sizeWidth = randomRange(45, 75);
            const sizeHeight = sizeWidth * 1.25;
            const leftPos = randomRange(5, 95);
            const duration = randomRange(6, 11);
            const swayDelay = randomRange(0, 2);
            
            balloon.style.backgroundColor = color;
            balloon.style.color = color; // Used for border color in knot pseudo-element
            balloon.style.width = `${sizeWidth}px`;
            balloon.style.height = `${sizeHeight}px`;
            balloon.style.left = `${leftPos}vw`;
            
            // Stagger anim variables
            balloon.style.animationName = 'floatUpwardElement, swayElement';
            balloon.style.animationDuration = `${duration}s, 3s`;
            balloon.style.animationTimingFunction = 'linear, ease-in-out';
            balloon.style.animationIterationCount = '1, infinite';
            balloon.style.animationDirection = 'normal, alternate';
            balloon.style.animationDelay = `0s, ${swayDelay}s`;
            
            // Create balloon string
            const stringElement = document.createElement('div');
            stringElement.className = 'balloon-string';
            balloon.appendChild(stringElement);
            
            document.body.appendChild(balloon);
            
            // Remove balloon from DOM once it reaches the top
            setTimeout(() => {
                balloon.remove();
            }, duration * 1000);
            
        }, i * 150); // Stagger creation slightly
    }
};


/* ==========================================================================
   CURTAIN SEQUENCE & SURPRISE DISCLOSURE
   ========================================================================== */
const curtainOverlay = document.getElementById('curtainOverlay');
const openSurpriseBtn = document.getElementById('openSurpriseBtn');
const giftBox = document.getElementById('giftBox');
const mainContent = document.getElementById('mainContent');
const birthdayMusic = document.getElementById('birthdayMusic');
const musicToggle = document.getElementById('musicToggle');
const birthdayPasswordInput = document.getElementById('birthdayPassword');
const unlockBtn = document.getElementById('unlockBtn');
const resetLockBtn = document.getElementById('resetLockBtn');
const lockMessage = document.getElementById('lockMessage');
const lockCard = document.querySelector('.lock-card');
const unlockFeedback = document.getElementById('unlockFeedback');
let passwordUnlocked = false;
const correctPassword = '100706';

let typingStarted = false;

const resetLockInput = () => {
    birthdayPasswordInput.value = '';
    lockMessage.textContent = 'Hint: the password is her birthday';
    lockMessage.classList.remove('error', 'success');
    lockCard.classList.remove('unlock-success');
    unlockFeedback.classList.remove('visible');
    giftBox.classList.remove('gift-unlocked');
    passwordUnlocked = false;
    openSurpriseBtn.classList.add('hidden');
};

const handleWrongPassword = () => {
    lockCard.classList.remove('unlock-success');
    lockCard.classList.add('shake');
    lockMessage.textContent = 'Oops! That password did not match.';
    lockMessage.classList.add('error');
    setTimeout(() => lockCard.classList.remove('shake'), 420);
};

const unlockWithPassword = () => {
    const enteredValue = birthdayPasswordInput.value.trim();

    if (enteredValue === correctPassword) {
        passwordUnlocked = true;
        lockCard.classList.add('unlock-success');
        lockMessage.textContent = 'Password granted! Click the gift to open your surprise.';
        lockMessage.classList.remove('error');
        lockMessage.classList.add('success');
        unlockFeedback.classList.add('visible');
        giftBox.classList.add('gift-unlocked');
        setTimeout(() => {
            openSurpriseBtn.classList.remove('hidden');
        }, 100);
    } else {
        handleWrongPassword();
    }
};

const addDigitToPassword = (digit) => {
    if (birthdayPasswordInput.value.length < 6) {
        birthdayPasswordInput.value += digit;
    }
};

document.querySelectorAll('.lock-key').forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action;
        if (action === 'clear') {
            birthdayPasswordInput.value = birthdayPasswordInput.value.slice(0, -1);
        } else if (action === 'enter') {
            unlockWithPassword();
        } else {
            addDigitToPassword(button.dataset.value);
        }
    });
});

unlockBtn.addEventListener('click', unlockWithPassword);
resetLockBtn.addEventListener('click', resetLockInput);

birthdayPasswordInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        unlockWithPassword();
    }
});

const executeSurpriseOpening = () => {
    // Confetti from central box
    const boxRect = giftBox.getBoundingClientRect();
    triggerConfetti(boxRect.left + boxRect.width / 2, boxRect.top + boxRect.height / 2, 80);
    
    // Launch a flurry of beautiful glossy balloons!
    spawnBalloons(20);
    
    // Add open class to curtain halves
    curtainOverlay.classList.add('open');
    
    // Reveal content structure
    mainContent.classList.remove('hidden');
    
    // Play Background Song if loaded (respecting user options)
    birthdayMusic.play().then(() => {
        musicToggle.classList.add('playing');
    }).catch(err => {
        console.log("Autoplay blocked or music file not present: ", err);
    });

    // Make floating music widget visible
    musicToggle.classList.add('visible');

    // Remove curtain element entirely after animations complete
    setTimeout(() => {
        curtainOverlay.classList.add('hidden-overlay');
        // Trigger subtitle typing once
        if (!typingStarted) {
            startSubtitleTyping();
            typingStarted = true;
        }
    }, 1500);
};

// Attach opening flow
// The website should only become visible after the correct password is entered
openSurpriseBtn.addEventListener('click', () => {
    if (passwordUnlocked) {
        executeSurpriseOpening();
    } else {
        unlockWithPassword();
    }
});

giftBox.addEventListener('click', () => {
    if (passwordUnlocked) {
        executeSurpriseOpening();
    } else {
        birthdayPasswordInput.focus();
        lockMessage.textContent = 'Enter the password to reveal the surprise.';
        lockMessage.classList.remove('error', 'success');
    }
});


/* ==========================================================================
   MUSIC MUSIC TOGGLE CONTROLLER
   ========================================================================== */
musicToggle.addEventListener('click', () => {
    if (birthdayMusic.paused) {
        birthdayMusic.play().then(() => {
            musicToggle.classList.add('playing');
        }).catch(err => console.log("Music play error: ", err));
    } else {
        birthdayMusic.pause();
        musicToggle.classList.remove('playing');
    }
});


/* ==========================================================================
   TYPEWRITER SUBTITLE LOGIC
   ========================================================================== */
const typedSubtitle = document.getElementById('typedSubtitle');
const subtitlesList = [
    "Today is all about celebrating you. ✨",
    "Thank you for being my constant anchor. ⚓",
    "Let's look back at our wonderful moments... 👇"
];

let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;

const startSubtitleTyping = () => {
    const currentText = subtitlesList[wordIndex];
    
    if (isDeleting) {
        typedSubtitle.textContent = currentText.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typedSubtitle.textContent = currentText.substring(0, charIndex + 1);
        charIndex++;
    }
    
    let typingSpeed = isDeleting ? 30 : 60;
    
    // Finished typing full word
    if (!isDeleting && charIndex === currentText.length) {
        typingSpeed = 2000; // Pause at end of word
        isDeleting = true;
    } 
    // Finished deleting
    else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % subtitlesList.length;
        typingSpeed = 500; // Pause before next sentence
    }
    
    setTimeout(startSubtitleTyping, typingSpeed);
};


/* ==========================================================================
   INTERACTIVE BIRTHDAY CAKE & FLAMES
   ========================================================================== */
const blowCandleBtn = document.getElementById('blowCandleBtn');
const flames = document.querySelectorAll('.flame');
const wishText = document.getElementById('wishText');

if (blowCandleBtn) {
    blowCandleBtn.addEventListener('click', () => {
        // 1. Extinguish flames
        flames.forEach(flame => {
            flame.classList.add('blown');
        });
        
        // 2. Explode confetti from cake button
        const btnRect = blowCandleBtn.getBoundingClientRect();
        triggerConfetti(btnRect.left + btnRect.width / 2, btnRect.top, 60);
        
        // 3. Spawn a celebratory flurry of balloons
        spawnBalloons(15);
        
        // 4. Show Birthday Wish
        if (wishText) {
            wishText.classList.remove('hidden-wish');
            wishText.classList.add('visible-wish');
        }
        
        // 5. Update Button Action
        blowCandleBtn.disabled = true;
        blowCandleBtn.textContent = "Candles Blown! 🎂";
        blowCandleBtn.style.background = 'linear-gradient(135deg, var(--teal-glow) 0%, var(--bg-card) 100%)';
        blowCandleBtn.style.color = 'var(--text-muted)';
        
        // Play/Resume Music on blowing candles (in case it wasn't running)
        if (birthdayMusic.paused) {
            birthdayMusic.play().then(() => {
                musicToggle.classList.add('playing');
            }).catch(err => console.log("Failed music play on blow: ", err));
        }
    });
}

/* ==========================================================================
   PHOTO GRID IMAGE ERROR PLACEHOLDERS
   ========================================================================== */
/**
 * Renders glassmorphic placeholders when image files aren't physically present.
 * This guarantees the website looks beautiful right away before user drops pictures in.
 */
window.handleImageError = (imgElement, index) => {
    const parentItem = imgElement.parentElement;
    
    // Create placeholder element
    const placeholderHTML = `
        <div class="placeholder-gallery-card">
            <span class="placeholder-icon">📸</span>
            <h4 class="placeholder-title">Photo ${index}</h4>
            <p class="placeholder-instruction">Place <code>photo${index}.jpg</code> in <code>assets/images/</code> to show your image here.</p>
        </div>
    `;
    
    // Clear parent contents and append placeholder card
    parentItem.innerHTML = placeholderHTML;
    
    // Store metadata index for lightbox lookup using placeholder contents
    parentItem.setAttribute('data-is-placeholder', 'true');
};


/* ==========================================================================
   GALLERY LIGHTBOX VIEWPORT LOGIC
   ========================================================================== */
const galleryGrid = document.getElementById('galleryGrid');
const lightboxModal = document.getElementById('lightboxModal');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const closeLightbox = document.getElementById('closeLightbox');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

let currentActiveIndex = 0;
const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

// Open Lightbox
const openLightboxAt = (index) => {
    currentActiveIndex = index;
    const item = galleryItems[index];
    const isPlaceholder = item.getAttribute('data-is-placeholder') === 'true';
    
    if (isPlaceholder) {
        // Build customized canvas-based mockup in modal if there's no photo
        lightboxImg.style.display = 'none';
        lightboxCaption.innerHTML = `
            <div class="placeholder-gallery-card" style="border:none; background:transparent;">
                <span class="placeholder-icon" style="font-size: 5rem;">📸</span>
                <h3 class="placeholder-title" style="font-size:1.8rem; margin-top:1rem;">Photo ${index + 1} Placeholder</h3>
                <p class="placeholder-instruction" style="font-size:1rem; max-width:400px; margin: 1rem auto 0 auto;">
                    Drop your own beautiful photo named <code>photo${index + 1}.jpg</code> in the <code>assets/images/</code> folder to personalize this spot!
                </p>
            </div>
        `;
    } else {
        // Load actual image
        const img = item.querySelector('img');
        lightboxImg.src = img.src;
        lightboxImg.style.display = 'block';
        
        const overlayDesc = item.querySelector('.overlay-desc');
        lightboxCaption.textContent = overlayDesc ? overlayDesc.textContent : `Memory #${index + 1}`;
    }
    
    lightboxModal.style.display = 'flex';
};

// Add click listeners to items
galleryGrid.addEventListener('click', (e) => {
    const clickedItem = e.target.closest('.gallery-item');
    if (clickedItem) {
        // Highlight selected thumbnail until another one is chosen
        galleryItems.forEach(it => it.classList.remove('active'));
        clickedItem.classList.add('active');

        const index = galleryItems.indexOf(clickedItem);
        if (index > -1) {
            openLightboxAt(index);
        }
    }
});

// Close Lightbox
const hideLightbox = () => {
    lightboxModal.style.display = 'none';
    lightboxImg.src = '';
};

closeLightbox.addEventListener('click', hideLightbox);

// Close on background click
lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) {
        hideLightbox();
    }
});

// Next/Prev functions
const showNextImage = () => {
    let nextIndex = (currentActiveIndex + 1) % galleryItems.length;
    openLightboxAt(nextIndex);
};

const showPrevImage = () => {
    let prevIndex = (currentActiveIndex - 1 + galleryItems.length) % galleryItems.length;
    openLightboxAt(prevIndex);
};

nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showNextImage();
});

prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showPrevImage();
});

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (lightboxModal.style.display === 'flex') {
        if (e.key === 'Escape') hideLightbox();
        if (e.key === 'ArrowRight') showNextImage();
        if (e.key === 'ArrowLeft') showPrevImage();
    }
});


/* ==========================================================================
   SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================================================== */
const revealElements = document.querySelectorAll('.scroll-reveal');

const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            
            // If it's a card/timeline node, trigger a tiny celebratory confetti burst on reveal!
            if (entry.target.classList.contains('timeline-card') || entry.target.classList.contains('message-card')) {
                const rect = entry.target.getBoundingClientRect();
                triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
            }
            
            observer.unobserve(entry.target);
        }
    });
};

const observer = new IntersectionObserver(revealCallback, observerOptions);

revealElements.forEach(element => {
    observer.observe(element);
});

/**
 * ECHOES OF PEACE - Main JavaScript
 * Advanced animations, smooth scrolling, and interactive features
 */

// ================================
// LENIS SMOOTH SCROLLING
// ================================
let lenis;

function initLenis() {
    lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Connect Lenis to GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
}

// ================================
// LOADER
// ================================
function hideLoader() {
    const loader = document.querySelector('.loader');
    
    setTimeout(() => {
        loader.classList.add('hidden');
        initAnimations();
    }, 2000);
}

// ================================
// GSAP ANIMATIONS
// ================================
function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero animations
    const heroLines = document.querySelectorAll('.hero-title .line');
    heroLines.forEach((line, index) => {
        gsap.to(line, {
            opacity: 1,
            y: 0,
            duration: 1,
            delay: 0.2 + (index * 0.15),
            ease: 'power3.out'
        });
    });

    gsap.to('.hero-subtitle', {
        opacity: 1,
        filter: 'blur(0px)',
        duration: 1,
        delay: 0.8,
        ease: 'power3.out'
    });

    // Navigation progress
    ScrollTrigger.create({
        trigger: '.smooth-wrapper',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
            const progress = self.progress * 100;
            document.querySelector('.nav-progress-bar').style.width = progress + '%';
            
            const currentPage = Math.floor(self.progress * 16) + 1;
            document.querySelector('.nav-section').textContent =
                String(currentPage).padStart(2, '0') + ' / 16';
        }
    });

    // Variable font weight on scroll
    initVariableFonts();

    // Page-specific animations
    initHeroAnimations();
    initDestructionAnimations();
    initDiaryAnimations();
    initBridgeAnimations();
    initClosingAnimations();
}

// ================================
// VARIABLE FONTS - Scroll Weight
// ================================
function initVariableFonts() {
    const variableTexts = document.querySelectorAll('.hero-title .line, .section-title .line');
    
    variableTexts.forEach(text => {
        ScrollTrigger.create({
            trigger: text,
            start: 'top 80%',
            end: 'bottom 20%',
            onUpdate: (self) => {
                const weight = Math.floor(200 + (self.progress * 600));
                text.style.fontVariationSettings = `'wght' ${weight}`;
            }
        });
    });
}

// ================================
// HERO ANIMATIONS
// ================================
function initHeroAnimations() {
    // Parallax effect on scroll
    gsap.to('.hero-title', {
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        },
        y: 200,
        opacity: 0
    });

    gsap.to('.hero-canvas', {
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        },
        y: 100
    });

    // Subtitle character animation
    const subtitle = document.querySelector('.hero-subtitle');
    if (subtitle) {
        const text = subtitle.innerHTML;
        const lines = text.split('<br>');
        
        subtitle.innerHTML = lines.map(line => 
            `<span class="char-line">${line}</span>`
        ).join('<br>');
        
        gsap.from('.char-line', {
            scrollTrigger: {
                trigger: '.hero-subtitle',
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            },
            opacity: 0,
            y: 30,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out'
        });
    }
}

// ================================
// DESTRUCTION PAGE ANIMATIONS
// ================================
function initDestructionAnimations() {
    // Section title mask reveal
    const destructionTitle = document.querySelector('.destruction .section-title');
    if (destructionTitle) {
        ScrollTrigger.create({
            trigger: destructionTitle,
            start: 'top 80%',
            onEnter: () => {
                destructionTitle.classList.add('revealed');
                destructionTitle.querySelectorAll('.line').forEach((line, i) => {
                    setTimeout(() => line.classList.add('revealed'), i * 150);
                });
            }
        });
    }

    // Data cards counter animation
    const dataCards = document.querySelectorAll('.data-card');
    
    dataCards.forEach((card, index) => {
        const value = parseInt(card.dataset.value);
        const counter = card.querySelector('.counter');
        const suffix = card.querySelector('.suffix').textContent;
        
        ScrollTrigger.create({
            trigger: card,
            start: 'top 80%',
            onEnter: () => {
                card.classList.add('revealed');
                
                // Animate counter
                let displayValue = 0;
                const duration = 2000;
                const startTime = performance.now();
                
                function updateCounter(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    
                    // Easing function
                    const easeProgress = 1 - Math.pow(1 - progress, 3);
                    
                    if (suffix === 'M') {
                        // Display in millions (e.g., 123.2M for 123200000)
                        displayValue = easeProgress * (value / 1000000);
                        counter.textContent = displayValue.toFixed(1);
                    } else if (suffix === 'K') {
                        // Display in thousands (e.g., 239K for 239000)
                        displayValue = easeProgress * (value / 1000);
                        counter.textContent = Math.floor(displayValue).toLocaleString();
                    } else if (suffix === '%') {
                        displayValue = Math.floor(easeProgress * value);
                        counter.textContent = displayValue;
                    } else {
                        // Plain number
                        displayValue = Math.floor(easeProgress * value);
                        if (displayValue >= 1000000) {
                            counter.textContent = (displayValue / 1000000).toFixed(1) + 'M';
                        } else if (displayValue >= 1000) {
                            counter.textContent = (displayValue / 1000).toFixed(0) + 'K';
                        } else {
                            counter.textContent = displayValue.toLocaleString();
                        }
                    }
                    
                    if (progress < 1) {
                        requestAnimationFrame(updateCounter);
                    }
                }
                
                setTimeout(() => {
                    requestAnimationFrame(updateCounter);
                }, index * 100);
            }
        });
    });

    // Quote animation
    const quote = document.querySelector('.destruction-quote');
    if (quote) {
        ScrollTrigger.create({
            trigger: quote,
            start: 'top 80%',
            onEnter: () => {
                quote.style.animation = 'maskGrow 1.5s ease forwards';
            }
        });
    }
}

// ================================
// DIARY PAGE ANIMATIONS
// ================================
function initDiaryAnimations() {
    const diaryTrack = document.querySelector('.diary-track');
    const progressBar = document.querySelector('.diary-progress-bar');
    
    if (diaryTrack) {
        // Horizontal scroll implementation
        let isDown = false;
        let startX;
        let scrollLeft;
        
        diaryTrack.addEventListener('mousedown', (e) => {
            isDown = true;
            diaryTrack.style.cursor = 'grabbing';
            startX = e.pageX - diaryTrack.offsetLeft;
            scrollLeft = diaryTrack.scrollLeft;
        });
        
        diaryTrack.addEventListener('mouseleave', () => {
            isDown = false;
            diaryTrack.style.cursor = 'grab';
        });
        
        diaryTrack.addEventListener('mouseup', () => {
            isDown = false;
            diaryTrack.style.cursor = 'grab';
        });
        
        diaryTrack.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - diaryTrack.offsetLeft;
            const walk = (x - startX) * 2;
            diaryTrack.scrollLeft = scrollLeft - walk;
            updateDiaryProgress();
        });

        // Touch support
        diaryTrack.addEventListener('touchstart', (e) => {
            startX = e.touches[0].pageX - diaryTrack.offsetLeft;
            scrollLeft = diaryTrack.scrollLeft;
        }, { passive: true });
        
        diaryTrack.addEventListener('touchmove', (e) => {
            const x = e.touches[0].pageX - diaryTrack.offsetLeft;
            const walk = (x - startX) * 2;
            diaryTrack.scrollLeft = scrollLeft - walk;
            updateDiaryProgress();
        }, { passive: true });

        // Wheel horizontal scroll
        diaryTrack.addEventListener('wheel', (e) => {
            e.preventDefault();
            diaryTrack.scrollLeft += e.deltaY;
            updateDiaryProgress();
        }, { passive: false });

        function updateDiaryProgress() {
            const maxScroll = diaryTrack.scrollWidth - diaryTrack.clientWidth;
            const progress = (diaryTrack.scrollLeft / maxScroll) * 100;
            progressBar.style.width = progress + '%';
        }

        // Diary entries animation
        const entries = document.querySelectorAll('.diary-entry');
        entries.forEach((entry, index) => {
            gsap.from(entry, {
                scrollTrigger: {
                    trigger: '.diary',
                    start: 'top 60%',
                },
                opacity: 0,
                x: 50,
                duration: 0.8,
                delay: index * 0.1,
                ease: 'power3.out'
            });
        });
    }

    // Diary title animation
    const diaryTitle = document.querySelector('.diary .section-title');
    if (diaryTitle) {
        ScrollTrigger.create({
            trigger: diaryTitle,
            start: 'top 80%',
            onEnter: () => {
                diaryTitle.querySelectorAll('.line').forEach((line, i) => {
                    setTimeout(() => line.classList.add('revealed'), i * 150);
                });
            }
        });
    }
}

// ================================
// BRIDGE PAGE ANIMATIONS
// ================================
function initBridgeAnimations() {
    const bridgeTexts = document.querySelectorAll('.bridge-text');
    
    bridgeTexts.forEach((text, index) => {
        gsap.from(text, {
            scrollTrigger: {
                trigger: text,
                start: 'top 80%',
                end: 'top 30%',
                toggleActions: 'play none none reverse'
            },
            opacity: 0,
            y: 40,
            duration: 1,
            ease: 'power3.out',
            onComplete: () => text.classList.add('revealed')
        });
    });

    // Bridge title
    const bridgeTitle = document.querySelector('.bridge .section-title');
    if (bridgeTitle) {
        ScrollTrigger.create({
            trigger: bridgeTitle,
            start: 'top 80%',
            onEnter: () => {
                bridgeTitle.querySelectorAll('.line').forEach((line, i) => {
                    setTimeout(() => line.classList.add('revealed'), i * 150);
                });
            }
        });
    }

    // Floating particles effect
    initBridgeParticles();
}

function initBridgeParticles() {
    const container = document.getElementById('bridge-particles');
    if (!container) return;

    const particleCount = 30;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'bridge-particle';
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 3 + 1}px;
            height: ${Math.random() * 3 + 1}px;
            background: rgba(196, 167, 125, ${Math.random() * 0.3 + 0.1});
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            pointer-events: none;
        `;
        container.appendChild(particle);

        // Animate each particle
        gsap.to(particle, {
            y: `random(-100, 100)`,
            x: `random(-50, 50)`,
            opacity: `random(0.1, 0.4)`,
            duration: `random(10, 20)`,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
        });
    }
}

// ================================
// ACTION CENTER - Tab Functionality
// ================================
function initActionCenter() {
    const tabs = document.querySelectorAll('.action-tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and contents
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab
            tab.classList.add('active');
            
            // Show corresponding content
            const targetId = tab.dataset.tab;
            const targetContent = document.getElementById(targetId);
            if (targetContent) {
                targetContent.classList.add('active');
                
                // Animate items within the new tab
                animateTabContent(targetContent);
            }
        });
    });
}

function animateTabContent(container) {
    const items = container.querySelectorAll('.org-card, .edu-card, .method-item, .timeline-item');
    
    gsap.fromTo(items, 
        { opacity: 0, y: 20 },
        { 
            opacity: 1, 
            y: 0, 
            duration: 0.5, 
            stagger: 0.1,
            ease: 'power2.out'
        }
    );
}

// ================================
// 3D HERO CANVAS
// ================================
function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || !window.THREE) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create floating particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 800;
    const posArray = new Float32Array(particlesCount * 3);
    const scaleArray = new Float32Array(particlesCount);

    for (let i = 0; i < particlesCount; i++) {
        posArray[i * 3] = (Math.random() - 0.5) * 15;
        posArray[i * 3 + 1] = (Math.random() - 0.5) * 15;
        posArray[i * 3 + 2] = (Math.random() - 0.5) * 10;
        scaleArray[i] = Math.random();
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('aScale', new THREE.BufferAttribute(scaleArray, 1));

    // Shader material for particles
    const particlesMaterial = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uColor: { value: new THREE.Color(0xc4a77d) }
        },
        vertexShader: `
            uniform float uTime;
            attribute float aScale;
            varying float vAlpha;
            
            void main() {
                vec3 pos = position;
                pos.y += sin(uTime * 0.5 + position.x) * 0.2;
                pos.x += cos(uTime * 0.3 + position.y) * 0.1;
                
                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                gl_Position = projectionMatrix * mvPosition;
                gl_PointSize = (4.0 * aScale) * (10.0 / -mvPosition.z);
                
                vAlpha = 0.5 + 0.5 * sin(uTime + aScale * 10.0);
            }
        `,
        fragmentShader: `
            uniform vec3 uColor;
            varying float vAlpha;
            
            void main() {
                float dist = distance(gl_PointCoord, vec2(0.5));
                if (dist > 0.5) discard;
                
                float alpha = (1.0 - dist * 2.0) * vAlpha * 0.6;
                gl_FragColor = vec4(uColor, alpha);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    camera.position.z = 5;

    // Animation
    let animationId;
    let isVisible = true;

    function animate() {
        if (!isVisible) return;
        
        animationId = requestAnimationFrame(animate);
        particlesMaterial.uniforms.uTime.value += 0.01;
        
        // Gentle rotation
        particlesMesh.rotation.y += 0.0005;
        particlesMesh.rotation.x += 0.0002;
        
        renderer.render(scene, camera);
    }

    // Visibility check
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            isVisible = entry.isIntersecting;
            if (isVisible && !animationId) {
                animate();
            }
        });
    }, { threshold: 0 });

    observer.observe(canvas);

    animate();

    // Resize handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// ================================
// CLOSING CANVAS
// ================================
function initClosingCanvas() {
    const canvas = document.getElementById('closing-canvas');
    if (!canvas || !window.THREE) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create wave-like geometry
    const geometry = new THREE.PlaneGeometry(20, 20, 100, 100);
    
    const material = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uColor1: { value: new THREE.Color(0xc4a77d) },
            uColor2: { value: new THREE.Color(0x4a7c59) }
        },
        vertexShader: `
            uniform float uTime;
            varying vec2 vUv;
            varying float vElevation;
            
            void main() {
                vUv = uv;
                vec3 pos = position;
                
                float elevation = sin(pos.x * 2.0 + uTime) * 0.2;
                elevation += sin(pos.y * 1.5 + uTime * 0.8) * 0.15;
                elevation += sin((pos.x + pos.y) * 0.5 + uTime * 0.5) * 0.1;
                
                pos.z += elevation;
                vElevation = elevation;
                
                gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 uColor1;
            uniform vec3 uColor2;
            varying vec2 vUv;
            varying float vElevation;
            
            void main() {
                float mixStrength = (vElevation + 0.5) * 0.5;
                vec3 color = mix(uColor1, uColor2, mixStrength);
                float alpha = 0.15 + vElevation * 0.1;
                gl_FragColor = vec4(color, alpha);
            }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        wireframe: true
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI * 0.4;
    mesh.position.y = -2;
    scene.add(mesh);

    camera.position.z = 8;
    camera.position.y = 2;

    let animationId;
    let isVisible = false;

    function animate() {
        if (!isVisible) return;
        
        animationId = requestAnimationFrame(animate);
        material.uniforms.uTime.value += 0.01;
        renderer.render(scene, camera);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            isVisible = entry.isIntersecting;
            if (isVisible && !animationId) {
                animate();
            }
        });
    }, { threshold: 0 });

    observer.observe(canvas);

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// ================================
// CLOSING ANIMATIONS
// ================================
function initClosingAnimations() {
    const closingTitle = document.querySelector('.closing-title');
    if (closingTitle) {
        ScrollTrigger.create({
            trigger: closingTitle,
            start: 'top 80%',
            onEnter: () => {
                closingTitle.querySelectorAll('.line').forEach((line, i) => {
                    setTimeout(() => {
                        line.style.opacity = '1';
                        line.style.transform = 'translateY(0)';
                    }, i * 200);
                });
            }
        });
    }

    const closingText = document.querySelector('.closing-text');
    if (closingText) {
        gsap.from(closingText, {
            scrollTrigger: {
                trigger: closingText,
                start: 'top 80%'
            },
            opacity: 0,
            y: 30,
            duration: 1,
            delay: 0.5,
            ease: 'power3.out'
        });
    }

    const actionLinks = document.querySelectorAll('.action-link');
    actionLinks.forEach((link, index) => {
        gsap.from(link, {
            scrollTrigger: {
                trigger: link,
                start: 'top 85%'
            },
            opacity: 0,
            x: -30,
            duration: 0.8,
            delay: index * 0.15,
            ease: 'power3.out'
        });
    });

    // Initialize closing canvas
    initClosingCanvas();
}

// ================================
// MASK REVEAL ANIMATION
// ================================
function initMaskReveal() {
    const maskElements = document.querySelectorAll('.mask-reveal');
    
    maskElements.forEach(element => {
        ScrollTrigger.create({
            trigger: element,
            start: 'top 85%',
            onEnter: () => {
                element.style.setProperty('--mask-position', '0%');
                element.classList.add('revealed');
                
                // Animate lines inside
                const lines = element.querySelectorAll('.line');
                lines.forEach((line, index) => {
                    setTimeout(() => {
                        line.style.opacity = '1';
                        line.style.transform = 'translateY(0)';
                    }, index * 100);
                });
            }
        });
    });
}

// ================================
// INITIALIZE
// ================================
document.addEventListener('DOMContentLoaded', () => {
    initLenis();
    hideLoader();
    initHeroCanvas();
    initActionCenter();
    initMaskReveal();
});

// Handle visibility change for performance
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause expensive animations
    } else {
        // Resume animations
    }
});

// ================================
// GALLERY LIGHTBOX
// ================================
const galleryImages = [
    { src: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1200&q=80', caption: 'Children - Our Future' },
    { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80', caption: 'Peaceful Horizons' },
    { src: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&q=80', caption: 'Unity in Diversity' },
    { src: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=1200&q=80', caption: 'Community Strength' },
    { src: 'https://images.unsplash.com/photo-1494783367193-149034c05e8f?w=1200&q=80', caption: 'Freedom & Peace' },
    { src: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f0687?w=1200&q=80', caption: 'Every Life Matters' }
];

let currentImageIndex = 0;

function openLightbox(index) {
    currentImageIndex = index;
    const lightbox = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    const caption = document.getElementById('lightbox-caption');
    
    img.src = galleryImages[index].src;
    caption.textContent = galleryImages[index].caption;
    lightbox.classList.add('active');
    
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

function changeImage(direction) {
    currentImageIndex += direction;
    
    if (currentImageIndex < 0) {
        currentImageIndex = galleryImages.length - 1;
    } else if (currentImageIndex >= galleryImages.length) {
        currentImageIndex = 0;
    }
    
    const img = document.getElementById('lightbox-img');
    const caption = document.getElementById('lightbox-caption');
    
    img.style.opacity = '0';
    setTimeout(() => {
        img.src = galleryImages[currentImageIndex].src;
        caption.textContent = galleryImages[currentImageIndex].caption;
        img.style.opacity = '1';
    }, 200);
}

// Close lightbox on background click
document.addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') {
        closeLightbox();
    }
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    const lightbox = document.getElementById('lightbox');
    if (lightbox && lightbox.classList.contains('active')) {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') changeImage(-1);
        if (e.key === 'ArrowRight') changeImage(1);
    }
});

// ================================
// PLEDGE SYSTEM
// ================================
let pledgeCount = 12847;
const pledgeMessages = [
    { name: 'Anonymous', pledges: ['I will practice empathy'], time: '2 minutes ago' },
    { name: 'Maria from Brazil', pledges: ['I will speak out against injustice'], time: '5 minutes ago' },
    { name: 'Ahmed from Egypt', pledges: ['I will support peaceful conflict resolution'], time: '12 minutes ago' },
    { name: 'Yuki from Japan', pledges: ['I will educate others about peace'], time: '18 minutes ago' }
];

function initPledgeWall() {
    const container = document.getElementById('pledge-messages');
    if (!container) return;
    
    container.innerHTML = '';
    pledgeMessages.forEach(msg => {
        addPledgeToWall(msg, container);
    });
}

function addPledgeToWall(msg, container) {
    const div = document.createElement('div');
    div.className = 'pledge-message';
    div.innerHTML = `
        <div class="name">${msg.name} <span style="color: var(--color-text-muted); font-weight: 400;">• ${msg.time}</span></div>
        <div>${msg.pledges.join(', ')}</div>
    `;
    container.prepend(div);
}

function makePledge() {
    const nameInput = document.getElementById('pledge-name');
    const pledges = [];
    
    for (let i = 1; i <= 4; i++) {
        const checkbox = document.getElementById(`pledge-${i}`);
        if (checkbox && checkbox.checked) {
            pledges.push(checkbox.nextElementSibling.textContent);
        }
    }
    
    if (!nameInput.value.trim()) {
        alert('Please enter your name');
        return;
    }
    
    if (pledges.length === 0) {
        alert('Please select at least one pledge');
        return;
    }
    
    // Update counter
    pledgeCount++;
    const counterEl = document.getElementById('pledge-count');
    if (counterEl) {
        counterEl.textContent = pledgeCount.toLocaleString();
        counterEl.style.transform = 'scale(1.2)';
        setTimeout(() => {
            counterEl.style.transform = 'scale(1)';
        }, 300);
    }
    
    // Add to wall
    const container = document.getElementById('pledge-messages');
    if (container) {
        const newPledge = {
            name: nameInput.value.trim(),
            pledges: pledges.map(p => p.replace('I will ', '')),
            time: 'just now'
        };
        addPledgeToWall(newPledge, container);
    }
    
    // Reset form
    nameInput.value = '';
    for (let i = 1; i <= 4; i++) {
        const checkbox = document.getElementById(`pledge-${i}`);
        if (checkbox) checkbox.checked = false;
    }
    
    // Show success
    const btn = document.querySelector('.pledge-submit');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span>Pledge Made Successfully!</span>';
    btn.style.background = '#4fd1c5';
    
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
    }, 2000);
}

// ================================
// SHARE FUNCTIONALITY
// ================================
function shareMessage() {
    const shareData = {
        title: 'Echoes of Peace',
        text: 'Join me in supporting peace and helping those affected by conflict worldwide.',
        url: window.location.href
    };
    
    if (navigator.share) {
        navigator.share(shareData)
            .then(() => console.log('Shared successfully'))
            .catch((err) => console.log('Share failed:', err));
    } else {
        // Fallback - copy to clipboard
        navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`)
            .then(() => {
                alert('Message copied to clipboard!');
            })
            .catch(() => {
                alert('Share: ' + shareData.text + ' ' + shareData.url);
            });
    }
}

// ================================
// DIARY SCROLL FIX - DRAG TO SCROLL
// ================================
function initDiaryScroll() {
    const wrapper = document.querySelector('.diary-gallery-wrapper');
    const track = document.querySelector('.diary-track');
    
    if (!wrapper || !track) return;
    
    let isDown = false;
    let startX;
    let scrollLeft;
    let velocity = 0;
    let rafId = null;
    
    wrapper.addEventListener('mousedown', (e) => {
        isDown = true;
        track.style.cursor = 'grabbing';
        startX = e.pageX - wrapper.offsetLeft;
        scrollLeft = wrapper.scrollLeft;
        cancelMomentum();
    });
    
    wrapper.addEventListener('mouseleave', () => {
        isDown = false;
        track.style.cursor = 'grab';
    });
    
    wrapper.addEventListener('mouseup', () => {
        isDown = false;
        track.style.cursor = 'grab';
        beginMomentum();
    });
    
    wrapper.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - wrapper.offsetLeft;
        const walk = (x - startX) * 2;
        const prevScrollLeft = wrapper.scrollLeft;
        wrapper.scrollLeft = scrollLeft - walk;
        velocity = wrapper.scrollLeft - prevScrollLeft;
        
        // Update progress bar
        updateDiaryProgress(wrapper);
    });
    
    // Touch support
    wrapper.addEventListener('touchstart', (e) => {
        startX = e.touches[0].pageX - wrapper.offsetLeft;
        scrollLeft = wrapper.scrollLeft;
    }, { passive: true });
    
    wrapper.addEventListener('touchmove', (e) => {
        const x = e.touches[0].pageX - wrapper.offsetLeft;
        const walk = (x - startX) * 2;
        wrapper.scrollLeft = scrollLeft - walk;
        updateDiaryProgress(wrapper);
    }, { passive: true });
    
    // Wheel horizontal scroll
    wrapper.addEventListener('wheel', (e) => {
        e.preventDefault();
        wrapper.scrollLeft += e.deltaY;
        updateDiaryProgress(wrapper);
    }, { passive: false });
    
    function updateDiaryProgress(container) {
        const progressBar = document.querySelector('.diary-progress-bar');
        if (!progressBar) return;
        const maxScroll = container.scrollWidth - container.clientWidth;
        const progress = (container.scrollLeft / maxScroll) * 100;
        progressBar.style.width = Math.max(0, Math.min(100, progress)) + '%';
    }
    
    // Momentum scrolling
    function beginMomentum() {
        cancelMomentum();
        const decay = 0.95;
        
        function step() {
            if (Math.abs(velocity) > 0.5) {
                wrapper.scrollLeft += velocity;
                velocity *= decay;
                updateDiaryProgress(wrapper);
                rafId = requestAnimationFrame(step);
            }
        }
        rafId = requestAnimationFrame(step);
    }
    
    function cancelMomentum() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        velocity = 0;
    }
}

// Initialize pledge wall and diary scroll on load
document.addEventListener('DOMContentLoaded', () => {
    initDiaryScroll();
    initHealingCursor();
    initGlobalPulse();
    initConstellation();
    initZenTimer();
});

// ================================
// HEALING CURSOR - Physics-based Fragment System
// ================================
function initHealingCursor() {
    const canvas = document.getElementById('healing-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Fragment class with spring physics
    class Fragment {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.baseX = x;
            this.baseY = y;
            this.size = Math.random() * 15 + 5;
            this.vx = 0;
            this.vy = 0;
            this.friction = 0.92;
            this.spring = 0.03;
            this.color = Math.random() > 0.5 ? 'rgba(139, 58, 58, 0.6)' : 'rgba(160, 174, 192, 0.4)';
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = (Math.random() - 0.5) * 0.02;
            this.text = Math.random() > 0.7 ? getRandomChaosWord() : '';
        }
        
        update(mouseX, mouseY, isNear) {
            // Spring physics toward base position
            const dx = this.baseX - this.x;
            const dy = this.baseY - this.y;
            
            this.vx += dx * this.spring;
            this.vy += dy * this.spring;
            this.vx *= this.friction;
            this.vy *= this.friction;
            
            this.x += this.vx;
            this.y += this.vy;
            
            // Mouse repulsion with gentle smoothing (lerp)
            if (isNear && mouseX !== null) {
                const dist = Math.hypot(this.x - mouseX, this.y - mouseY);
                const repelRadius = 150;
                
                if (dist < repelRadius) {
                    const angle = Math.atan2(this.y - mouseY, this.x - mouseX);
                    const force = (repelRadius - dist) / repelRadius;
                    this.vx += Math.cos(angle) * force * 2;
                    this.vy += Math.sin(angle) * force * 2;
                }
            }
            
            this.rotation += this.rotationSpeed;
        }
        
        draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            
            if (this.text) {
                ctx.font = `${this.size}px Cinzel, serif`;
                ctx.fillStyle = this.color;
                ctx.fillText(this.text, -this.size/2, this.size/2);
            } else {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                if (Math.random() > 0.5) {
                    ctx.rect(-this.size/2, -this.size/2, this.size, this.size);
                } else {
                    ctx.moveTo(0, -this.size/2);
                    ctx.lineTo(this.size/2, this.size/2);
                    ctx.lineTo(-this.size/2, this.size/2);
                    ctx.closePath();
                }
                ctx.fill();
            }
            
            ctx.restore();
        }
    }
    
    // Create fragments in chaotic arrangement
    const fragments = [];
    const cols = 20;
    const rows = 15;
    const spacingX = canvas.width / cols;
    const spacingY = canvas.height / rows;
    
    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            const offsetX = (Math.random() - 0.5) * spacingX * 0.8;
            const offsetY = (Math.random() - 0.5) * spacingY * 0.8;
            fragments.push(new Fragment(
                i * spacingX + spacingX/2 + offsetX,
                j * spacingY + spacingY/2 + offsetY
            ));
        }
    }
    
    let mouseX = null;
    let mouseY = null;
    let trailPoints = [];
    
    // Custom cursor handling
    const healingSection = document.querySelector('.healing-cursor');
    if (healingSection) {
        healingSection.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
            
            // Add trail point
            trailPoints.push({ x: mouseX, y: mouseY, life: 1 });
            if (trailPoints.length > 30) trailPoints.shift();
        });
        
        healingSection.addEventListener('mouseleave', () => {
            mouseX = null;
            mouseY = null;
        });
    }
    
    // Animation loop
    let isActive = true;
    function animate() {
        if (!isActive) return;
        
        ctx.fillStyle = 'rgba(12, 20, 32, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw and update trail
        if (trailPoints.length > 1) {
            ctx.beginPath();
            ctx.moveTo(trailPoints[0].x, trailPoints[0].y);
            
            for (let i = 1; i < trailPoints.length; i++) {
                const p = trailPoints[i];
                ctx.lineTo(p.x, p.y);
                p.life -= 0.02;
            }
            
            trailPoints = trailPoints.filter(p => p.life > 0);
            
            // Glow effect
            ctx.shadowColor = 'rgba(79, 209, 197, 0.5)';
            ctx.shadowBlur = 20;
            ctx.strokeStyle = `rgba(79, 209, 197, ${trailPoints[0]?.life || 0})`;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.shadowBlur = 0;
        }
        
        // Update and draw fragments
        fragments.forEach(fragment => {
            const distToMouse = mouseX !== null ? 
                Math.hypot(fragment.x - mouseX, fragment.y - mouseY) : Infinity;
            const isNear = distToMouse < 200;
            
            fragment.update(mouseX, mouseY, isNear);
            fragment.draw(ctx);
            
            // Calm effect - reduce rotation speed when mouse is near
            if (isNear) {
                fragment.rotationSpeed *= 0.95;
                if (Math.abs(fragment.rotationSpeed) < 0.001) {
                    fragment.rotationSpeed = 0;
                }
            } else {
                fragment.rotationSpeed += (Math.random() - 0.5) * 0.001;
            }
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    // Cleanup on visibility change
    document.addEventListener('visibilitychange', () => {
        isActive = document.visibilityState === 'visible';
        if (isActive) animate();
    });
    
    // Resize handling
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

function getRandomChaosWord() {
    const words = ['WAR', 'FEAR', 'HATE', 'LOSS', 'PAIN', 'RAGE', 'TEAR'];
    return words[Math.floor(Math.random() * words.length)];
}

// ================================
// GLOBAL PULSE - 200 Cities Simulation
// ================================
const cities200 = [
    { name: 'Tokyo', lat: 35.6762, lon: 139.6503, peace: '平和' },
    { name: 'Delhi', lat: 28.6139, lon: 77.2090, peace: 'शांति' },
    { name: 'Shanghai', lat: 31.2304, lon: 121.4737, peace: '和平' },
    { name: 'São Paulo', lat: -23.5505, lon: -46.6333, peace: 'Paz' },
    { name: 'Mexico City', lat: 19.4326, lon: -99.1332, peace: 'Paz' },
    { name: 'Cairo', lat: 30.0444, lon: 31.2357, peace: 'سلام' },
    { name: 'Mumbai', lat: 19.0760, lon: 72.8777, peace: 'शांति' },
    { name: 'Beijing', lat: 39.9042, lon: 116.4074, peace: '和平' },
    { name: 'Dhaka', lat: 23.8103, lon: 90.4125, peace: 'শান্তি' },
    { name: 'Osaka', lat: 34.6937, lon: 135.5023, peace: '平和' },
    { name: 'New York', lat: 40.7128, lon: -74.0060, peace: 'Peace' },
    { name: 'Karachi', lat: 24.8607, lon: 67.0011, peace: 'امن' },
    { name: 'Buenos Aires', lat: -34.6037, lon: -58.3816, peace: 'Paz' },
    { name: 'Chongqing', lat: 29.5630, lon: 106.5516, peace: '和平' },
    { name: 'Istanbul', lat: 41.0082, lon: 28.9784, peace: 'Barış' },
    { name: 'Kolkata', lat: 22.5726, lon: 88.3639, peace: 'শান্তি' },
    { name: 'Manila', lat: 14.5995, lon: 120.9842, peace: 'Kapayapaan' },
    { name: 'Lagos', lat: 6.5244, lon: 3.3792, peace: 'Alaafia' },
    { name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729, peace: 'Paz' },
    { name: 'Tianjin', lat: 39.1252, lon: 117.1904, peace: '和平' },
    { name: 'Kinshasa', lat: -4.4419, lon: 15.2663, peace: 'Kimia' },
    { name: 'Guangzhou', lat: 23.1291, lon: 113.2644, peace: '和平' },
    { name: 'Los Angeles', lat: 34.0522, lon: -118.2437, peace: 'Peace' },
    { name: 'Moscow', lat: 55.7558, lon: 37.6173, peace: 'Мир' },
    { name: 'Shenzhen', lat: 22.5431, lon: 114.0579, peace: '和平' },
    { name: 'Lahore', lat: 31.5204, lon: 74.3587, peace: 'امن' },
    { name: 'Bangalore', lat: 12.9716, lon: 77.5946, peace: 'ಶಾಂತಿ' },
    { name: 'Paris', lat: 48.8566, lon: 2.3522, peace: 'Paix' },
    { name: 'Bogotá', lat: 4.7110, lon: -74.0721, peace: 'Paz' },
    { name: 'Jakarta', lat: -6.2088, lon: 106.8456, peace: 'Damai' },
    { name: 'Chennai', lat: 13.0827, lon: 80.2707, peace: 'அமைதி' },
    { name: 'Lima', lat: -12.0464, lon: -77.0428, peace: 'Paz' },
    { name: 'Bangkok', lat: 13.7563, lon: 100.5018, peace: 'สันติภาพ' },
    { name: 'Hyderabad', lat: 17.3850, lon: 78.4867, peace: 'శాంతి' },
    { name: 'Seoul', lat: 37.5665, lon: 126.9780, peace: '평화' },
    { name: 'London', lat: 51.5074, lon: -0.1278, peace: 'Peace' },
    { name: 'Tehran', lat: 35.6892, lon: 51.3890, peace: 'صلح' },
    { name: 'Chicago', lat: 41.8781, lon: -87.6298, peace: 'Peace' },
    { name: 'Chengdu', lat: 30.5728, lon: 104.0668, peace: '和平' },
    { name: 'Nanjing', lat: 32.0603, lon: 118.7969, peace: '和平' },
    { name: 'Wuhan', lat: 30.5928, lon: 114.3055, peace: '和平' },
    { name: 'Ho Chi Minh', lat: 10.8231, lon: 106.6297, peace: 'Hòa bình' },
    { name: 'Luanda', lat: -8.8390, lon: 13.2894, peace: 'Paz' },
    { name: 'Kuala Lumpur', lat: 3.1390, lon: 101.6869, peace: 'Keamanan' },
    { name: 'Hong Kong', lat: 22.3193, lon: 114.1694, peace: '和平' },
    { name: 'Hanoi', lat: 21.0278, lon: 105.8342, peace: 'Hòa bình' },
    { name: 'Pune', lat: 18.5204, lon: 73.8567, peace: 'शांति' },
    { name: 'Riyadh', lat: 24.7136, lon: 46.6753, peace: 'سلام' },
    { name: 'Baghdad', lat: 33.3152, lon: 44.3661, peace: 'سلام' },
    { name: 'Singapore', lat: 1.3521, lon: 103.8198, peace: '和平' },
    { name: 'Santiago', lat: -33.4489, lon: -70.6693, peace: 'Paz' },
    { name: 'Madrid', lat: 40.4168, lon: -3.7038, peace: 'Paz' },
    { name: 'Yangon', lat: 16.8661, lon: 96.1951, peace: 'သာယာရေး' },
    { name: 'Dallas', lat: 32.7767, lon: -96.7970, peace: 'Peace' },
    { name: 'Johannesburg', lat: -26.2041, lon: 28.0473, peace: 'Ukuthula' },
    { name: 'Toronto', lat: 43.6532, lon: -79.3832, peace: 'Peace' },
    { name: 'Miami', lat: 25.7617, lon: -80.1918, peace: 'Peace' },
    { name: 'Khartoum', lat: 15.5007, lon: 32.5599, peace: 'سلام' },
    { name: 'Barcelona', lat: 41.3851, lon: 2.1734, peace: 'Pau' },
    { name: 'Sydney', lat: -33.8688, lon: 151.2093, peace: 'Peace' },
    { name: 'Berlin', lat: 52.5200, lon: 13.4050, peace: 'Frieden' },
    { name: 'Rome', lat: 41.9028, lon: 12.4964, peace: 'Pace' },
    { name: 'Dubai', lat: 25.2048, lon: 55.2708, peace: 'سلام' },
    { name: 'San Francisco', lat: 37.7749, lon: -122.4194, peace: 'Peace' },
    { name: 'Montreal', lat: 45.5017, lon: -73.5673, peace: 'Paix' },
    { name: 'Tel Aviv', lat: 32.0853, lon: 34.7818, peace: 'שלום' },
    { name: 'Amsterdam', lat: 52.3676, lon: 4.9041, peace: 'Vrede' },
    { name: 'Vienna', lat: 48.2082, lon: 16.3738, peace: 'Frieden' },
    { name: 'Stockholm', lat: 59.3293, lon: 18.0686, peace: 'Fred' },
    { name: 'Brussels', lat: 50.8476, lon: 4.3572, peace: 'Vrede' },
    { name: 'Kabul', lat: 34.5553, lon: 69.2075, peace: 'صلح' },
    { name: 'Kyiv', lat: 50.4501, lon: 30.5234, peace: 'Мир' },
    { name: 'Damascus', lat: 33.5138, lon: 36.2765, peace: 'سلام' },
    { name: 'Beirut', lat: 33.8938, lon: 35.5018, peace: 'سلام' },
    { name: 'Sanaa', lat: 15.3694, lon: 44.1910, peace: 'سلام' },
    { name: 'Jerusalem', lat: 31.7683, lon: 35.2137, peace: 'שלום' },
    { name: 'Gaza', lat: 31.5017, lon: 34.4668, peace: 'سلام' },
    { name: 'Aleppo', lat: 36.2021, lon: 37.1343, peace: 'سلام' },
    { name: 'Mosul', lat: 36.3566, lon: 43.1640, peace: 'سلام' },
    { name: 'Addis Ababa', lat: 9.0054, lon: 38.7636, peace: 'ሰላም' },
    { name: 'Nairobi', lat: -1.2921, lon: 36.8219, peace: 'Amani' },
    { name: 'Accra', lat: 5.6037, lon: -0.1870, peace: 'Asomdwee' },
    { name: 'Dakar', lat: 14.7167, lon: -17.4677, peace: 'Jàmm' },
    { name: 'Casablanca', lat: 33.5731, lon: -7.5898, peace: 'سلام' },
    { name: 'Algiers', lat: 36.7538, lon: 3.0588, peace: 'سلام' },
    { name: 'Tunis', lat: 36.8065, lon: 10.1815, peace: 'سلام' },
    { name: 'Tripoli', lat: 32.8872, lon: 13.1913, peace: 'سلام' },
    { name: 'Cape Town', lat: -33.9249, lon: 18.4241, peace: 'Ukuthula' },
    { name: 'Havana', lat: 23.1136, lon: -82.3666, peace: 'Paz' },
    { name: 'Port-au-Prince', lat: 18.5944, lon: -72.3074, peace: 'Lapè' },
    { name: 'San Juan', lat: 18.4655, lon: -66.1057, peace: 'Paz' },
    { name: 'Medellín', lat: 6.2476, lon: -75.5658, peace: 'Paz' },
    { name: 'Caracas', lat: 10.4806, lon: -66.9036, peace: 'Paz' },
    { name: 'Quito', lat: -0.1807, lon: -78.4678, peace: 'Paz' },
    { name: 'La Paz', lat: -16.5000, lon: -68.1500, peace: 'Paz' },
    { name: 'Asunción', lat: -25.2637, lon: -57.5759, peace: 'Paz' },
    { name: 'Montevideo', lat: -34.9011, lon: -56.1645, peace: 'Paz' },
    { name: 'Tashkent', lat: 41.2995, lon: 69.2401, peace: 'Tinchlik' },
    { name: 'Almaty', lat: 43.2220, lon: 76.8512, peace: 'Бейбітшілік' },
    { name: 'Bishkek', lat: 42.8746, lon: 74.5698, peace: 'Тынчтык' },
    { name: 'Dushanbe', lat: 38.5598, lon: 68.7870, peace: 'Сулҳ' },
    { name: 'Ashgabat', lat: 37.9601, lon: 58.3261, peace: 'Parahatçylyk' },
    { name: 'Astana', lat: 51.1605, lon: 71.4704, peace: 'Бейбітшілік' },
    { name: 'Tbilisi', lat: 41.7151, lon: 44.8271, peace: 'მშვიდობა' },
    { name: 'Yerevan', lat: 40.1792, lon: 44.4991, peace: 'Խաղաղություն' },
    { name: 'Baku', lat: 40.4093, lon: 49.8671, peace: 'Sülh' },
    { name: 'Minsk', lat: 53.9045, lon: 27.5615, peace: 'Мір' },
    { name: 'Chisinau', lat: 47.0105, lon: 28.8638, peace: 'Pace' },
    { name: 'Tirana', lat: 41.3275, lon: 19.8187, peace: 'Paqe' },
    { name: 'Skopje', lat: 41.9981, lon: 21.4254, peace: 'Мир' },
    { name: 'Sarajevo', lat: 43.8563, lon: 18.4131, peace: 'Mir' },
    { name: 'Belgrade', lat: 44.7866, lon: 20.4489, peace: 'Мир' },
    { name: 'Zagreb', lat: 45.8150, lon: 15.9819, peace: 'Mir' },
    { name: 'Ljubljana', lat: 46.0569, lon: 14.5058, peace: 'Mir' },
    { name: 'Bratislava', lat: 48.1486, lon: 17.1077, peace: 'Mier' },
    { name: 'Prague', lat: 50.0755, lon: 14.4378, peace: 'Mír' },
    { name: 'Budapest', lat: 47.4979, lon: 19.0402, peace: 'Béke' },
    { name: 'Warsaw', lat: 52.2297, lon: 21.0122, peace: 'Pokój' },
    { name: 'Bucharest', lat: 44.4268, lon: 26.1025, peace: 'Pace' },
    { name: 'Sofia', lat: 42.6977, lon: 23.3219, peace: 'Мир' },
    { name: 'Athens', lat: 37.9838, lon: 23.7275, peace: 'Ειρήνη' },
    { name: 'Zurich', lat: 47.3769, lon: 8.5417, peace: 'Frieden' },
    { name: 'Geneva', lat: 46.2044, lon: 6.1432, peace: 'Paix' },
    { name: 'Lisbon', lat: 38.7223, lon: -9.1393, peace: 'Paz' },
    { name: 'Copenhagen', lat: 55.6761, lon: 12.5683, peace: 'Fred' },
    { name: 'Oslo', lat: 59.9139, lon: 10.7522, peace: 'Fred' },
    { name: 'Helsinki', lat: 60.1699, lon: 24.9384, peace: 'Rauha' },
    { name: 'Dublin', lat: 53.3498, lon: -6.2603, peace: 'Síocháin' },
    { name: 'Reykjavik', lat: 64.1466, lon: -21.9426, peace: 'Friður' },
    { name: 'Riga', lat: 56.9496, lon: 24.1052, peace: 'Miers' },
    { name: 'Tallinn', lat: 59.4370, lon: 24.7536, peace: 'Rahu' },
    { name: 'Vilnius', lat: 54.6872, lon: 25.2797, peace: 'Taika' },
    { name: 'Kiev', lat: 50.4501, lon: 30.5234, peace: 'Мир' },
    { name: 'Lviv', lat: 49.8397, lon: 24.0297, peace: 'Мир' },
    { name: 'Odessa', lat: 46.4825, lon: 30.7233, peace: 'Мир' },
    { name: 'Kharkiv', lat: 49.9935, lon: 36.2304, peace: 'Мир' },
    { name: 'Dnipro', lat: 48.4647, lon: 35.0462, peace: 'Мир' },
    { name: 'Mykolaiv', lat: 46.9750, lon: 31.9950, peace: 'Мир' },
    { name: 'Mariupol', lat: 47.0971, lon: 37.5434, peace: 'Мир' },
    { name: 'Donetsk', lat: 48.0159, lon: 37.8028, peace: 'Мир' },
    { name: 'Luhansk', lat: 48.5740, lon: 39.3078, peace: 'Мир' },
    { name: 'Zaporizhzhia', lat: 47.8388, lon: 35.1396, peace: 'Мир' },
    { name: 'Kherson', lat: 46.6354, lon: 32.6169, peace: 'Мир' },
    { name: 'Simferopol', lat: 44.9521, lon: 34.1024, peace: 'Мир' },
    { name: 'Sevastopol', lat: 44.6166, lon: 33.5254, peace: 'Мир' },
    { name: 'Homs', lat: 34.7308, lon: 36.7094, peace: 'سلام' },
    { name: 'Hama', lat: 35.1333, lon: 36.7500, peace: 'سلام' },
    { name: 'Idlib', lat: 35.9308, lon: 36.6333, peace: 'سلام' },
    { name: 'Raqqa', lat: 35.9500, lon: 39.0167, peace: 'سلام' },
    { name: 'Deir ez-Zor', lat: 35.3333, lon: 40.1500, peace: 'سلام' },
    { name: 'Daraa', lat: 32.6258, lon: 36.1053, peace: 'سلام' },
    { name: 'Sweida', lat: 32.7000, lon: 36.5667, peace: 'سلام' },
    { name: 'Hasakah', lat: 36.4000, lon: 40.7833, peace: 'سلام' },
    { name: 'Qamishli', lat: 37.0500, lon: 41.2167, peace: 'سلام' },
    { name: 'Aden', lat: 12.8000, lon: 45.0333, peace: 'سلام' },
    { name: 'Taiz', lat: 13.5795, lon: 44.0209, peace: 'سلام' },
    { name: 'Hodeidah', lat: 14.7667, lon: 42.9500, peace: 'سلام' },
    { name: 'Marib', lat: 15.4667, lon: 45.3167, peace: 'سلام' },
    { name: 'Darfur', lat: 13.0000, lon: 24.0000, peace: 'سلام' },
    { name: 'Khartoum North', lat: 15.6333, lon: 32.5333, peace: 'سلام' },
    { name: 'Omdurman', lat: 15.6500, lon: 32.4833, peace: 'سلام' },
    { name: 'Port Sudan', lat: 19.6167, lon: 37.2167, peace: 'سلام' }
];

function initGlobalPulse() {
    const ticker = document.getElementById('city-ticker');
    const activePulse = document.getElementById('active-pulse');
    if (!ticker || !activePulse) return;
    
    // Create ticker HTML
    let tickerHTML = '<div class="ticker-track">';
    cities200.forEach(city => {
        const time = getCityTime(city.lon);
        tickerHTML += `<span class="ticker-item" data-city="${city.name}">${city.name} ${time} ${city.lat.toFixed(2)}°N ${Math.abs(city.lon).toFixed(2)}°W</span>`;
    });
    // Duplicate for seamless loop
    cities200.forEach(city => {
        const time = getCityTime(city.lon);
        tickerHTML += `<span class="ticker-item" data-city="${city.name}">${city.name} ${time} ${city.lat.toFixed(2)}°N ${Math.abs(city.lon).toFixed(2)}°W</span>`;
    });
    tickerHTML += '</div>';
    ticker.innerHTML = tickerHTML;
    
    // Pulse animation loop
    let currentIndex = 0;
    
    function pulseNext() {
        const city = cities200[currentIndex];
        const time = getCityTime(city.lon);
        
        // Update active display
        activePulse.classList.add('pulsing');
        activePulse.querySelector('.pulse-city').textContent = city.name;
        activePulse.querySelector('.pulse-time').textContent = time;
        activePulse.querySelector('.pulse-peace').textContent = city.peace;
        
        // Highlight in ticker
        document.querySelectorAll('.ticker-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.city === city.name) {
                item.classList.add('active');
            }
        });
        
        setTimeout(() => {
            activePulse.classList.remove('pulsing');
        }, 2000);
        
        currentIndex = (currentIndex + 1) % cities200.length;
        setTimeout(pulseNext, 4000);
    }
    
    // Start after delay
    setTimeout(pulseNext, 2000);
}

function getCityTime(longitude) {
    const utc = new Date();
    const offset = Math.round(longitude / 15);
    const localTime = new Date(utc.getTime() + offset * 3600000);
    return localTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

// ================================
// REAL CONFLICT CITIES (Currently Active)
// ================================
const conflictCities = [
    { name: 'Kyiv', lat: 50.4501, lon: 30.5234, country: 'Ukraine', conflict: 'Russia-Ukraine War' },
    { name: 'Gaza City', lat: 31.5017, lon: 34.4668, country: 'Palestine', conflict: 'Israel-Gaza Conflict' },
    { name: 'Khartoum', lat: 15.5007, lon: 32.5599, country: 'Sudan', conflict: 'Sudan Civil War' },
    { name: 'Sanaa', lat: 15.3694, lon: 44.1910, country: 'Yemen', conflict: 'Yemen Civil War' },
    { name: 'Kabul', lat: 34.5553, lon: 69.2075, country: 'Afghanistan', conflict: 'Ongoing Instability' },
    { name: 'Damascus', lat: 33.5138, lon: 36.2765, country: 'Syria', conflict: 'Syrian Civil War' },
    { name: 'Mogadishu', lat: 2.0469, lon: 45.3182, country: 'Somalia', conflict: 'Al-Shabaab Conflict' },
    { name: 'Addis Ababa', lat: 9.1450, lon: 38.7308, country: 'Ethiopia', conflict: 'Tigray Conflict' },
    { name: 'Naypyidaw', lat: 19.7633, lon: 96.0785, country: 'Myanmar', conflict: 'Civil War' },
    { name: 'Bamako', lat: 12.6392, lon: -8.0029, country: 'Mali', conflict: 'Insurgency' }
];

// ================================
// CONSTELLATION - 3D Earth with Point Cloud
// ================================
function initConstellation() {
    const canvas = document.getElementById('constellation-canvas');
    if (!canvas || !window.THREE) return;
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Create point cloud Earth
    const particleCount = 8000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    
    const color1 = new THREE.Color(0x333333);
    const color2 = new THREE.Color(0xd4af37);
    const color3 = new THREE.Color(0x4fd1c5);
    
    for (let i = 0; i < particleCount; i++) {
        // Sphere distribution
        const phi = Math.acos(-1 + (2 * i) / particleCount);
        const theta = Math.sqrt(particleCount * Math.PI) * phi;
        
        const r = 3 + Math.random() * 0.5;
        positions[i * 3] = r * Math.cos(theta) * Math.sin(phi);
        positions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
        positions[i * 3 + 2] = r * Math.cos(phi);
        
        // Color based on position
        const mixRatio = Math.random();
        const color = mixRatio < 0.7 ? color1 : (mixRatio < 0.9 ? color2 : color3);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
        
        sizes[i] = Math.random() * 2 + 1;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    // Shader material for breath effect
    const material = new THREE.PointsMaterial({
        size: 0.05,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true
    });
    
    const points = new THREE.Points(geometry, material);
    scene.add(points);
    
    // Add connection lines
    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = [];
    
    // Create constellation lines between nearby points
    const positionsArray = geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i += 100) {
        for (let j = i + 100; j < particleCount; j += 100) {
            const dx = positionsArray[i * 3] - positionsArray[j * 3];
            const dy = positionsArray[i * 3 + 1] - positionsArray[j * 3 + 1];
            const dz = positionsArray[i * 3 + 2] - positionsArray[j * 3 + 2];
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            if (dist < 1.5) {
                linePositions.push(
                    positionsArray[i * 3], positionsArray[i * 3 + 1], positionsArray[i * 3 + 2],
                    positionsArray[j * 3], positionsArray[j * 3 + 1], positionsArray[j * 3 + 2]
                );
            }
        }
    }
    
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({ 
        color: 0xd4af37, 
        transparent: true, 
        opacity: 0.1 
    });
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);
    
    camera.position.z = 8;
    
    // Mouse interaction with orbital dampening
    let mouseX = 0, mouseY = 0;
    let targetRotationX = 0, targetRotationY = 0;
    let currentRotationX = 0, currentRotationY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    });
    
    // Floating labels container
    const labelsContainer = document.getElementById('floating-labels');
    
    // City pulse connection - 70% chance to show conflict cities
    function triggerCityPulse() {
        const isConflict = Math.random() < 0.7;
        const city = isConflict 
            ? conflictCities[Math.floor(Math.random() * conflictCities.length)]
            : cities200[Math.floor(Math.random() * cities200.length)];
        
        // Create floating label
        const label = document.createElement('div');
        label.className = isConflict ? 'floating-label conflict visible' : 'floating-label visible';
        
        if (isConflict && city.conflict) {
            label.innerHTML = `
                <span style="color: #ff4444; font-weight: bold;">${city.name}</span><br>
                <small style="color: #ff6666;">${city.country}</small><br>
                <small style="color: #ff8888; font-size: 0.7em;">${city.conflict}</small>
            `;
        } else {
            label.innerHTML = `${city.name}<br><small>${city.lat.toFixed(1)}°N ${Math.abs(city.lon).toFixed(1)}°E</small>`;
        }
        
        label.style.left = `${30 + Math.random() * 40}%`;
        label.style.top = `${20 + Math.random() * 40}%`;
        labelsContainer.appendChild(label);
        
        setTimeout(() => {
            label.remove();
        }, 3000);
        
        setTimeout(triggerCityPulse, 1500 + Math.random() * 1000);
    }
    
    setTimeout(triggerCityPulse, 1000);
    
    // Animation loop
    let time = 0;
    function animate() {
        requestAnimationFrame(animate);
        time += 0.01;
        
        // Breath effect - scale oscillation
        const breathScale = 1 + Math.sin(time) * 0.02;
        points.scale.set(breathScale, breathScale, breathScale);
        
        // Rotate with inertia
        targetRotationY = mouseX * 0.5;
        targetRotationX = mouseY * 0.3;
        
        currentRotationX += (targetRotationX - currentRotationX) * 0.02;
        currentRotationY += (targetRotationY - currentRotationY) * 0.02;
        
        points.rotation.x = currentRotationX;
        points.rotation.y = currentRotationY + time * 0.05;
        lines.rotation.x = currentRotationX;
        lines.rotation.y = currentRotationY + time * 0.05;
        
        renderer.render(scene, camera);
    }
    
    animate();
    
    // Scroll-based font weight change
    const constellationTitle = document.querySelector('.constellation-title');
    if (constellationTitle) {
        window.addEventListener('scroll', () => {
            const scrollSpeed = Math.abs(window.scrollY - (window.lastScrollY || 0));
            window.lastScrollY = window.scrollY;
            
            const weight = Math.min(700, 300 + scrollSpeed * 10);
            constellationTitle.style.fontWeight = weight;
        }, { passive: true });
    }
    
    // Resize handling
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// ================================
// ZEN TIMER - Immersive Meditation
// ================================
let zenTimerInterval = null;
let holdStartTime = null;
let isZenRunning = false;

function initZenTimer() {
    const canvas = document.getElementById('zen-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Sine wave visualization
    let time = 0;
    let waveAmplitude = 0;
    
    function drawWave() {
        ctx.fillStyle = 'rgba(5, 5, 5, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        if (isZenRunning) {
            time += 0.02;
            waveAmplitude = 50 + Math.sin(time * 0.5) * 20;
            
            ctx.beginPath();
            ctx.moveTo(0, canvas.height / 2);
            
            for (let x = 0; x < canvas.width; x++) {
                const y = canvas.height / 2 + Math.sin((x * 0.01) + time) * waveAmplitude;
                ctx.lineTo(x, y);
            }
            
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
            gradient.addColorStop(0, 'rgba(212, 175, 55, 0)');
            gradient.addColorStop(0.5, 'rgba(212, 175, 55, 0.5)');
            gradient.addColorStop(1, 'rgba(212, 175, 55, 0)');
            
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        
        requestAnimationFrame(drawWave);
    }
    
    drawWave();
}

function startZenTimer() {
    if (isZenRunning) return;
    
    holdStartTime = Date.now();
    const btn = document.getElementById('zen-start-btn');
    const progress = document.getElementById('btn-hold-progress');
    
    // Long press detection (2 seconds)
    const checkHold = setInterval(() => {
        const heldTime = Date.now() - holdStartTime;
        const progressPercent = Math.min(100, (heldTime / 2000) * 100);
        progress.style.width = progressPercent + '%';
        
        if (heldTime >= 2000 && !isZenRunning) {
            clearInterval(checkHold);
            beginMeditation();
        }
    }, 50);
    
    btn.dataset.checkHold = checkHold;
}

function cancelZenTimer() {
    if (isZenRunning) return;
    
    const btn = document.getElementById('zen-start-btn');
    const progress = document.getElementById('btn-hold-progress');
    
    if (btn.dataset.checkHold) {
        clearInterval(parseInt(btn.dataset.checkHold));
    }
    
    progress.style.width = '0%';
    holdStartTime = null;
}

function beginMeditation() {
    isZenRunning = true;
    
    const timerCount = document.getElementById('timer-count');
    const timerCircle = document.getElementById('timer-circle');
    const timerWave = document.getElementById('timer-wave');
    const zenContent = document.getElementById('zen-content');
    const zenTitle = document.querySelector('.zen-title');
    const zenTimer = document.querySelector('.zen-timer');
    
    // Visual feedback
    timerCircle.classList.add('active');
    timerWave.classList.add('active');
    zenTitle.classList.add('breathing-in');
    zenTimer.classList.add('meditating');
    
    let seconds = 60;
    const totalSeconds = 60;
    
    // Fade out UI
    gsap.to('.main-nav', { opacity: 0, duration: 1 });
    
    zenTimerInterval = setInterval(() => {
        seconds--;
        timerCount.textContent = seconds;
        
        // Sine wave breathing cycle (4 seconds)
        const breathPhase = Math.sin((totalSeconds - seconds) * Math.PI / 2);
        if (breathPhase > 0) {
            zenTitle.classList.add('breathing-in');
        } else {
            zenTitle.classList.remove('breathing-in');
        }
        
        if (seconds <= 0) {
            endMeditation();
        }
    }, 1000);
}

function endMeditation() {
    clearInterval(zenTimerInterval);
    isZenRunning = false;
    
    // White out flash
    const manifesto = document.getElementById('zen-manifesto');
    manifesto.classList.add('show');
    
    // Reset after viewing
    setTimeout(() => {
        manifesto.classList.remove('show');
        
        // Reset all states
        const timerCircle = document.getElementById('timer-circle');
        const timerWave = document.getElementById('timer-wave');
        const zenTitle = document.querySelector('.zen-title');
        const zenTimer = document.querySelector('.zen-timer');
        
        timerCircle.classList.remove('active');
        timerWave.classList.remove('active');
        zenTitle.classList.remove('breathing-in');
        zenTimer.classList.remove('meditating');
        document.getElementById('timer-count').textContent = '60';
        
        gsap.to('.main-nav', { opacity: 1, duration: 1 });
    }, 5000);
}

// ================================
// COMPASS OF EMPATHY - Geolocation with Light Beam
// ================================
const conflictZones = [
    { name: 'Kyiv', lat: 50.4501, lon: 30.5234, country: 'Ukraine' },
    { name: 'Gaza', lat: 31.5017, lon: 34.4668, country: 'Palestine' },
    { name: 'Kabul', lat: 34.5553, lon: 69.2075, country: 'Afghanistan' },
    { name: 'Damascus', lat: 33.5138, lon: 36.2765, country: 'Syria' },
    { name: 'Sanaa', lat: 15.3694, lon: 44.1910, country: 'Yemen' },
    { name: 'Khartoum', lat: 15.5007, lon: 32.5599, country: 'Sudan' },
    { name: 'Mogadishu', lat: 2.0469, lon: 45.3182, country: 'Somalia' },
    { name: 'Yangon', lat: 16.8661, lon: 96.1951, country: 'Myanmar' }
];

function initCompassOfEmpathy() {
    const canvas = document.getElementById('compass-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    let userLocation = null;
    let targetZone = null;
    let beamProgress = 0;
    let isConnected = false;
    
    // Draw world map points
    const mapPoints = [];
    for (let i = 0; i < 100; i++) {
        mapPoints.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 1,
            opacity: Math.random() * 0.5 + 0.2
        });
    }
    
    function drawMap() {
        ctx.fillStyle = 'rgba(5, 5, 5, 0.3)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw map points
        mapPoints.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, point.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(212, 175, 55, ${point.opacity * 0.3})`;
            ctx.fill();
        });
    }
    
    function drawConnection() {
        if (!userLocation || !targetZone || !isConnected) return;
        
        const startX = userLocation.x;
        const startY = userLocation.y;
        const endX = targetZone.x;
        const endY = targetZone.y;
        
        // Draw beam
        const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
        gradient.addColorStop(0, 'rgba(79, 209, 197, 0.8)');
        gradient.addColorStop(0.5, 'rgba(212, 175, 55, 0.6)');
        gradient.addColorStop(1, 'rgba(212, 175, 55, 0.8)');
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        
        // Animated beam with sine wave
        const dist = Math.hypot(endX - startX, endY - startY);
        const steps = 50;
        for (let i = 0; i <= steps * beamProgress; i++) {
            const t = i / steps;
            const x = startX + (endX - startX) * t;
            const y = startY + (endY - startY) * t + Math.sin(t * Math.PI * 4 + Date.now() * 0.005) * 10;
            ctx.lineTo(x, y);
        }
        
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(79, 209, 197, 0.5)';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;
        
        // Draw user point
        ctx.beginPath();
        ctx.arc(startX, startY, 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(79, 209, 197, 1)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(79, 209, 197, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw target point
        ctx.beginPath();
        ctx.arc(endX, endY, 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(212, 175, 55, 1)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Animate beam
        if (beamProgress < 1) {
            beamProgress += 0.02;
        }
    }
    
    function animate() {
        drawMap();
        drawConnection();
        requestAnimationFrame(animate);
    }
    
    animate();
    
    // Store for external access
    window.compassCanvas = { setUserLocation, setTargetZone };
    
    function setUserLocation(lat, lon) {
        // Convert lat/lon to canvas coordinates (simplified)
        userLocation = {
            x: canvas.width / 2 + (lon / 180) * canvas.width * 0.4,
            y: canvas.height / 2 - (lat / 90) * canvas.height * 0.4
        };
    }
    
    function setTargetZone(zone) {
        targetZone = {
            x: canvas.width / 2 + (zone.lon / 180) * canvas.width * 0.4,
            y: canvas.height / 2 - (zone.lat / 90) * canvas.height * 0.4,
            name: zone.name,
            country: zone.country
        };
    }
    
    // Expose connection function
    window.connectToZone = function() {
        isConnected = true;
        beamProgress = 0;
    };
}

function requestLocation() {
    const btn = document.getElementById('compass-btn');
    const status = document.getElementById('location-status');
    const connectionInfo = document.getElementById('connection-info');
    const theyMarker = document.getElementById('they-marker');
    
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }
    
    btn.innerHTML = '<span>Locating...</span>';
    btn.disabled = true;
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            // Set user location on canvas
            if (window.compassCanvas) {
                window.compassCanvas.setUserLocation(lat, lon);
            }
            
            // Find nearest conflict zone
            let nearestZone = conflictZones[0];
            let minDistance = Infinity;
            
            conflictZones.forEach(zone => {
                const dist = Math.hypot(zone.lat - lat, zone.lon - lon);
                if (dist < minDistance) {
                    minDistance = dist;
                    nearestZone = zone;
                }
            });
            
            // Set target zone
            if (window.compassCanvas) {
                window.compassCanvas.setTargetZone(nearestZone);
            }
            
            // Update UI
            btn.innerHTML = '<span>Connected</span>';
            btn.classList.add('active');
            theyMarker.textContent = `${nearestZone.name}, ${nearestZone.country}`;
            
            setTimeout(() => {
                status.style.display = 'none';
                connectionInfo.classList.add('visible');
                window.connectToZone();
                
                // Show proof stamp
                generateProofHash();
            }, 1000);
        },
        (error) => {
            console.error('Geolocation error:', error);
            btn.innerHTML = '<span>Location Denied</span>';
            
            // Use default location (center of map)
            const defaultZone = conflictZones[0];
            if (window.compassCanvas) {
                window.compassCanvas.setUserLocation(0, 0);
                window.compassCanvas.setTargetZone(defaultZone);
            }
            
            setTimeout(() => {
                btn.innerHTML = '<span>Try Again</span>';
                btn.disabled = false;
            }, 2000);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
}

// ================================
// LIQUID TYPOGRAPHY - Physics Flow
// ================================
function initLiquidTypography() {
    const bridgeSection = document.querySelector('.bridge');
    if (!bridgeSection) return;
    
    // Add liquid canvas
    const canvas = document.createElement('canvas');
    canvas.className = 'liquid-canvas';
    canvas.id = 'liquid-canvas';
    bridgeSection.insertBefore(canvas, bridgeSection.firstChild);
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Text particles
    const textParticles = [];
    const text = 'PEACE FLOWS LIKE WATER';
    const words = text.split(' ');
    
    class TextParticle {
        constructor(word, x, y) {
            this.word = word;
            this.x = x;
            this.y = y;
            this.baseX = x;
            this.baseY = y;
            this.vx = 0;
            this.vy = 0;
            this.friction = 0.95;
            this.spring = 0.03;
            this.size = 14;
        }
        
        update(mouseX, mouseY) {
            // Spring back to base position
            const dx = this.baseX - this.x;
            const dy = this.baseY - this.y;
            
            this.vx += dx * this.spring;
            this.vy += dy * this.spring;
            
            // Mouse repulsion
            if (mouseX !== null) {
                const distX = this.x - mouseX;
                const distY = this.y - mouseY;
                const dist = Math.hypot(distX, distY);
                
                if (dist < 150) {
                    const force = (150 - dist) / 150;
                    this.vx += (distX / dist) * force * 5;
                    this.vy += (distY / dist) * force * 5;
                }
            }
            
            this.vx *= this.friction;
            this.vy *= this.friction;
            
            this.x += this.vx;
            this.y += this.vy;
        }
        
        draw(ctx) {
            ctx.font = `${this.size}px Cinzel, serif`;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.fillText(this.word, this.x, this.y);
        }
    }
    
    // Create text particles
    const startY = canvas.height / 2;
    words.forEach((word, i) => {
        const x = canvas.width / 2 + (i - words.length / 2) * 100;
        textParticles.push(new TextParticle(word, x, startY));
    });
    
    let mouseX = null;
    let mouseY = null;
    
    bridgeSection.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
    });
    
    bridgeSection.addEventListener('mouseleave', () => {
        mouseX = null;
        mouseY = null;
    });
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        textParticles.forEach(particle => {
            particle.update(mouseX, mouseY);
            particle.draw(ctx);
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// ================================
// PROOF OF INTENT - Web Crypto Hash
// ================================
async function generateProofHash() {
    const proofStamp = document.getElementById('proof-stamp');
    const proofHash = document.getElementById('proof-hash');
    
    // Get user input (or generate random)
    const message = 'PeaceIntent_' + Date.now() + '_' + Math.random();
    
    // Generate SHA-256 hash
    let hash;
    if (window.crypto && window.crypto.subtle) {
        const encoder = new TextEncoder();
        const data = encoder.encode(message);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        hash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 24);
    } else {
        // Fallback
        hash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }
    
    proofHash.textContent = hash.toUpperCase();
    proofStamp.classList.add('visible');
    
    return hash;
}

// ================================
// 3D GRAVITY FIELD
// ================================
function initGravityField() {
    // Add gravity logic to existing 3D constellation
    const originalInitConstellation = initConstellation;
    
    initConstellation = function() {
        originalInitConstellation();
        
        // Add gravity field effect to points
        if (window.constellationPoints) {
            const positions = window.constellationPoints.geometry.attributes.position.array;
            
            // Gravity center (center of sphere)
            const gravityX = 0, gravityY = 0, gravityZ = 0;
            const gravityStrength = 0.001;
            
            function applyGravity() {
                for (let i = 0; i < positions.length; i += 3) {
                    const dx = gravityX - positions[i];
                    const dy = gravityY - positions[i + 1];
                    const dz = gravityZ - positions[i + 2];
                    
                    positions[i] += dx * gravityStrength;
                    positions[i + 1] += dy * gravityStrength;
                    positions[i + 2] += dz * gravityStrength;
                }
                
                window.constellationPoints.geometry.attributes.position.needsUpdate = true;
                requestAnimationFrame(applyGravity);
            }
            
            applyGravity();
        }
    };
}

// ================================
// REAL-TIME EMOTION CODE
// ================================
function initEmotionCode() {
    const emotionCode = document.getElementById('emotion-code');
    if (!emotionCode) return;
    
    async function updateEmotionCode() {
        const timestamp = Date.now();
        const random = Math.random();
        const message = `EMOTION_${timestamp}_${random}`;
        
        let hexCode;
        if (window.crypto && window.crypto.subtle) {
            const encoder = new TextEncoder();
            const data = encoder.encode(message);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            hexCode = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16);
        } else {
            hexCode = Math.floor(Math.random() * 16777215).toString(16).toUpperCase().padStart(6, '0');
        }
        
        emotionCode.textContent = `0x${hexCode.toUpperCase()}`;
    }
    
    // Update every 3 seconds
    updateEmotionCode();
    setInterval(updateEmotionCode, 3000);
}

// ================================
// TIME-BASED COLOR FILTER
// ================================
function initTimeFilter() {
    const timeFilter = document.getElementById('time-filter');
    const timeIndicator = document.getElementById('time-indicator');
    if (!timeFilter) return;
    
    function updateFilter() {
        const hour = new Date().getHours();
        let timeClass = '';
        let timeLabel = '';
        
        if (hour >= 6 && hour < 18) {
            timeClass = 'day';
            timeLabel = 'DAY';
        } else if (hour >= 18 && hour < 22) {
            timeClass = 'night';
            timeLabel = 'DUSK';
        } else if (hour >= 22 || hour < 2) {
            timeClass = 'midnight';
            timeLabel = 'MIDNIGHT';
        } else {
            timeClass = 'night';
            timeLabel = 'DAWN';
        }
        
        timeFilter.className = `time-filter ${timeClass}`;
        if (timeIndicator) {
            timeIndicator.textContent = timeLabel;
        }
    }
    
    updateFilter();
    setInterval(updateFilter, 60000); // Update every minute
}

// Initialize new features
document.addEventListener('DOMContentLoaded', () => {
    initCompassOfEmpathy();
    initLiquidTypography();
    initEmotionCode();
    initTimeFilter();
    initGravityField();
    initHumanCostIndex();
    initTreatyArchive();
    initDisplacedVoices();
    
    // Generate initial proof hash
    setTimeout(generateProofHash, 5000);
});

// ================================
// HUMAN COST INDEX
// ================================
function initHumanCostIndex() {
    const costCanvas = document.getElementById('cost-canvas');
    if (!costCanvas) return;
    
    // Resource Converter Logic
    let selectedWeapon = { cost: 13000000000, name: 'carrier' };
    let selectedAlt = { multiplier: 400, unit: 'Schools Built', name: 'schools' };
    
    const weaponBtns = document.querySelectorAll('.weapon-btn');
    const altBtns = document.querySelectorAll('.alt-btn');
    const resourceNumber = document.getElementById('resource-number');
    const resourceUnit = document.getElementById('resource-unit');
    const resourceParticles = document.getElementById('resource-particles');
    
    function updateCalculation() {
        const result = Math.floor(selectedWeapon.cost / 25000000 * selectedAlt.multiplier / 10);
        animateNumber(resourceNumber, parseInt(resourceNumber.textContent.replace(/,/g, '')) || 0, result, 1000);
        resourceUnit.textContent = selectedAlt.unit;
        
        // Particle effect
        createParticles();
    }
    
    function animateNumber(element, start, end, duration) {
        const startTime = performance.now();
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (end - start) * easeOut);
            element.textContent = current.toLocaleString();
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }
    
    function createParticles() {
        resourceParticles.innerHTML = '';
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'resource-particle';
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 2}px;
                height: ${Math.random() * 4 + 2}px;
                background: ${Math.random() > 0.5 ? 'var(--color-peace)' : 'var(--color-accent)'};
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                opacity: 0;
                animation: particle-float ${Math.random() * 2 + 1}s ease-out forwards;
            `;
            resourceParticles.appendChild(particle);
            setTimeout(() => particle.remove(), 3000);
        }
    }
    
    weaponBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            weaponBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedWeapon = {
                cost: parseInt(btn.dataset.cost),
                name: btn.dataset.weapon
            };
            updateCalculation();
        });
    });
    
    altBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            altBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const units = {
                schools: 'Schools Built',
                water: 'People with Clean Water',
                food: 'Meals for Children',
                health: 'People with Healthcare'
            };
            selectedAlt = {
                multiplier: parseInt(btn.dataset.multiplier),
                unit: units[btn.dataset.alt],
                name: btn.dataset.alt
            };
            updateCalculation();
        });
    });
    
    // Drain cards animation
    const drainCards = document.querySelectorAll('.drain-card');
    const drainObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                const numberEl = card.querySelector('.drain-number');
                const targetValue = parseInt(numberEl.dataset.value) || 0;
                animateNumber(numberEl, 0, targetValue, 2000);
                drainObserver.unobserve(card);
            }
        });
    }, { threshold: 0.5 });
    
    drainCards.forEach(card => drainObserver.observe(card));
}

// ================================
// TREATY ARCHIVE
// ================================
function initTreatyArchive() {
    const treatyItems = document.querySelectorAll('.treaty-item');
    const mapCanvas = document.getElementById('treaty-map-canvas');
    const mapInfo = document.getElementById('map-info');
    
    if (!mapCanvas) return;
    
    const ctx = mapCanvas.getContext('2d');
    mapCanvas.width = mapCanvas.offsetWidth;
    mapCanvas.height = mapCanvas.offsetHeight;
    
    const treatyLocations = {
        munster: { x: 0.5, y: 0.3, name: 'Europe' },
        geneva: { x: 0.48, y: 0.32, name: 'Global' },
        belfast: { x: 0.45, y: 0.25, name: 'Northern Ireland' },
        oslo: { x: 0.55, y: 0.35, name: 'Middle East' },
        paris: { x: 0.48, y: 0.3, name: 'Southeast Asia' }
    };
    
    let activeRegion = null;
    
    function drawMap() {
        ctx.fillStyle = 'rgba(5, 5, 5, 0.8)';
        ctx.fillRect(0, 0, mapCanvas.width, mapCanvas.height);
        
        // Draw world outline (simplified)
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.2)';
        ctx.lineWidth = 1;
        
        // Draw some continent-like shapes
        const continents = [
            { x: 0.5, y: 0.3, r: 80 }, // Europe
            { x: 0.25, y: 0.4, r: 60 }, // Americas
            { x: 0.55, y: 0.5, r: 70 }, // Africa
            { x: 0.75, y: 0.35, r: 90 }, // Asia
        ];
        
        continents.forEach(cont => {
            ctx.beginPath();
            ctx.arc(cont.x * mapCanvas.width, cont.y * mapCanvas.height, cont.r, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(212, 175, 55, 0.1)';
            ctx.stroke();
        });
        
        // Draw active region
        if (activeRegion && treatyLocations[activeRegion]) {
            const loc = treatyLocations[activeRegion];
            const x = loc.x * mapCanvas.width;
            const y = loc.y * mapCanvas.height;
            
            // Glow effect
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, 100);
            gradient.addColorStop(0, 'rgba(79, 209, 197, 0.4)');
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.fillRect(x - 100, y - 100, 200, 200);
            
            // Center point
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fillStyle = '#4fd1c5';
            ctx.fill();
            
            // Ripple
            ctx.beginPath();
            ctx.arc(x, y, 20, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(79, 209, 197, 0.5)';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }
    
    function animate() {
        drawMap();
        requestAnimationFrame(animate);
    }
    
    animate();
    
    treatyItems.forEach(item => {
        item.addEventListener('click', () => {
            treatyItems.forEach(i => i.querySelector('.treaty-card').classList.remove('active'));
            item.querySelector('.treaty-card').classList.add('active');
            
            const treaty = item.dataset.treaty;
            const region = item.dataset.region;
            const year = item.dataset.year;
            
            activeRegion = treaty;
            
            if (mapInfo && treatyLocations[treaty]) {
                mapInfo.querySelector('.map-region').textContent = 
                    `${treatyLocations[treaty].name} - Treaty of ${year}`;
            }
        });
    });
}

// ================================
// DISPLACED VOICES
// ================================
const refugeeStories = [
    {
        name: 'Amina',
        age: '12 years old',
        origin: 'Syria',
        text: 'I wake up in the tent. My mother is already making breakfast on the small stove. My brother and I walk 2 kilometers to the school tent. I want to be a doctor when I grow up, to help people who are hurt like my father was.',
        potential: 'If 100,000 children like Amina miss school, humanity loses 15,000 future scientists, doctors, and engineers.'
    },
    {
        name: 'Oleksandr',
        age: '16 years old',
        origin: 'Ukraine',
        text: 'We left everything behind. My computer, my books, my dreams of becoming a programmer. Now I help other refugees set up WiFi connections at the shelter. Technology connects us even when war divides us.',
        potential: 'Refugee children with interrupted education lose $1.2 trillion in lifetime earnings potential.'
    },
    {
        name: 'Fatima',
        age: '34 years old',
        origin: 'Afghanistan',
        text: 'I was a teacher. Now I spend my days waiting in line for food and water. But in the evenings, I teach the children in our camp. Education is the only thing no one can take from us.',
        potential: 'Every year of education lost reduces a refugee\'s future income by 10% on average.'
    },
    {
        name: 'Carlos',
        age: '8 years old',
        origin: 'Venezuela',
        text: 'My grandmother says we will go home when things get better. I don\'t remember my house anymore. But I remember my dog, and the mango tree in our yard. I draw them every day.',
        potential: 'Childhood trauma from displacement affects mental health outcomes for decades.'
    },
    {
        name: 'Yusuf',
        age: '19 years old',
        origin: 'Sudan',
        text: 'I crossed three countries to get here. At night, I study by phone light. I learned English by watching videos. I will become an engineer and rebuild my village better than before.',
        potential: 'Resilient refugee youth like Yusuf, when given opportunities, contribute 2.5x more to economies than native-born peers.'
    }
];

function initDisplacedVoices() {
    const migrationCanvas = document.getElementById('migration-canvas');
    const pathItems = document.querySelectorAll('.path-item');
    
    if (migrationCanvas) {
        const ctx = migrationCanvas.getContext('2d');
        migrationCanvas.width = window.innerWidth;
        migrationCanvas.height = window.innerHeight;
        
        // Animated particles representing refugees
        const particles = [];
        for (let i = 0; i < 50; i++) {
            particles.push({
                x: Math.random() * migrationCanvas.width,
                y: Math.random() * migrationCanvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.2
            });
        }
        
        function animate() {
            ctx.fillStyle = 'rgba(5, 5, 5, 0.1)';
            ctx.fillRect(0, 0, migrationCanvas.width, migrationCanvas.height);
            
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                
                if (p.x < 0) p.x = migrationCanvas.width;
                if (p.x > migrationCanvas.width) p.x = 0;
                if (p.y < 0) p.y = migrationCanvas.height;
                if (p.y > migrationCanvas.height) p.y = 0;
                
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212, 175, 55, ${p.opacity})`;
                ctx.fill();
            });
            
            requestAnimationFrame(animate);
        }
        
        animate();
    }
    
    // Path click handlers
    pathItems.forEach(path => {
        path.addEventListener('click', () => {
            const origin = path.dataset.origin;
            const refugees = parseInt(path.dataset.refugees);
            
            // Filter stories by origin or show random
            const relevantStories = refugeeStories.filter(s => 
                s.origin.toLowerCase() === origin.toLowerCase()
            );
            const story = relevantStories.length > 0 
                ? relevantStories[Math.floor(Math.random() * relevantStories.length)]
                : refugeeStories[Math.floor(Math.random() * refugeeStories.length)];
            
            showStory(story);
        });
    });
    
    // Animate stat numbers
    const statNumbers = document.querySelectorAll('.stat-number');
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.textContent.replace(/,/g, ''));
                animateCountUp(el, target);
                statsObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(stat => statsObserver.observe(stat));
}

function animateCountUp(element, target) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current).toLocaleString();
    }, 20);
}

function showStory(story) {
    const modal = document.getElementById('story-modal');
    const nameEl = document.getElementById('story-name');
    const ageEl = document.getElementById('story-age');
    const textEl = document.getElementById('story-text');
    const potentialEl = document.getElementById('potential-desc');
    
    nameEl.textContent = story.name;
    ageEl.textContent = story.age + ' • ' + story.origin;
    textEl.textContent = story.text;
    potentialEl.textContent = story.potential;
    
    modal.classList.add('active');
}

function showRandomStory() {
    const story = refugeeStories[Math.floor(Math.random() * refugeeStories.length)];
    showStory(story);
}

function closeStory() {
    const modal = document.getElementById('story-modal');
    modal.classList.remove('active');
}

// ================================
// PEACE GAMES SECTION
// ================================

// Games Navigation
function scrollToGames() {
    const gamesSection = document.getElementById('games-section');
    if (gamesSection) {
        gamesSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Game Modal Functions
function openGame(gameType) {
    const modal = document.getElementById('game-modal');
    const container = document.getElementById('game-container');
    
    // Clear previous game
    container.innerHTML = '';
    
    // Initialize the appropriate game
    switch(gameType) {
        case 'trust':
            initTrustGame(container);
            break;
        case 'empathy':
            initEmpathyGame(container);
            break;
        case 'ripple':
            initRippleGame(container);
            break;
        case 'truth':
            initTruthGame(container);
            break;
        case 'zer sum':
            initZeroSumGame(container);
            break;
        case 'mosaic':
            initMosaicGame(container);
            break;
    }
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeGame() {
    const modal = document.getElementById('game-modal');
    const container = document.getElementById('game-container');
    
    // Stop any running game loops
    if (window.currentGameLoop) {
        cancelAnimationFrame(window.currentGameLoop);
    }
    
    modal.classList.remove('active');
    document.body.style.overflow = '';
    container.innerHTML = '';
}

// ================================
// GAME 1: THE EVOLUTION OF TRUST
// ================================
function initTrustGame(container) {
    let playerScore = 0;
    let aiScore = 0;
    let round = 1;
    let maxRounds = 10;
    let lastPlayerMove = null;
    let lastAiMove = null;
    let aiType = 'copycat'; // copycat, cooperative, betrayer
    
    const aiStrategies = {
        copycat: {
            name: 'Mirror AI',
            icon: '🎭',
            desc: 'Copies your last move',
            decide: () => lastPlayerMove === 'betray' ? 'betray' : 'cooperate'
        },
        cooperative: {
            name: 'Trusting AI',
            icon: '😇',
            desc: 'Always cooperates',
            decide: () => 'cooperate'
        },
        betrayer: {
            name: 'Greedy AI',
            icon: '😈',
            desc: 'Always betrays',
            decide: () => 'betray'
        }
    };
    
    const gameHTML = `
        <div class="trust-game">
            <div class="trust-header">
                <h3 class="trust-title">The Evolution of Trust</h3>
                <div class="trust-stats">
                    <span>Round: <strong id="trust-round">1/${maxRounds}</strong></span>
                    <span>Trust Level: <strong id="trust-level">Neutral</strong></span>
                </div>
                <select class="ai-selector" id="ai-selector">
                    <option value="copycat">Mirror AI - Copies your last move</option>
                    <option value="cooperative">Trusting AI - Always cooperates</option>
                    <option value="betrayer">Greedy AI - Always betrays</option>
                </select>
            </div>
            <div class="trust-main">
                <div class="player-panel">
                    <div class="player-avatar">🙂</div>
                    <div class="player-name">You</div>
                    <div class="player-score" id="player-score">0</div>
                </div>
                <div class="battle-center">
                    <div class="round-display">ROUND ${round}</div>
                    <div class="last-moves" id="last-moves">
                        <div class="move-icon" id="player-move">?</div>
                        <div class="move-icon" id="ai-move">?</div>
                    </div>
                </div>
                <div class="player-panel">
                    <div class="player-avatar ai-avatar" id="ai-avatar">🎭</div>
                    <div class="player-name" id="ai-name">Mirror AI</div>
                    <div class="player-score" id="ai-score">0</div>
                </div>
            </div>
            <div class="trust-actions">
                <button class="trust-btn cooperate-btn" onclick="trustCooperate()">COOPERATE 🤝</button>
                <button class="trust-btn betray-btn" onclick="trustBetray()">BETRAY ⚔️</button>
            </div>
        </div>
    `;
    
    container.innerHTML = gameHTML;
    
    // Update AI selection
    document.getElementById('ai-selector').addEventListener('change', (e) => {
        aiType = e.target.value;
        const ai = aiStrategies[aiType];
        document.getElementById('ai-avatar').textContent = ai.icon;
        document.getElementById('ai-name').textContent = ai.name;
    });
    
    window.trustCooperate = () => playTrustRound('cooperate');
    window.trustBetray = () => playTrustRound('betray');
    
    function playTrustRound(playerMove) {
        if (round > maxRounds) return;
        
        const aiMove = aiStrategies[aiType].decide();
        
        // Update move display
        const playerMoveEl = document.getElementById('player-move');
        const aiMoveEl = document.getElementById('ai-move');
        
        playerMoveEl.textContent = playerMove === 'cooperate' ? '🤝' : '⚔️';
        playerMoveEl.className = 'move-icon ' + playerMove;
        aiMoveEl.textContent = aiMove === 'cooperate' ? '🤝' : '⚔️';
        aiMoveEl.className = 'move-icon ' + aiMove;
        
        // Calculate scores
        if (playerMove === 'cooperate' && aiMove === 'cooperate') {
            playerScore += 3;
            aiScore += 3;
        } else if (playerMove === 'cooperate' && aiMove === 'betray') {
            playerScore += 0;
            aiScore += 5;
        } else if (playerMove === 'betray' && aiMove === 'cooperate') {
            playerScore += 5;
            aiScore += 0;
        } else {
            playerScore += 1;
            aiScore += 1;
        }
        
        // Update display
        document.getElementById('player-score').textContent = playerScore;
        document.getElementById('ai-score').textContent = aiScore;
        
        // Update trust level
        const trustLevel = document.getElementById('trust-level');
        if (playerMove === aiMove && playerMove === 'cooperate') {
            trustLevel.textContent = 'Building ✓';
            trustLevel.style.color = '#4ade80';
        } else if (playerMove !== aiMove) {
            trustLevel.textContent = 'Breaking ✗';
            trustLevel.style.color = '#ef4444';
        } else {
            trustLevel.textContent = 'Cautious';
            trustLevel.style.color = '#fbbf24';
        }
        
        // Save moves
        lastPlayerMove = playerMove;
        lastAiMove = aiMove;
        
        // Next round
        round++;
        document.getElementById('trust-round').textContent = `${Math.min(round, maxRounds)}/${maxRounds}`;
        
        if (round > maxRounds) {
            setTimeout(() => {
                const winner = playerScore > aiScore ? 'You win!' : 
                              playerScore < aiScore ? 'AI wins!' : 'It\'s a tie!';
                alert(`Game Over! ${winner}\n\nFinal Score: You ${playerScore} - ${aiScore} AI\n\nLesson: "Tit-for-Tat" - cooperation creates the best outcomes over time.`);
                resetTrustGame();
            }, 500);
        }
    }
    
    function resetTrustGame() {
        playerScore = 0;
        aiScore = 0;
        round = 1;
        lastPlayerMove = null;
        lastAiMove = null;
        document.getElementById('player-score').textContent = '0';
        document.getElementById('ai-score').textContent = '0';
        document.getElementById('trust-round').textContent = `1/${maxRounds}`;
        document.getElementById('player-move').textContent = '?';
        document.getElementById('ai-move').textContent = '?';
        document.getElementById('player-move').className = 'move-icon';
        document.getElementById('ai-move').className = 'move-icon';
        document.getElementById('trust-level').textContent = 'Neutral';
        document.getElementById('trust-level').style.color = '';
    }
}

// ================================
// GAME 2: THE EMPATHY DECODER
// ================================
function initEmpathyGame(container) {
    const scenarios = [
        {
            text: "You're always so selfish! You never think about anyone but yourself!",
            needs: ['Respect', 'Understanding'],
            choices: [
                { category: 'Observation', text: 'They are criticizing my behavior' },
                { category: 'Feeling', text: 'They feel unheard and frustrated' },
                { category: 'Need', text: 'They need Respect and Understanding', correct: true },
                { category: 'Request', text: 'They want me to consider others more' }
            ]
        },
        {
            text: "Why don't you ever listen to me? I feel like my opinion doesn't matter to you.",
            needs: ['Connection', 'To Be Heard'],
            choices: [
                { category: 'Observation', text: 'They say I don\'t listen' },
                { category: 'Feeling', text: 'They feel dismissed and lonely' },
                { category: 'Need', text: 'They need Connection and To Be Heard', correct: true },
                { category: 'Request', text: 'They want me to stop interrupting' }
            ]
        }
    ];
    
    let currentScenario = 0;
    let stage = 0;
    
    const gameHTML = `
        <div class="empathy-game">
            <div class="empathy-header">
                <h3 class="trust-title">The Empathy Decoder</h3>
                <p style="color: var(--color-text-muted); font-size: 0.8rem;">Identify the hidden need behind angry words</p>
                <div class="empathy-stage">
                    <div class="stage-dot active"></div>
                    <div class="stage-dot"></div>
                </div>
            </div>
            <div class="empathy-dialog" id="empathy-dialog">
                <p class="dialog-text" id="dialog-text">${scenarios[0].text}</p>
            </div>
            <div class="empathy-choices" id="empathy-choices">
                ${scenarios[0].choices.map((c, i) => `
                    <div class="empathy-choice" data-index="${i}" data-correct="${c.correct}">
                        <div class="choice-category">${c.category}</div>
                        <div class="choice-text">${c.text}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    container.innerHTML = gameHTML;
    
    const choicesEl = document.getElementById('empathy-choices');
    choicesEl.addEventListener('click', (e) => {
        const choice = e.target.closest('.empathy-choice');
        if (!choice) return;
        
        const isCorrect = choice.dataset.correct === 'true';
        
        if (isCorrect) {
            choice.classList.add('correct');
            document.getElementById('empathy-dialog').classList.add('resolved');
            document.getElementById('dialog-text').textContent = 
                "Peace is possible when we hear needs behind judgments.";
            
            setTimeout(() => {
                currentScenario++;
                if (currentScenario < scenarios.length) {
                    loadScenario(currentScenario);
                } else {
                    alert('Well done! You\'ve learned to decode emotions into needs.');
                }
            }, 2000);
        } else {
            choice.style.borderColor = '#ef4444';
            choice.style.background = 'rgba(239, 68, 68, 0.1)';
            setTimeout(() => {
                choice.style.borderColor = '';
                choice.style.background = '';
            }, 1000);
        }
    });
    
    function loadScenario(index) {
        const s = scenarios[index];
        document.getElementById('dialog-text').textContent = s.text;
        document.getElementById('empathy-dialog').classList.remove('resolved');
        
        document.getElementById('empathy-choices').innerHTML = s.choices.map((c, i) => `
            <div class="empathy-choice" data-index="${i}" data-correct="${c.correct}">
                <div class="choice-category">${c.category}</div>
                <div class="choice-text">${c.text}</div>
            </div>
        `).join('');
    }
}

// ================================
// GAME 3: THE RIPPLE BALANCE
// ================================
function initRippleGame(container) {
    const gameHTML = `
        <div class="ripple-game">
            <div class="ripple-header">
                <h3 class="trust-title">The Ripple Balance</h3>
                <div class="ripple-stats">
                    <div class="ripple-stat">
                        <span class="ripple-stat-value" id="peace-nodes">0</span>
                        <span class="ripple-stat-label">Peace Nodes</span>
                    </div>
                    <div class="ripple-stat">
                        <span class="ripple-stat-value" id="conflict-nodes">5</span>
                        <span class="ripple-stat-label">Conflict Nodes</span>
                    </div>
                    <div class="ripple-stat">
                        <span class="ripple-stat-value" id="stability">20%</span>
                        <span class="ripple-stat-label">Stability</span>
                    </div>
                </div>
            </div>
            <div class="ripple-canvas-container">
                <canvas id="ripple-canvas"></canvas>
            </div>
            <div class="ripple-controls">
                <button class="seed-btn medical" onclick="plantSeed('medical')">🏥 Medical Aid</button>
                <button class="seed-btn education" onclick="plantSeed('education')">📚 Education</button>
                <button class="seed-btn trade" onclick="plantSeed('trade')">💰 Trade</button>
            </div>
        </div>
    `;
    
    container.innerHTML = gameHTML;
    
    const canvas = document.getElementById('ripple-canvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    let nodes = [];
    let peaceCount = 0;
    let conflictCount = 5;
    
    // Initialize conflict nodes
    for (let i = 0; i < conflictCount; i++) {
        nodes.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            type: 'conflict',
            radius: 15,
            pulse: 0
        });
    }
    
    window.plantSeed = (type) => {
        nodes.push({
            x: Math.random() * (canvas.width - 100) + 50,
            y: Math.random() * (canvas.height - 100) + 50,
            type: 'peace',
            seedType: type,
            radius: 10,
            pulse: 0
        });
        peaceCount++;
        updateStats();
        
        // Convert nearby conflict nodes
        nodes.forEach(node => {
            if (node.type === 'conflict') {
                const newNode = nodes[nodes.length - 1];
                const dist = Math.hypot(node.x - newNode.x, node.y - newNode.y);
                if (dist < 100 && Math.random() > 0.5) {
                    node.type = 'peace';
                    node.seedType = type;
                    peaceCount++;
                    conflictCount--;
                }
            }
        });
        updateStats();
    };
    
    function updateStats() {
        document.getElementById('peace-nodes').textContent = peaceCount;
        document.getElementById('conflict-nodes').textContent = conflictCount;
        const stability = Math.min(100, Math.round((peaceCount / (peaceCount + conflictCount + 1)) * 100));
        document.getElementById('stability').textContent = stability + '%';
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw connections
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.2)';
        ctx.lineWidth = 1;
        nodes.forEach((node, i) => {
            nodes.forEach((other, j) => {
                if (i !== j) {
                    const dist = Math.hypot(node.x - other.x, node.y - other.y);
                    if (dist < 150) {
                        ctx.beginPath();
                        ctx.moveTo(node.x, node.y);
                        ctx.lineTo(other.x, other.y);
                        ctx.stroke();
                    }
                }
            });
        });
        
        // Draw nodes
        nodes.forEach(node => {
            node.pulse += 0.05;
            
            if (node.type === 'peace') {
                ctx.fillStyle = node.seedType === 'medical' ? '#ef4444' : 
                               node.seedType === 'education' ? '#3b82f6' : '#22c55e';
                ctx.shadowColor = ctx.fillStyle;
                ctx.shadowBlur = 10 + Math.sin(node.pulse) * 5;
            } else {
                ctx.fillStyle = '#444';
                ctx.shadowBlur = 0;
            }
            
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.radius + Math.sin(node.pulse) * 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Icon
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const icon = node.type === 'peace' ? 
                (node.seedType === 'medical' ? '+' : node.seedType === 'education' ? '📚' : '$') : '⚡';
            ctx.fillText(icon, node.x, node.y);
        });
        
        window.currentGameLoop = requestAnimationFrame(animate);
    }
    
    animate();
}

// ================================
// GAME 4: THE TRUTH LENS
// ================================
function initTruthGame(container) {
    const cards = [
        { type: 'fact', content: 'The Earth orbits around the Sun.', icon: '✓' },
        { type: 'opinion', content: 'This is the best country in the world!', icon: '⚠' },
        { type: 'misinfo', content: 'Vaccines cause autism (debunked).', icon: '✗' },
        { type: 'fact', content: 'Water boils at 100°C at sea level.', icon: '✓' },
        { type: 'opinion', content: 'Chocolate ice cream is superior.', icon: '⚠' },
        { type: 'misinfo', content: 'The Earth is flat.', icon: '✗' },
        { type: 'fact', content: 'Human body is 60% water.', icon: '✓' },
        { type: 'misinfo', content: '5G networks spread viruses.', icon: '✗' }
    ];
    
    let currentCard = 0;
    let score = 0;
    let correct = 0;
    let filtered = 0;
    
    const gameHTML = `
        <div class="truth-game">
            <div class="truth-header">
                <h3 class="trust-title">The Truth Lens</h3>
                <div class="truth-score">
                    <span>Score: <strong id="truth-score">0</strong></span>
                    <span>Cards: <strong id="card-count">1/8</strong></span>
                </div>
            </div>
            <div class="truth-card-area" id="card-area">
                <div class="truth-card" id="truth-card">
                    <div class="card-content" id="card-content">${cards[0].content}</div>
                    <div class="card-type">Swipe ← to filter / Click to archive</div>
                </div>
            </div>
            <div class="truth-instructions">
                <div class="instruction">
                    <span class="instruction-arrow">←</span>
                    <span>SWIPE LEFT to FILTER out bias/misinfo</span>
                </div>
                <div class="instruction">
                    <span class="instruction-arrow">✓</span>
                    <span>CLICK to ARCHIVE facts</span>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = gameHTML;
    
    const card = document.getElementById('truth-card');
    const cardArea = document.getElementById('card-area');
    let startX = 0;
    let isDragging = false;
    
    // Mouse/Touch events for swiping
    cardArea.addEventListener('mousedown', startDrag);
    cardArea.addEventListener('touchstart', startDrag, { passive: true });
    
    document.addEventListener('mousemove', drag);
    document.addEventListener('touchmove', drag, { passive: true });
    
    document.addEventListener('mouseup', endDrag);
    document.addEventListener('touchend', endDrag);
    
    // Click to archive
    card.addEventListener('click', () => {
        if (!isDragging && cards[currentCard].type === 'fact') {
            archiveCard();
        }
    });
    
    function startDrag(e) {
        isDragging = true;
        startX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
    }
    
    function drag(e) {
        if (!isDragging) return;
        const x = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        const diff = x - startX;
        card.style.transform = `translateX(${diff}px) rotate(${diff * 0.05}deg)`;
        
        if (diff < -100) {
            card.style.borderColor = '#ef4444';
        } else if (diff > 100) {
            card.style.borderColor = '#4ade80';
        } else {
            card.style.borderColor = '';
        }
    }
    
    function endDrag(e) {
        if (!isDragging) return;
        isDragging = false;
        
        const x = e.type.includes('mouse') ? e.clientX : (e.changedTouches ? e.changedTouches[0].clientX : startX);
        const diff = x - startX;
        
        if (diff < -100) {
            // Swiped left - filter
            const currentType = cards[currentCard].type;
            if (currentType === 'misinfo' || currentType === 'opinion') {
                score += 10;
                filtered++;
                correct++;
            }
            card.classList.add('swiping-left');
            setTimeout(nextCard, 300);
        } else if (diff > 100) {
            // Swiped right
            card.style.transform = '';
            card.style.borderColor = '';
        } else {
            card.style.transform = '';
            card.style.borderColor = '';
        }
        
        updateScore();
    }
    
    function archiveCard() {
        score += 15;
        correct++;
        card.classList.add('swiping-right');
        updateScore();
        setTimeout(nextCard, 300);
    }
    
    function nextCard() {
        currentCard++;
        if (currentCard >= cards.length) {
            alert(`Game Complete!\nScore: ${score}\nCorrect: ${correct}/${cards.length}\nFiltered: ${filtered}\n\nRemember: Not everything you read is true. Check sources!`);
            currentCard = 0;
            score = 0;
            correct = 0;
            filtered = 0;
        }
        
        card.className = 'truth-card ' + cards[currentCard].type;
        document.getElementById('card-content').textContent = cards[currentCard].content;
        card.style.transform = '';
        updateScore();
    }
    
    function updateScore() {
        document.getElementById('truth-score').textContent = score;
        document.getElementById('card-count').textContent = `${currentCard + 1}/${cards.length}`;
    }
}

// ================================
// GAME 5: ZERO-SUM BREAKER
// ================================
function initZeroSumGame(container) {
    let territoryA = { military: 50, prosperity: 50 };
    let territoryB = { military: 50, prosperity: 50 };
    
    const gameHTML = `
        <div class="zerosum-game">
            <div class="zerosum-header">
                <h3 class="trust-title">Zero-Sum Breaker</h3>
                <p style="color: var(--color-text-muted); font-size: 0.8rem;">Balance military vs. cooperation</p>
            </div>
            <div class="zerosum-visual">
                <div class="territory" id="territory-a">
                    <div class="territory-label">Territory A</div>
                    <div class="territory-visual">
                        <div class="territory-emoji" id="emoji-a">🏙️</div>
                    </div>
                </div>
                <div class="territory" id="territory-b">
                    <div class="territory-label">Territory B</div>
                    <div class="territory-visual">
                        <div class="territory-emoji" id="emoji-b">🏙️</div>
                    </div>
                </div>
            </div>
            <div class="zerosum-controls">
                <div class="territory-control">
                    <span class="control-label">Territory A Budget</span>
                    <input type="range" class="budget-slider" id="slider-a" min="0" max="100" value="50">
                    <div class="budget-display">
                        <span>Military: <span class="budget-value" id="military-a">50%</span></span>
                        <span>Cooperation: <span class="budget-value" id="coop-a">50%</span></span>
                    </div>
                </div>
                <div class="territory-control">
                    <span class="control-label">Territory B Budget</span>
                    <input type="range" class="budget-slider" id="slider-b" min="0" max="100" value="50">
                    <div class="budget-display">
                        <span>Military: <span class="budget-value" id="military-b">50%</span></span>
                        <span>Cooperation: <span class="budget-value" id="coop-b">50%</span></span>
                    </div>
                </div>
            </div>
            <div class="zerosum-result" id="result">
                <div class="result-text">Adjust sliders to see outcomes</div>
                <div class="result-hint">Both cooperate = mutual prosperity. Both militarize = mutual destruction.</div>
            </div>
        </div>
    `;
    
    container.innerHTML = gameHTML;
    
    const sliderA = document.getElementById('slider-a');
    const sliderB = document.getElementById('slider-b');
    
    function updateTerritories() {
        const milA = parseInt(sliderA.value);
        const milB = parseInt(sliderB.value);
        
        document.getElementById('military-a').textContent = milA + '%';
        document.getElementById('coop-a').textContent = (100 - milA) + '%';
        document.getElementById('military-b').textContent = milB + '%';
        document.getElementById('coop-b').textContent = (100 - milB) + '%';
        
        const terrA = document.getElementById('territory-a');
        const terrB = document.getElementById('territory-b');
        const emojiA = document.getElementById('emoji-a');
        const emojiB = document.getElementById('emoji-b');
        
        // Determine outcomes
        if (milA > 70 && milB > 70) {
            // Both militarize - conflict
            terrA.className = 'territory conflict';
            terrB.className = 'territory conflict';
            emojiA.textContent = '💥';
            emojiB.textContent = '💥';
            document.getElementById('result').innerHTML = `
                <div class="result-text" style="color: #ef4444;">MUTUAL DESTRUCTION</div>
                <div class="result-hint">Both chose military. Resources wasted on arms race.</div>
            `;
        } else if (milA < 30 && milB < 30) {
            // Both cooperate - prosperity
            terrA.className = 'territory cooperative';
            terrB.className = 'territory cooperative';
            emojiA.textContent = '🌳';
            emojiB.textContent = '🌳';
            document.getElementById('result').innerHTML = `
                <div class="result-text" style="color: #4ade80;">MUTUAL PROSPERITY</div>
                <div class="result-hint">Cooperation creates abundance for both!</div>
            `;
        } else {
            // Mixed or neutral
            terrA.className = 'territory';
            terrB.className = 'territory';
            emojiA.textContent = milA > 50 ? '🛡️' : '🏙️';
            emojiB.textContent = milB > 50 ? '🛡️' : '🏙️';
            
            if (milA > 70 && milB < 30) {
                document.getElementById('result').innerHTML = `
                    <div class="result-text">EXPLOITATION</div>
                    <div class="result-hint">A militarizes against cooperative B. Short-term gain but trust broken.</div>
                `;
            } else if (milB > 70 && milA < 30) {
                document.getElementById('result').innerHTML = `
                    <div class="result-text">EXPLOITATION</div>
                    <div class="result-hint">B militarizes against cooperative A. Short-term gain but trust broken.</div>
                `;
            } else {
                document.getElementById('result').innerHTML = `
                    <div class="result-text">Cautious Balance</div>
                    <div class="result-hint">Neither fully committed. Resources partially wasted.</div>
                `;
            }
        }
    }
    
    sliderA.addEventListener('input', updateTerritories);
    sliderB.addEventListener('input', updateTerritories);
    
    updateTerritories();
}

// ================================
// GAME 6: THE HUMAN MOSAIC
// ================================
function initMosaicGame(container) {
    const clues = [
        { text: 'Family', color: '#ef4444' },
        { text: 'Dreams', color: '#3b82f6' },
        { text: 'Love', color: '#ec4899' },
        { text: 'Hope', color: '#22c55e' }
    ];
    
    let foundClues = 0;
    let particles = [];
    
    const gameHTML = `
        <div class="mosaic-game">
            <div class="mosaic-header">
                <h3 class="trust-title">The Human Mosaic</h3>
                <p style="color: var(--color-text-muted); font-size: 0.8rem;">Click the clues to unite humanity</p>
                <div class="mosaic-progress" id="mosaic-progress">
                    ${clues.map(() => '<div class="mosaic-segment"></div>').join('')}
                </div>
            </div>
            <div class="mosaic-canvas-container">
                <canvas id="mosaic-canvas"></canvas>
                <div class="mosaic-complete" id="mosaic-complete">
                    <div class="complete-message">HUMANITY UNITED</div>
                    <p>Despite all differences, we share the same heart.</p>
                </div>
            </div>
            <div class="mosaic-clues" id="mosaic-clues">
                ${clues.map((c, i) => `
                    <div class="mosaic-clue" data-index="${i}" style="color: ${c.color}">${c.text}</div>
                `).join('')}
            </div>
        </div>
    `;
    
    container.innerHTML = gameHTML;
    
    const canvas = document.getElementById('mosaic-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    // Initialize particles (two groups)
    const group1Color = '#ff6b6b';
    const group2Color = '#4ecdc4';
    
    for (let i = 0; i < 200; i++) {
        particles.push({
            x: Math.random() * canvas.width * 0.4 + canvas.width * 0.05,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            group: 1,
            targetX: canvas.width * 0.25,
            targetY: canvas.height * 0.5
        });
    }
    
    for (let i = 0; i < 200; i++) {
        particles.push({
            x: Math.random() * canvas.width * 0.4 + canvas.width * 0.55,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            group: 2,
            targetX: canvas.width * 0.75,
            targetY: canvas.height * 0.5
        });
    }
    
    // Handle clue clicks
    document.getElementById('mosaic-clues').addEventListener('click', (e) => {
        const clue = e.target.closest('.mosaic-clue');
        if (!clue || clue.classList.contains('found')) return;
        
        clue.classList.add('found');
        foundClues++;
        
        // Update progress
        const segments = document.querySelectorAll('.mosaic-segment');
        segments[foundClues - 1].classList.add('found');
        
        // Move particles closer
        const pullStrength = foundClues / clues.length;
        particles.forEach(p => {
            p.targetX = canvas.width * 0.5 + (p.group === 1 ? -1 : 1) * 50 * (1 - pullStrength);
        });
        
        if (foundClues >= clues.length) {
            setTimeout(() => {
                document.getElementById('mosaic-complete').classList.add('active');
            }, 1000);
        }
    });
    
    function animate() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            // Move toward target
            p.x += (p.targetX - p.x) * 0.02;
            p.y += (p.targetY - p.y) * 0.02;
            
            // Add some randomness
            p.x += p.vx;
            p.y += p.vy;
            
            // Bounce off edges
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            
            // Draw
            ctx.fillStyle = p.group === 1 ? group1Color : group2Color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); 
            ctx.fill();
        });
        
        // Draw heart shape at center when complete
        if (foundClues >= clues.length) {
            const cx = canvas.width * 0.5;
            const cy = canvas.height * 0.5;
            ctx.strokeStyle = '#d4af37';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 30);
            ctx.bezierCurveTo(cx, cy - 50, cx - 40, cy - 50, cx - 40, cy - 20);
            ctx.bezierCurveTo(cx - 40, cy + 10, cx, cy + 40, cx, cy + 50);
            ctx.bezierCurveTo(cx, cy + 40, cx + 40, cy + 10, cx + 40, cy - 20);
            ctx.bezierCurveTo(cx + 40, cy - 50, cx, cy - 50, cx, cy - 30);
            ctx.stroke();
        }
        
        window.currentGameLoop = requestAnimationFrame(animate);
    }
    
    animate();
}

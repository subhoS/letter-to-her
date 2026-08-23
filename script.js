const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const questionCard = document.getElementById('question-card');
const successCard = document.getElementById('success-card');
const gallery = document.getElementById('gallery');
const cursorDot = document.getElementById('cursor-dot');
const cursorOutline = document.getElementById('cursor-outline');

let yesScale = 1;

// Image list generated from the directory
const images = [
    '18d07110-ac15-426c-a5cd-e963cc5c0dcf.jpg',
    '1d3a4051-6f33-4dba-a85f-21295aff1635.jpg',
    '2fc074e6-5a2d-483c-b96c-ca7c910b4e50.jpg',
    '3803f001-180c-4aa7-806d-a61bf4abfad4.jpg',
    '80743a96-f8df-4ff1-925b-827088ac826f.jpg',
    '83bd3dd2-446b-451d-8336-875bde37bdf9.jpg',
    '8f9cabb9-57b2-4801-9e71-d02c5b63f233.jpg',
    'IMG_0376.jpg',
    'IMG_0380.PNG',
    'IMG_0384.PNG',
    'IMG_0385.PNG',
    'IMG_0398.PNG',
    'IMG_0402.PNG',
    'IMG_1695.PNG',
    'IMG_1762.PNG',
    'IMG_1804.jpg',
    'IMG_1867.jpg',
    'IMG_1868.jpg',
    'IMG_2017.jpg',
    'IMG_2079.jpg',
    'IMG_2517.PNG',
    'IMG_2774.jpg',
    'IMG_2901.jpg',
    'IMG_3292.jpg',
    'IMG_3320.PNG',
    'cb297a6d-93dc-4d72-8e82-c831eacf8f3d.jpg',
    'd7775069-6f4c-4e1d-9436-851e6c91a63d.jpg'
];

// Check if mobile device
const isMobile = window.innerWidth <= 768;

// Custom Cursor Logic (Only for Desktop)
if (!isMobile) {
    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: "forwards" });
    });

    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.5)';
            cursorOutline.style.backgroundColor = 'rgba(255, 105, 180, 0.2)';
            cursorOutline.style.borderColor = 'rgba(255, 105, 180, 0.8)';
        });
        btn.addEventListener('mouseleave', () => {
            cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
            cursorOutline.style.backgroundColor = 'transparent';
            cursorOutline.style.borderColor = 'var(--primary)';
        });
    });
}

// Runaway Button Logic
function moveNoButton() {
    const btnRect = noBtn.getBoundingClientRect();
    
    // Increase YES button size dynamically
    if (yesScale < 2.5) {
        yesScale += 0.15;
        yesBtn.style.transform = `scale(${yesScale})`;
    }
    
    noBtn.style.position = 'fixed';
    
    const safePadding = 20;
    const maxX = window.innerWidth - btnRect.width - safePadding;
    const maxY = window.innerHeight - btnRect.height - safePadding;
    
    const randomX = Math.max(safePadding, Math.floor(Math.random() * maxX));
    const randomY = Math.max(safePadding, Math.floor(Math.random() * maxY));
    
    noBtn.style.left = `${randomX}px`;
    noBtn.style.top = `${randomY}px`;
}

noBtn.addEventListener('mouseover', (e) => {
    if(!isMobile) moveNoButton();
});
noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    moveNoButton();
});
noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    moveNoButton();
});

// Click event for YES button
yesBtn.addEventListener('click', () => {
    questionCard.classList.add('hidden');
    successCard.classList.remove('hidden');
    noBtn.classList.add('hidden');
    
    // Hide stickers to focus on the gallery
    document.querySelectorAll('.sticker-wrapper').forEach(el => el.style.opacity = '0.05');
    
    triggerMassiveConfetti();
    loadGallery();
});

function triggerMassiveConfetti() {
    var duration = 8 * 1000;
    var animationEnd = Date.now() + duration;
    var defaults = { startVelocity: isMobile ? 30 : 45, spread: 360, ticks: 100, zIndex: 999 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    var interval = setInterval(function() {
        var timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        var particleCount = (isMobile ? 40 : 100) * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
            colors: ['#FF69B4', '#9370DB', '#FFDE59', '#7ED957', '#ffffff']
        }));
        confetti(Object.assign({}, defaults, { particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
            colors: ['#FF69B4', '#9370DB', '#FFDE59', '#7ED957', '#ffffff']
        }));
    }, 250);
}

function loadGallery() {
    gallery.innerHTML = '';
    const shuffled = images.sort(() => 0.5 - Math.random());
    
    shuffled.forEach((imgSrc, index) => {
        setTimeout(() => {
            const div = document.createElement('div');
            div.className = 'polaroid';
            
            if (!isMobile) {
                div.setAttribute('data-tilt', '');
                div.setAttribute('data-tilt-glare', '');
                div.setAttribute('data-tilt-max-glare', '0.3');
                div.setAttribute('data-tilt-scale', '1.05');
            }
            
            const img = document.createElement('img');
            img.src = `Photos-1-001/${imgSrc}`;
            img.alt = 'Subhadeep & Sulagna';
            img.loading = 'lazy';
            
            div.appendChild(img);
            gallery.appendChild(div);
            
            if (!isMobile) {
                VanillaTilt.init(div);
            }
            
            div.animate([
                { transform: 'scale(0) translateY(100px)', opacity: 0 },
                { transform: 'scale(1.05) translateY(-10px)', opacity: 0.8 },
                { transform: 'scale(1) translateY(0)', opacity: 1 }
            ], {
                duration: 600,
                easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                fill: 'forwards'
            });
            
        }, index * (isMobile ? 100 : 200));
    });
}

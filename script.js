// ==========================================
// COUNTDOWN & SECURITY LOGIC
// ==========================================
const mainApp = document.getElementById('main-app');
const countdownScreen = document.getElementById('countdown-screen');
const mainParent = mainApp.parentNode;

// Target: August 27, 2026, 00:00:00 IST
const targetDate = new Date("2026-08-27T00:00:00+05:30").getTime();

// Remove mainApp from DOM so it cannot be bypassed by just editing CSS display!
mainApp.remove();

function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance <= 0) {
        countdownScreen.style.display = 'none';
        mainParent.appendChild(mainApp);
        mainApp.classList.remove('hidden');
        return true;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById('cd-days').innerText = days.toString().padStart(2, '0');
    document.getElementById('cd-hours').innerText = hours.toString().padStart(2, '0');
    document.getElementById('cd-mins').innerText = mins.toString().padStart(2, '0');
    document.getElementById('cd-secs').innerText = secs.toString().padStart(2, '0');
    return false;
}

if (!updateCountdown()) {
    const timer = setInterval(() => {
        if (updateCountdown()) clearInterval(timer);
    }, 1000);
}

// ==========================================
// MAIN APP LOGIC
// ==========================================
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
    
    // Switch to fixed positioning so it moves relative to the entire screen!
    if (noBtn.style.position !== 'fixed') {
        noBtn.style.position = 'fixed';
    }
    
    const safePadding = 20;
    // Calculate the max allowable X and Y so it never bleeds out of the window viewport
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
            div.style.cursor = 'pointer';
            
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
            
            // Randomize who comes first for absolute greatness!
            const captions = [
                "Subhadeep & Sulagna ❤️",
                "Sulagna & Subhadeep ✨",
                "Subhadeep + Sulagna 📸",
                "Sulagna + Subhadeep 🌸",
                "Just Us 🥺"
            ];
            const randomCaption = captions[Math.floor(Math.random() * captions.length)];
            div.setAttribute('data-caption', randomCaption);
            
            // Allow clicking to view full image in lightbox
            div.addEventListener('click', () => {
                lightboxImg.src = img.src;
                lightbox.classList.remove('hidden');
                setTimeout(() => lightbox.classList.add('active'), 10);
            });
            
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

// Easter Egg Logic
const postmark = document.querySelector('.postmark');
let stampClicks = 0;

if (postmark) {
    postmark.addEventListener('click', () => {
        stampClicks++;
        
        // Slight bounce effect on click
        postmark.animate([
            { transform: 'rotate(15deg) scale(1)' },
            { transform: 'rotate(15deg) scale(1.2)' },
            { transform: 'rotate(15deg) scale(1)' }
        ], { duration: 300 });

        if (stampClicks === 3) {
            stampClicks = 0; // reset
            
            // Custom Sweet Alert instead of ugly browser alert
            const msg = document.createElement('div');
            msg.style.position = 'fixed';
            msg.style.top = '50%';
            msg.style.left = '50%';
            msg.style.transform = 'translate(-50%, -50%)';
            msg.style.background = '#fff';
            msg.style.padding = '30px';
            msg.style.borderRadius = '15px';
            msg.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
            msg.style.zIndex = '9999';
            msg.style.fontFamily = "'Caveat', cursive";
            msg.style.fontSize = 'clamp(1.5rem, 5vw, 2rem)';
            msg.style.textAlign = 'center';
            msg.style.border = '4px solid #ffb6c1';
            msg.style.maxWidth = '90%';
            msg.style.boxSizing = 'border-box';
            msg.innerHTML = "🐣 You found the secret!<br><br>I love you more than words can say, Sulagna. You are my absolute everything. ❤️<br><br><button style='margin-top:20px; padding:10px 20px; font-family:Space Grotesk; cursor:pointer; background:#ffb6c1; border:none; border-radius:10px; font-size:1rem;' onclick='this.parentElement.remove()'>Love you too!</button>";
            
            document.body.appendChild(msg);
            
            // Trigger massive red heart confetti
            var duration = 3 * 1000;
            var animationEnd = Date.now() + duration;
            var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999, colors: ['#ff0000', '#ff69b4', '#ff1493'] };
            
        var interval = setInterval(function() {
                var timeLeft = animationEnd - Date.now();
                if (timeLeft <= 0) return clearInterval(interval);
                var particleCount = 50 * (timeLeft / duration);
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: 0.5, y: 0.5 } }));
            }, 250);
        }
    });
}

// Lightbox Logic for full-screen uncropped images
const lightbox = document.createElement('div');
lightbox.className = 'lightbox hidden';
lightbox.innerHTML = `
    <span class="lightbox-close">&times;</span>
    <img class="lightbox-img" src="" alt="Full view">
`;
document.body.appendChild(lightbox);

const lightboxImg = lightbox.querySelector('.lightbox-img');

// Close lightbox when clicking anywhere outside the image
lightbox.addEventListener('click', (e) => {
    if(e.target !== lightboxImg) {
        lightbox.classList.remove('active');
        setTimeout(() => lightbox.classList.add('hidden'), 300);
    }
});

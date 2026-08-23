// ==========================================
// COUNTDOWN & SECURITY LOGIC
// ==========================================
const mainApp = document.getElementById('main-app');
const countdownScreen = document.getElementById('countdown-screen');
const mainParent = mainApp.parentNode;

// Target: August 27, 2026, 00:00:00 IST
// TEST MODE: Temporarily set to 2020 so it unlocks instantly for review!
const targetDate = new Date("2020-08-27T00:00:00+05:30").getTime();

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
// COUNTDOWN ROAMING ANIMATIONS (Butterfly & Plane)
// ==========================================
const cdRoamButterfly = document.getElementById('cd-roam-butterfly');
const cdRoamPlane = document.getElementById('cd-roam-plane');

function createRoamingElement(el, speedFactor) {
    if (!el) return;
    let x = Math.random() * (window.innerWidth - 100);
    let y = Math.random() * (window.innerHeight - 100);
    let vx = (Math.random() - 0.5) * speedFactor;
    let vy = (Math.random() - 0.5) * speedFactor;
    
    function animate() {
        if (countdownScreen && countdownScreen.style.display === 'none') return; // Stop if unlocked
        
        // Random direction shifts (wind flutter)
        if (Math.random() < 0.03) {
            vx += (Math.random() - 0.5) * 1.5;
            vy += (Math.random() - 0.5) * 1.5;
        }
        
        // Speed caps
        vx = Math.max(-speedFactor, Math.min(speedFactor, vx));
        vy = Math.max(-speedFactor, Math.min(speedFactor, vy));
        
        x += vx;
        y += vy;
        
        // Soft bounds checking
        if (x <= 0 || x >= window.innerWidth - 60) vx *= -1;
        if (y <= 0 || y >= window.innerHeight - 60) vy *= -1;
        
        let angle = Math.atan2(vy, vx) * (180 / Math.PI) + 90;
        
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.transform = `rotate(${angle}deg)`;
        
        requestAnimationFrame(animate);
    }
    animate();
}

// Only start them if countdown exists
if (countdownScreen) {
    createRoamingElement(cdRoamButterfly, 2.5);
    createRoamingElement(cdRoamPlane, 3.5); // Plane is a bit faster
}

// Playful Lock Shake
const cdLock = document.getElementById('cd-lock');
if (cdLock) {
    cdLock.addEventListener('click', () => {
        cdLock.classList.add('shake-animation');
        setTimeout(() => cdLock.classList.remove('shake-animation'), 400);
    });
}

// Memory Game Logic
const boredBtn = document.getElementById('bored-btn');
const backToTimerBtn = document.getElementById('back-to-timer-btn');
const cdContentMain = document.getElementById('cd-content-main');
const cdGameScreen = document.getElementById('cd-game-screen');
const memoryGrid = document.getElementById('memory-grid');

if (boredBtn && cdGameScreen) {
    boredBtn.addEventListener('click', () => {
        cdContentMain.classList.add('hidden');
        cdGameScreen.classList.remove('hidden');
        initMemoryGame();
    });
    
    backToTimerBtn.addEventListener('click', () => {
        cdGameScreen.classList.add('hidden');
        cdContentMain.classList.remove('hidden');
    });
}

let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let matchedPairs = 0;

function initMemoryGame() {
    memoryGrid.innerHTML = '';
    matchedPairs = 0;
    
    // Her favorites using twemoji URLs
    const emojis = [
        '1f338.svg', // orchid
        '1f339.svg', // red rose
        '1f431.svg', // cat
        '1f41f.svg', // fish
        '1f370.svg', // cake
        '1f3cd.svg'  // bike
    ];
    
    // Duplicate and shuffle
    const deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    
    deck.forEach(emojiSrc => {
        const card = document.createElement('div');
        card.classList.add('mem-card');
        card.dataset.emoji = emojiSrc;
        
        const img = document.createElement('img');
        img.src = `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/svg/${emojiSrc}`;
        card.appendChild(img);
        
        card.addEventListener('click', flipCard);
        memoryGrid.appendChild(card);
    });
}

function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return;
    
    this.classList.add('flipped');
    
    if (!hasFlippedCard) {
        hasFlippedCard = true;
        firstCard = this;
        return;
    }
    
    secondCard = this;
    checkForMatch();
}

function checkForMatch() {
    let isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;
    isMatch ? disableCards() : unflipCards();
}

function disableCards() {
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');
    resetBoard();
    
    matchedPairs++;
    if (matchedPairs === 6) {
        setTimeout(() => {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            // Let her go back to the timer automatically or stay
        }, 500);
    }
}

function unflipCards() {
    lockBoard = true;
    setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        resetBoard();
    }, 1000);
}

function resetBoard() {
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
}

// ==========================================
// AIRMAIL REPLY LOGIC
// ==========================================

const sendReplyBtn = document.getElementById('send-reply');
if(sendReplyBtn) {
    sendReplyBtn.addEventListener('click', () => {
        const msg = document.getElementById('reply-message').value;
        if(!msg.trim()) {
            alert("Please write something beautiful first! ❤️");
            return;
        }
        // Format the message for WhatsApp
        const encodedMsg = encodeURIComponent("Hey Subhadeep! 💌\n\n" + msg);
        window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank');
    });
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

    const interactives = document.querySelectorAll('.btn, a, .polaroid, .lock-icon, .cd-butterfly, .mem-card, .postmark, .music-player, .postage-stamp, .barcode');
    
    // Use MutationObserver or event delegation if elements are added dynamically (like memory cards), 
    // but for simplicity we'll handle dynamic ones later if needed. For now, attach to static ones.
    interactives.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.5)';
            cursorOutline.style.backgroundColor = 'rgba(255, 105, 180, 0.2)';
            cursorOutline.style.borderColor = 'rgba(255, 105, 180, 0.8)';
        });
        el.addEventListener('mouseleave', () => {
            cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
            cursorOutline.style.backgroundColor = 'transparent';
            cursorOutline.style.borderColor = 'var(--primary)';
        });
    });
    
    // For dynamically generated memory cards, attach directly in initMemoryGame, but we can also rely on the standard pointer.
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
    spawnLoveNotes();
});

function spawnLoveNotes() {
    const quotes = [
        "Distance means so little when someone means so much. 🌍❤️",
        "I might not be there with you right now, but my heart is always right next to yours. ✨",
        "Every kilometer between us is just a reminder of how strong our love is. ✈️",
        "I'm saving all my hugs and kisses for the day I finally see you at the airport. 🫂",
        "You are my favorite notification, my favorite voice, and my favorite person. 📱💕"
    ];
    let notesFound = 0;
    const tracker = document.getElementById('notes-tracker');
    if(tracker) tracker.classList.remove('hidden');
    
    quotes.forEach((quote, index) => {
        setTimeout(() => {
            const note = document.createElement('div');
            note.innerHTML = '💌';
            note.className = 'floating-note';
            
            // Random start position within screen bounds
            let nX = Math.random() * (window.innerWidth - 80);
            let nY = Math.random() * (window.innerHeight - 80);
            let speedX = (Math.random() - 0.5) * 2.5;
            let speedY = (Math.random() - 0.5) * 2.5;
            
            note.style.left = nX + 'px';
            note.style.top = nY + 'px';
            document.body.appendChild(note);

            let isNoteCaptured = false;
            let noteFrameId;
            
            function animateNote() {
                if (isNoteCaptured) return;
                
                nX += speedX;
                nY += speedY;
                
                // Soft bounce off walls
                if (nX <= 0 || nX >= window.innerWidth - 60) speedX *= -1;
                if (nY <= 0 || nY >= window.innerHeight - 60) speedY *= -1;
                
                note.style.left = nX + 'px';
                note.style.top = nY + 'px';
                
                noteFrameId = requestAnimationFrame(animateNote);
            }
            animateNote();
            
            note.addEventListener('click', () => {
                if (isNoteCaptured) return;
                isNoteCaptured = true;
                cancelAnimationFrame(noteFrameId);
                
                note.style.transform = 'scale(0)';
                note.style.opacity = '0';
                setTimeout(() => note.remove(), 300);
                
                notesFound++;
                const countEl = document.getElementById('notes-count');
                if(countEl) countEl.innerText = notesFound;
                
                // Pop mini confetti at note location
                const rect = note.getBoundingClientRect();
                const originX = (rect.left + rect.width / 2) / window.innerWidth;
                const originY = (rect.top + rect.height / 2) / window.innerHeight;
                confetti({ particleCount: 30, spread: 45, origin: { x: originX, y: originY }, colors: ['#e74c3c', '#ffb6c1'] });
                
                // Show quote
                const msg = document.createElement('div');
                msg.style.position = 'fixed';
                msg.style.top = '50%';
                msg.style.left = '50%';
                msg.style.transform = 'translate(-50%, -50%)';
                msg.style.background = '#fff';
                msg.style.padding = '35px';
                msg.style.borderRadius = '15px';
                msg.style.boxShadow = '0 10px 40px rgba(0,0,0,0.3)';
                msg.style.zIndex = '10001';
                msg.style.fontFamily = "'Caveat', cursive";
                msg.style.fontSize = 'clamp(1.5rem, 4vw, 2.2rem)';
                msg.style.textAlign = 'center';
                msg.style.border = '4px solid #e74c3c';
                msg.style.maxWidth = '90%';
                msg.style.boxSizing = 'border-box';
                
                let extra = notesFound === 5 ? "<br><br><b style='font-family:Space Grotesk; color:#e74c3c; font-size:1.2rem;'>You found all 5 secret love notes! I love you so much! ❤️</b>" : "";
                
                msg.innerHTML = `<span style='font-family:Space Grotesk; font-size:1rem; color:#888; text-transform:uppercase;'>💌 Love Note ${notesFound} of 5</span><br><br>"${quote}"${extra}<br><br><button style='margin-top:25px; padding:12px 25px; font-family:Space Grotesk; cursor:pointer; background:#e74c3c; color:white; border:none; border-radius:10px; font-size:1rem; box-shadow: 2px 2px 0px rgba(0,0,0,0.2);' onclick='this.parentElement.remove();'>Keep exploring 🌸</button>`;
                
                document.body.appendChild(msg);
            });
        }, index * 1000); // Stagger spawning by 1 second each
    });
}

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
const postmark = mainApp.querySelector('.postmark');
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

// ==========================================
// MAGIC BUTTERFLY LOGIC
// ==========================================
const butterfly = mainApp.querySelector('#butterfly');
let bX = Math.random() * window.innerWidth;
let bY = Math.random() * window.innerHeight;
let bSpeedX = 1.5;
let bSpeedY = 1.5;
let bAngle = 0;
let isCaptured = false;
let animationFrameId;

function animateButterfly() {
    if (isCaptured) return;
    
    // Occasionally change direction slightly for natural flutter
    if (Math.random() < 0.03) {
        bSpeedX += (Math.random() - 0.5) * 2;
        bSpeedY += (Math.random() - 0.5) * 2;
        
        // Cap speed
        bSpeedX = Math.max(-3, Math.min(3, bSpeedX));
        bSpeedY = Math.max(-3, Math.min(3, bSpeedY));
    }

    bX += bSpeedX;
    bY += bSpeedY;

    // Soft bounce off walls
    if (bX <= 0 || bX >= window.innerWidth - 80) bSpeedX *= -1;
    if (bY <= 0 || bY >= window.innerHeight - 80) bSpeedY *= -1;

    // Calculate rotation angle to face movement direction
    bAngle = Math.atan2(bSpeedY, bSpeedX) * (180 / Math.PI) + 90;

    butterfly.style.left = `${bX}px`;
    butterfly.style.top = `${bY}px`;
    butterfly.style.transform = `rotate(${bAngle}deg)`;

    animationFrameId = requestAnimationFrame(animateButterfly);
}

if (butterfly) {
    animateButterfly();
    
    // Global function to resume after reading message
    window.resumeButterfly = () => {
        isCaptured = false;
        animateButterfly();
    };

    butterfly.addEventListener('click', () => {
        if (isCaptured) return;
        isCaptured = true;
        cancelAnimationFrame(animationFrameId);

        // Pop confetti strictly from butterfly's location!
        const rect = butterfly.getBoundingClientRect();
        const originX = (rect.left + rect.width / 2) / window.innerWidth;
        const originY = (rect.top + rect.height / 2) / window.innerHeight;
        
        confetti({ 
            particleCount: 50, 
            spread: 60, 
            origin: { x: originX, y: originY }, 
            colors: ['#9370DB', '#FFB6C1', '#ffffff'],
            zIndex: 9999
        });

        // The beautiful message modal
        const msg = document.createElement('div');
        msg.style.position = 'fixed';
        msg.style.top = '50%';
        msg.style.left = '50%';
        msg.style.transform = 'translate(-50%, -50%)';
        msg.style.background = '#fff';
        msg.style.padding = '35px';
        msg.style.borderRadius = '15px';
        msg.style.boxShadow = '0 10px 40px rgba(0,0,0,0.3)';
        msg.style.zIndex = '10000';
        msg.style.fontFamily = "'Caveat', cursive";
        msg.style.fontSize = 'clamp(1.5rem, 5vw, 2.2rem)';
        msg.style.textAlign = 'center';
        msg.style.border = '4px solid #9370db';
        msg.style.maxWidth = '90%';
        msg.style.boxSizing = 'border-box';
        msg.innerHTML = "🦋 You caught me!<br><br>\"Just like this butterfly, my heart flutters every single time I think of you, Sulagna. You are the most magical and beautiful part of my world.\" ✨<br><br><button style='margin-top:25px; padding:12px 25px; font-family:Space Grotesk; cursor:pointer; background:#9370db; color:white; border:none; border-radius:10px; font-size:1.2rem; box-shadow: 2px 2px 0px rgba(0,0,0,0.2);' onclick='this.parentElement.remove(); window.resumeButterfly()'>Let it fly away 🌸</button>";
        
        document.body.appendChild(msg);
    });
}

// ==========================================
// MUSIC PLAYER & LOVE TIMER LOGIC
// ==========================================

// Music Player
const musicPlayer = mainApp.querySelector('#music-player');
const bgMusic = mainApp.querySelector('#bg-music');
const vinyl = mainApp.querySelector('.vinyl-record');

if (musicPlayer && bgMusic) {
    musicPlayer.addEventListener('click', () => {
        if (bgMusic.paused) {
            bgMusic.play();
            vinyl.style.animationPlayState = 'running';
        } else {
            bgMusic.pause();
            vinyl.style.animationPlayState = 'paused';
        }
    });
}

// Love Timer (Since May 24, 2026)
const relationshipStart = new Date("2026-05-24T00:00:00+05:30").getTime();

function updateLoveTimer() {
    const now = new Date().getTime();
    const diff = now - relationshipStart;
    
    if (diff < 0) return; // In case date is in future
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);
    
    const lDays = document.getElementById('l-days');
    if (lDays) {
        lDays.innerText = days;
        document.getElementById('l-hours').innerText = hours.toString().padStart(2, '0');
        document.getElementById('l-mins').innerText = mins.toString().padStart(2, '0');
        document.getElementById('l-secs').innerText = secs.toString().padStart(2, '0');
    }
}
setInterval(updateLoveTimer, 1000);
updateLoveTimer();

// ==========================================
// LOVE TIMER EASTER EGG LOGIC
// ==========================================
const barcodeBtn = document.getElementById('barcode-btn');
const loveTimerContainer = document.getElementById('love-timer-container');
let barcodeClicks = 0;

if (barcodeBtn && loveTimerContainer) {
    barcodeBtn.addEventListener('click', () => {
        barcodeClicks++;
        
        // Slight bounce effect to show it's clickable
        barcodeBtn.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(1.1)' },
            { transform: 'scale(1)' }
        ], { duration: 200 });

        if (barcodeClicks === 3) {
            barcodeClicks = 0; // reset
            loveTimerContainer.classList.remove('hidden');
            
            // Cute reveal animation
            loveTimerContainer.animate([
                { transform: 'scale(0.8) translateY(-30px)', opacity: 0 },
                { transform: 'scale(1) translateY(0)', opacity: 1 }
            ], { duration: 600, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
            
            // Scroll to show the timer
            loveTimerContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Pop some romantic confetti
            confetti({ 
                particleCount: 60, 
                spread: 70, 
                origin: { y: 0.8 }, 
                colors: ['#ffb6c1', '#e74c3c', '#ffffff'],
                zIndex: 9999
            });
        }
    });
}

// ==========================================
// LOCAL DEVELOPMENT TOGGLE
// ==========================================
// We show this if it's NOT the production vercel link. This covers local dev environments (Live Server, file://, localhost, network IPs)
if (!window.location.hostname.includes('vercel.app')) {
    const devPanel = document.createElement('div');
    devPanel.style.position = 'fixed';
    devPanel.style.top = '10px';
    devPanel.style.left = '10px';
    devPanel.style.zIndex = '9999999';
    devPanel.style.background = 'rgba(0,0,0,0.8)';
    devPanel.style.padding = '10px';
    devPanel.style.borderRadius = '8px';
    devPanel.style.fontFamily = "'Space Grotesk', sans-serif";
    devPanel.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';
    
    const toggleBtn = document.createElement('button');
    toggleBtn.innerText = '🛠️ Dev: Bypass Lock Screen';
    toggleBtn.style.padding = '8px 12px';
    toggleBtn.style.cursor = 'pointer';
    toggleBtn.style.background = '#e74c3c';
    toggleBtn.style.color = 'white';
    toggleBtn.style.border = 'none';
    toggleBtn.style.borderRadius = '5px';
    toggleBtn.style.fontWeight = 'bold';
    
    let isAppVisible = false;
    toggleBtn.addEventListener('click', () => {
        isAppVisible = !isAppVisible;
        if (isAppVisible) {
            if(countdownScreen) countdownScreen.style.display = 'none';
            mainParent.appendChild(mainApp);
            mainApp.classList.remove('hidden');
            toggleBtn.innerText = '🛠️ Dev: Show Lock Screen';
            toggleBtn.style.background = '#2ecc71';
        } else {
            mainApp.remove();
            if(countdownScreen) countdownScreen.style.display = 'flex';
            toggleBtn.innerText = '🛠️ Dev: Bypass Lock Screen';
            toggleBtn.style.background = '#e74c3c';
        }
    });
    
    devPanel.appendChild(toggleBtn);
    document.body.appendChild(devPanel);
}

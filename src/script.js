const player = document.getElementById('player');
const container = document.getElementById('game-container');
const scoreDisplay = document.getElementById('score');
const msgOverlay = document.getElementById('msg-overlay');

// --- 1. SAVE & LOAD SYSTEM ---
let score = parseInt(localStorage.getItem('pahalaTerumpul')) || 0;
scoreDisplay.innerText = score;

function simpanPahala() {
    localStorage.setItem('pahalaTerumpul', score);
}

function resetGame() {
    if(confirm("Padam semua rekod pahala?")) {
        score = 0;
        simpanPahala();
        scoreDisplay.innerText = score;
    }
}

// --- 2. SOUND SYSTEM ---
function playSound(isPositive) {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (isPositive) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, audioCtx.currentTime); 
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1);
    } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, audioCtx.currentTime);
    }

    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
}

// --- 3. KAWALAN ---
let playerX = window.innerWidth / 2;
document.addEventListener('mousemove', (e) => {
    playerX = e.clientX;
    movePlayer();
});

document.addEventListener('keydown', (e) => {
    if (e.key === "ArrowLeft") playerX -= 50;
    if (e.key === "ArrowRight") playerX += 50;
    movePlayer();
});

function movePlayer() {
    if (playerX < 40) playerX = 40;
    if (playerX > window.innerWidth - 40) playerX = window.innerWidth - 40;
    player.style.left = playerX + 'px';
}

// --- 4. WAKTU SOLAT (SLOW-MO) ---
let isWaktuSolat = false;
function triggerWaktuSolat() {
    isWaktuSolat = true;
    container.classList.add('waktu-solat');
    msgOverlay.innerText = "WAKTU SOLAT: PAHALA BERGANDA!";
    msgOverlay.style.display = "block";

    setTimeout(() => {
        isWaktuSolat = false;
        container.classList.remove('waktu-solat');
        msgOverlay.style.display = "none";
    }, 8000); 
}

// --- 5. ITEM MANAGEMENT ---
function createItem() {
    const item = document.createElement('div');
    item.classList.add('item');
    if (isWaktuSolat) item.classList.add('glow');

    const elements = [
        { icon: '🕌', pts: 10 },
        { icon: '📖', pts: 15 },
        { icon: '💰', pts: 20 },
        { icon: '🤝', pts: 10 },
        { icon: '📿', pts: 15 },
        { icon: '🌙', pts: 5 },
        { icon: '🤲', pts: 10 },
        { icon: '👴', pts: 20 },
        { icon: '☁️', pts: -5 }
    ];

    const pick = elements[Math.floor(Math.random() * elements.length)];
    item.innerHTML = pick.icon;
    item.style.left = Math.random() * (window.innerWidth - 60) + 'px';
    item.style.top = '-70px';
    container.appendChild(item);

    let baseSpeed = 4 + (score / 500); // Kelajuan meningkat ikut progres
    let speed = isWaktuSolat ? baseSpeed * 0.5 : baseSpeed;

    let fall = setInterval(() => {
        let top = parseInt(item.style.top);
        if (top > window.innerHeight) {
            clearInterval(fall);
            item.remove();
        } else {
            item.style.top = (top + speed) + 'px';
        }

        if (checkHit(player, item)) {
            let bonus = (isWaktuSolat && pick.pts > 0) ? pick.pts * 2 : pick.pts;
            score += bonus;
            if (score < 0) score = 0;
            
            scoreDisplay.innerText = score;
            simpanPahala(); // Auto-save ke localStorage
            playSound(pick.pts > 0);

            player.style.transform = 'translateX(-50%) scale(1.2)';
            setTimeout(() => player.style.transform = 'translateX(-50%) scale(1)', 100);

            clearInterval(fall);
            item.remove();
        }
    }, 20);
}

function checkHit(p, i) {
    let pR = p.getBoundingClientRect();
    let iR = i.getBoundingClientRect();
    return !(pR.right < iR.left || pR.left > iR.right || pR.bottom < iR.top || pR.top > iR.bottom);
}

// Run Loops
setInterval(createItem, 1000);
setInterval(() => { if(!isWaktuSolat) triggerWaktuSolat(); }, 25000);

window.addEventListener('resize', () => {
    playerX = window.innerWidth / 2;
    movePlayer();
});
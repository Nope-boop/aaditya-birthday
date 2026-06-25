// --- IMPORT FIREBASE (Using CDN for static GitHub Pages compatibility) ---
// Note: You must replace the firebaseConfig object below with your own from the Firebase Console.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, push, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

c// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBAF-ND3f-D3X5OhB6D-Yru1bjpe76nPEE",
  authDomain: "aaditya-birthday.firebaseapp.com",
  databaseURL: "https://aaditya-birthday-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "aaditya-birthday",
  storageBucket: "aaditya-birthday.firebasestorage.app",
  messagingSenderId: "976917530902",
  appId: "1:976917530902:web:6c2b44aa5fc119cbad2837",
  measurementId: "G-SE5YZKQF18"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const messagesRef = ref(db, 'birthday_wishes');

// --- 1. START SCREEN & AUDIO ---
const startBtn = document.getElementById('start-btn');
const startScreen = document.getElementById('start-screen');
const bgMusic = document.getElementById('bg-music');

startBtn.addEventListener('click', () => {
    startScreen.style.opacity = '0';
    setTimeout(() => { startScreen.style.display = 'none'; }, 500);
    bgMusic.play();
    
    // Initial Confetti on load
    confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
});

// --- 2. BALLOONS ON SCROLL TO SECTION 2 ---
const section2 = document.getElementById('section2');
let balloonsReleased = false;

const observer = new IntersectionObserver((entries) => {
    if (entries.isIntersecting && !balloonsReleased) {
        releaseBalloons();
        balloonsReleased = true; // Only do it once
    }
}, { threshold: 0.3 });

observer.observe(section2);

function releaseBalloons() {
    const colors = ['#e94560', '#0f3460', '#f9a826', '#4caf50', '#9c27b0'];
    for (let i = 0; i < 15; i++) {
        const balloon = document.createElement('div');
        balloon.classList.add('balloon');
        balloon.style.left = Math.random() * 90 + 'vw';
        balloon.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        balloon.style.animationDuration = (Math.random() * 3 + 4) + 's'; // 4 to 7 seconds
        document.body.appendChild(balloon);
        
        // Clean up DOM after animation
        setTimeout(() => { balloon.remove(); }, 7000); 
    }
}

// --- 3. COUNTDOWN TO JULY 1st ---
// Target: July 1st of the current year (Aaditya born 2008). 
let targetDate = new Date(`July 1, ${new Date().getFullYear()} 00:00:00`).getTime();
let countdownFinished = false;

const timerInterval = setInterval(() => {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
        document.getElementById("days").innerText = "00";
        document.getElementById("hours").innerText = "00";
        document.getElementById("minutes").innerText = "00";
        document.getElementById("seconds").innerText = "00";
        
        if(!countdownFinished) {
            confetti({ particleCount: 300, spread: 120, origin: { y: 0.3 } });
            countdownFinished = true;
            clearInterval(timerInterval);
        }
        return;
    }

    document.getElementById("days").innerText = Math.floor(distance / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
    document.getElementById("hours").innerText = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0');
    document.getElementById("minutes").innerText = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
    document.getElementById("seconds").innerText = Math.floor((distance % (1000 * 60)) / 1000).toString().padStart(2, '0');
}, 1000);

// --- 4. FIREBASE REAL-TIME MESSAGES ---
const form = document.getElementById('message-form');
const messagesContainer = document.getElementById('messages-container');

// Submit message to Firebase
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('sender-name').value;
    const message = document.getElementById('sender-message').value;

    push(messagesRef, {
        name: name,
        message: message,
        timestamp: Date.now()
    }).then(() => {
        form.reset();
        alert("Wish sent successfully!");
    });
});

// Listen for messages in real-time
onValue(messagesRef, (snapshot) => {
    messagesContainer.innerHTML = ''; // Clear container
    const data = snapshot.val();
    
    if (data) {
        // Convert object to array, sort by newest first
        const messagesArray = Object.values(data).sort((a, b) => b.timestamp - a.timestamp);
        
        messagesArray.forEach(msg => {
            const card = document.createElement('div');
            card.classList.add('message-card');
            card.innerHTML = `<h4>${msg.name}</h4><p>${msg.message}</p>`;
            messagesContainer.appendChild(card);
        });
    } else {
        messagesContainer.innerHTML = '<p>No wishes yet. Be the first!</p>';
    }
});
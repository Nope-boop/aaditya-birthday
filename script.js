// --- 1. Audio Setup ---
const audio = document.getElementById('bday-audio');
const startBtn = document.getElementById('start-btn');

startBtn.addEventListener('click', () => {
    audio.play();
    startBtn.style.display = 'none'; // Hide button after clicking
});

// --- 2. Countdown & Confetti Logic ---
// Automatically targets July 1st of the current year
const currentYear = new Date().getFullYear();
let bdayDate = new Date(`July 1, ${currentYear} 00:00:00`).getTime();

// If July 1st has already passed this year, count down to next year
if (new Date().getTime() > bdayDate) {
    bdayDate = new Date(`July 1, ${currentYear + 1} 00:00:00`).getTime();
}

let confettiFired = false;

const timerInterval = setInterval(() => {
    const now = new Date().getTime();
    const distance = bdayDate - now;

    // If countdown hits zero
    if (distance <= 0) {
        clearInterval(timerInterval);
        document.getElementById('days').innerText = "00";
        document.getElementById('hours').innerText = "00";
        document.getElementById('minutes').innerText = "00";
        document.getElementById('seconds').innerText = "00";
        
        if (!confettiFired) {
            fireConfetti();
            confettiFired = true;
        }
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    // Format with leading zeros
    document.getElementById('days').innerText = days.toString().padStart(2, '0');
    document.getElementById('hours').innerText = hours.toString().padStart(2, '0');
    document.getElementById('minutes').innerText = minutes.toString().padStart(2, '0');
    document.getElementById('seconds').innerText = seconds.toString().padStart(2, '0');
}, 1000);

function fireConfetti() {
    const duration = 15 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 999 };

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) { return clearInterval(interval); }
        const particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: Math.random(), y: Math.random() - 0.2 } }));
    }, 250);
}

// --- 3. Instant Message Board Logic ---
const form = document.getElementById('message-form');
const messagesContainer = document.getElementById('messages-container');

// Load saved messages from browser memory, or use a default if it's empty
let messages = JSON.parse(localStorage.getItem('aadityaMessages')) || [
    { name: "Best Friend", text: "Happy 18th Aaditya! Have a great one!" }
];

const renderMessages = () => {
    messagesContainer.innerHTML = '';
    // Reverse array to show newest at the top
    [...messages].reverse().forEach(msg => {
        const div = document.createElement('div');
        div.className = 'msg-card';
        div.innerHTML = `<strong>${msg.name}</strong><span>${msg.text}</span>`;
        messagesContainer.appendChild(div);
    });
};

form.addEventListener('submit', (e) => {
    e.preventDefault(); 
    
    const name = document.getElementById('sender-name').value;
    const text = document.getElementById('sender-msg').value;

    // Add new message to array
    messages.push({ name, text });
    
    // Save the updated array directly to the browser's local storage
    localStorage.setItem('aadityaMessages', JSON.stringify(messages));
    
    // Update the screen and clear the form
    renderMessages();
    form.reset();
    
    // Smooth scroll back up to Section 3
    document.getElementById('section3').scrollIntoView({ behavior: 'smooth' });
});

// Render messages immediately when the page loads
renderMessages();

/* Paste this at the very bottom of your JS file */
window.onload = function() {
    let duration = 3 * 1000;
    let end = Date.now() + duration;

    (function frame() {
        confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff'] });
        confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff'] });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());

    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            let balloons = document.querySelectorAll('.balloon');
            balloons.forEach(balloon => balloon.classList.add('fly-away'));
        }
    });
};

// 1. Paste YOUR Firebase Config here
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
    projectId: "YOUR_PROJECT",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// 2. Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// 3. Select HTML Elements
const messagesContainer = document.getElementById('messages-container');
const senderNameInput = document.getElementById('sender-name');
const messageTextInput = document.getElementById('message-text');
const submitBtn = document.getElementById('submit-msg');

// 4. Function to save a new message to the database
submitBtn.addEventListener('click', function() {
    const name = senderNameInput.value.trim();
    const message = messageTextInput.value.trim();

    if (name !== "" && message !== "") {
        // Push the new message to a "messages" list in Firebase
        db.ref('messages').push({
            name: name,
            message: message,
            timestamp: Date.now()
        });

        // Clear the inputs
        senderNameInput.value = "";
        messageTextInput.value = "";
    } else {
        alert("Please fill out both your name and the message!");
    }
});

// 5. Function to listen for new messages and display them live
db.ref('messages').on('child_added', function(snapshot) {
    const data = snapshot.val();
    
    // Create a new div for the message
    const msgElement = document.createElement('div');
    msgElement.style.background = "#f9f9f9";
    msgElement.style.padding = "10px";
    msgElement.style.margin = "5px 0";
    msgElement.style.borderRadius = "5px";

    // Format how the message looks
    msgElement.innerHTML = `<strong>${data.name}</strong>: ${data.message}`;
    
    // Add it to the container and scroll to the bottom
    messagesContainer.appendChild(msgElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
});
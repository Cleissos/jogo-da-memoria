const images = [
    "img/galo-1.jpg",
    "img/ovelha-1.jpg",
    "img/pintinho-1.jpg",
    "img/porco-1.jpg",
    "img/urso-1.jpg",
    "img/lobo-1.jpg",
    "img/leao-1.jpg",
    "img/vaca-1.jpg",
    "img/golfinho-1.jpg",
    "img/gato-1.jpg"
];

const board = document.getElementById("gameBoard");
const timeEl = document.getElementById("time");
const triesEl = document.getElementById("tries");
const levelSelect = document.getElementById("level");
const startBtn = document.getElementById("start");

// Vitória
const modal = document.getElementById("victoryModal");
const finalTimeEl = document.getElementById("finalTime");
const finalTriesEl = document.getElementById("finalTries");
const playAgainBtn = document.getElementById("playAgain");
// Fim vitória

// Sons
const soundFlip = new Audio("sounds/flipcard.mp3");
const soundMatch = new Audio("sounds/sorriso-resplande.mp3");
soundMatch.loop = true;
const soundError = new Audio("sounds/error.mp3");
const soundSuccess = new Audio("sounds/success.mp3");

let firstCard = null;
let secondCard = null;
let lock = false;
let tries = 0;
let time = 0;
let timer;
let totalMatches = 0;

const levels = {
    easy: 5,
    medium: 8,
    hard: 10
};

startBtn.addEventListener("click", startGame);

playAgainBtn.addEventListener("click", () => {
    modal.style.display = "none";
    startGame();
});

function startGame() {

    // Ao clicar em Iniciar, o navegador libera o áudio
    soundMatch.play().catch(error => {
        console.log("O autoplay foi bloqueado, mas tocará na próxima interação.");
    });

    board.innerHTML = "";
    resetGame();

    const level = levelSelect.value;
    const pairs = levels[level];
    const totalCards = pairs * 2;

    // Lógica para calcular colunas para tentar manter 3 linhas
    // Math.ceil garante que todas as cartas caibam
    const columns = Math.ceil(totalCards / 4);
    board.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;

    let selectedImages = images.slice(0, pairs);
    let cards = [...selectedImages, ...selectedImages];
    cards.sort(() => Math.random() - 0.5);

    cards.forEach(img => createCard(img));
    startTimer();
}

function createCard(img) {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
        <div class="face front"></div>
        <div class="face back" style="background-image:url('${img}')"></div>
    `;

    card.addEventListener("click", () => flipCard(card));
    board.appendChild(card);
}

function flipCard(card) {
    if (lock || card === firstCard || card.classList.contains("flip")) return;

    soundFlip.play();
    card.classList.add("flip");

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;
    tries++;
    triesEl.textContent = tries;
    checkMatch();
}

function checkMatch() {
    lock = true;

    const img1 = firstCard.querySelector(".back").style.backgroundImage;
    const img2 = secondCard.querySelector(".back").style.backgroundImage;

    if (img1 === img2) {
        // soundMatch.play();
        soundSuccess.play();
        totalMatches++;
        resetTurn();

        if (totalMatches === board.children.length / 2) {
            clearInterval(timer);
            showVictory();
            soundMatch.pause();
        }
    } else {
        soundError.play();
        setTimeout(() => {
            firstCard.classList.remove("flip");
            secondCard.classList.remove("flip");
            resetTurn();
        }, 800);
    }
}

// Método da vitória
function showVictory() {
    // 1. Para a música de fundo corretamente
    soundMatch.pause();
    soundMatch.currentTime = 0;

    // 2. Preenche os dados
    finalTimeEl.textContent = time;
    finalTriesEl.textContent = tries;
    
    // 3. Mostra o modal (forçando o estilo flex)
    modal.style.setProperty("display", "flex", "important");

    // 4. Dispara os confetes (com verificação de segurança)
    if (typeof confetti === "function") {
        const duration = 5 * 1000;
        const animationEnd = Date.now() + duration;
        
        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);
            const particleCount = 50 * (timeLeft / duration);
            
            confetti({
                particleCount,
                startVelocity: 30,
                spread: 360,
                origin: { x: Math.random(), y: Math.random() - 0.2 }
            });
        }, 250);
    } else {
        console.warn("Biblioteca de confetes não carregada, mas o modal abriu!");
    }
}
// Fim método da vitória

function resetTurn() {
    [firstCard, secondCard, lock] = [null, null, false];
}

function startTimer() {
    timer = setInterval(() => {
        time++;
        timeEl.textContent = time;
    }, 1000);
}

function resetGame() {
    clearInterval(timer);
    tries = 0;
    time = 0;
    totalMatches = 0;
    triesEl.textContent = 0;
    timeEl.textContent = 0;
}


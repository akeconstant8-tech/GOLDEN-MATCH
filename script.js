const SYMBOLS = ['🍎','🍌','🍇','🍓','🍒','🥝','🍍','🥥'];

const boardEl = document.getElementById('board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const restartBtn = document.getElementById('restart');
const overlay = document.getElementById('overlay');
const finalMoves = document.getElementById('finalMoves');
const finalTime = document.getElementById('finalTime');
const playAgainBtn = document.getElementById('playAgain');

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let timerInterval = null;
let seconds = 0;
let timerStarted = false;

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function startTimer() {
  timerStarted = true;
  timerInterval = setInterval(() => {
    seconds++;
    timerEl.textContent = seconds;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function createBoard() {
  boardEl.innerHTML = '';
  const deck = shuffle([...SYMBOLS, ...SYMBOLS]);

  deck.forEach(symbol => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.symbol = symbol;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">?</div>
        <div class="card-back">${symbol}</div>
      </div>
    `;
    card.addEventListener('click', () => flipCard(card));
    boardEl.appendChild(card);
  });
}

function flipCard(card) {
  if (lockBoard || card === firstCard || card.classList.contains('matched') || card.classList.contains('flipped')) return;

  if (!timerStarted) startTimer();

  card.classList.add('flipped');

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves++;
  movesEl.textContent = moves;
  checkMatch();
}

function checkMatch() {
  const match = firstCard.dataset.symbol === secondCard.dataset.symbol;
  if (match) {
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');
    matchedPairs++;
    resetTurn();
    if (matchedPairs === SYMBOLS.length) endGame();
  } else {
    lockBoard = true;
    setTimeout(() => {
      firstCard.classList.remove('flipped');
      secondCard.classList.remove('flipped');
      resetTurn();
    }, 900);
  }
}

function resetTurn() {
  [firstCard, secondCard, lockBoard] = [null, null, false];
}

function endGame() {
  stopTimer();
  finalMoves.textContent = moves;
  finalTime.textContent = seconds;
  setTimeout(() => overlay.classList.remove('hidden'), 400);
}

function restart() {
  stopTimer();
  firstCard = secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  seconds = 0;
  timerStarted = false;
  movesEl.textContent = 0;
  timerEl.textContent = 0;
  overlay.classList.add('hidden');
  createBoard();
}

restartBtn.addEventListener('click', restart);
playAgainBtn.addEventListener('click', restart);

createBoard();
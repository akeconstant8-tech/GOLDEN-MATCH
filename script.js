// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
  symbols: ['🍎', '🍌', '🍇', '🍓', '🍒', '🥝', '🍍', '🥥'],
  matchDelay: 900,
};

// ============================================
// DOM REFS
// ============================================
const boardEl = document.getElementById('board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const restartBtn = document.getElementById('restart');
const overlay = document.getElementById('overlay');
const finalMoves = document.getElementById('finalMoves');
const finalTime = document.getElementById('finalTime');
const playAgainBtn = document.getElementById('playAgain');
const pairsEl = document.getElementById('pairs');

// ============================================
// STATE
// ============================================
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let timerInterval = null;
let seconds = 0;
let timerStarted = false;
let isGameOver = false;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Mélange un tableau (Fisher-Yates)
 * @param {Array} arr - Tableau à mélanger
 * @returns {Array} Nouveau tableau mélangé
 */
function shuffle(arr) {
  const array = [...arr];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Formate le temps en MM:SS
 * @param {number} seconds - Secondes à formater
 * @returns {string} Temps formaté
 */
function formatTime(seconds) {
  if (seconds < 60) return seconds.toString();
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Calcule le score basé sur le nombre de coups
 * @param {number} moves - Nombre de coups effectués
 * @param {number} totalPairs - Nombre total de paires
 * @returns {Object} Score avec emoji, message et étoiles
 */
function calculateScore(moves, totalPairs) {
  const maxMoves = totalPairs * 3;
  if (moves <= maxMoves * 0.4) return { emoji: '🏆', text: 'Parfait !', stars: 5 };
  if (moves <= maxMoves * 0.6) return { emoji: '🌟', text: 'Excellent !', stars: 4 };
  if (moves <= maxMoves * 0.8) return { emoji: '👏', text: 'Bien joué !', stars: 3 };
  if (moves <= maxMoves) return { emoji: '💪', text: 'Pas mal !', stars: 2 };
  return { emoji: '🤔', text: 'Continuez à vous améliorer', stars: 1 };
}

// ============================================
// TIMER
// ============================================

/**
 * Démarre le timer
 */
function startTimer() {
  if (timerStarted) return;
  timerStarted = true;
  timerInterval = setInterval(() => {
    seconds++;
    timerEl.textContent = formatTime(seconds);
  }, 1000);
}

/**
 * Arrête le timer
 */
function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerStarted = false;
}

/**
 * Réinitialise le timer
 */
function resetTimer() {
  stopTimer();
  seconds = 0;
  timerEl.textContent = '0';
  timerStarted = false;
}

// ============================================
// BOARD
// ============================================

/**
 * Crée le plateau de jeu
 */
function createBoard() {
  // Reset de l'état
  boardEl.innerHTML = '';
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  isGameOver = false;
  
  // Reset UI
  movesEl.textContent = '0';
  timerEl.textContent = '0';
  if (pairsEl) pairsEl.textContent = '0';
  
  // Reset timer
  resetTimer();
  
  // Créer le deck mélangé
  const deck = shuffle([...CONFIG.symbols, ...CONFIG.symbols]);

  deck.forEach((symbol, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.symbol = symbol;
    card.dataset.index = index;
    
    // Accessibilité
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `Carte ${index + 1}`);
    
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front" aria-hidden="true">?</div>
        <div class="card-back" aria-hidden="true">${symbol}</div>
      </div>
    `;
    
    // Événements
    card.addEventListener('click', () => flipCard(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipCard(card);
      }
    });
    
    boardEl.appendChild(card);
  });
}

// ============================================
// CARD INTERACTIONS
// ============================================

/**
 * Retourne une carte
 * @param {HTMLElement} card - La carte à retourner
 */
function flipCard(card) {
  // Vérifications avant de retourner
  if (lockBoard || isGameOver || 
      card === firstCard || 
      card.classList.contains('matched') || 
      card.classList.contains('flipped')) {
    return;
  }

  // Démarrer le timer au premier clic
  if (!timerStarted) startTimer();

  // Retourner la carte
  card.classList.add('flipped');

  // Première carte sélectionnée
  if (!firstCard) {
    firstCard = card;
    return;
  }

  // Deuxième carte sélectionnée
  secondCard = card;
  moves++;
  movesEl.textContent = moves;
  checkMatch();
}

/**
 * Vérifie si les deux cartes correspondent
 */
function checkMatch() {
  const match = firstCard.dataset.symbol === secondCard.dataset.symbol;
  
  if (match) {
    handleMatch();
  } else {
    handleMismatch();
  }
}

/**
 * Gère une correspondance réussie
 */
function handleMatch() {
  firstCard.classList.add('matched');
  secondCard.classList.add('matched');
  
  matchedPairs++;
  if (pairsEl) pairsEl.textContent = matchedPairs;
  
  resetTurn();
  
  if (matchedPairs === CONFIG.symbols.length) {
    endGame();
  }
}

/**
 * Gère une correspondance échouée
 */
function handleMismatch() {
  lockBoard = true;
  
  // Ajouter la classe d'erreur pour l'animation
  firstCard.classList.add('error');
  secondCard.classList.add('error');
  
  setTimeout(() => {
    firstCard.classList.remove('flipped', 'error');
    secondCard.classList.remove('flipped', 'error');
    resetTurn();
  }, CONFIG.matchDelay);
}

/**
 * Réinitialise le tour
 */
function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

// ============================================
// GAME END
// ============================================

/**
 * Termine la partie
 */
function endGame() {
  isGameOver = true;
  stopTimer();
  
  // Afficher les statistiques finales
  finalMoves.textContent = moves;
  finalTime.textContent = formatTime(seconds);
  
  // Calculer et afficher le score
  const score = calculateScore(moves, CONFIG.symbols.length);
  const modalEmoji = document.getElementById('modalEmoji');
  const modalTitle = document.querySelector('.modal h2');
  const finalScore = document.getElementById('finalScore');
  
  if (modalEmoji) modalEmoji.textContent = score.emoji;
  if (modalTitle) modalTitle.textContent = `Bravo ! ${score.text}`;
  if (finalScore) finalScore.textContent = '⭐'.repeat(score.stars);
  
  // Afficher la modal avec un délai
  setTimeout(() => {
    overlay.classList.remove('hidden');
    // Confettis optionnels
    if (typeof confetti !== 'undefined' && score.stars >= 4) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, 400);
}

// ============================================
// RESTART
// ============================================

/**
 * Redémarre la partie
 */
function restart() {
  stopTimer();
  overlay.classList.add('hidden');
  createBoard();
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

document.addEventListener('keydown', (e) => {
  // R pour restart
  if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    restart();
  }
  
  // Space pour rejouer (depuis la modal)
  if (e.key === ' ' && !overlay.classList.contains('hidden')) {
    e.preventDefault();
    restart();
  }
  
  // Escape pour fermer la modal (si nécessaire)
  if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
    // Optionnel: fermer sans restart
    // overlay.classList.add('hidden');
  }
});

// ============================================
// EVENT LISTENERS
// ============================================

restartBtn.addEventListener('click', restart);
playAgainBtn.addEventListener('click', restart);

// ============================================
// INIT
// ============================================

/**
 * Initialise le jeu
 */
function init() {
  // Vérification des dépendances
  const elements = ['board', 'moves', 'timer', 'restart', 'overlay'];
  const missing = elements.filter(id => !document.getElementById(id));
  
  if (missing.length) {
    console.error('❌ Éléments manquants:', missing.join(', '));
    return;
  }
  
  createBoard();
  console.log('🎮 Golden Match initialized successfully');
  console.log(`📊 ${CONFIG.symbols.length} pairs à trouver`);
}

// Démarrer l'application
init();

// ============================================
// SERVICE WORKER READY (PWA)
// ============================================

if ('serviceWorker' in navigator) {
  // Pour une future implémentation PWA
  console.log('📱 Service Worker supporté');
}

// ============================================
// EXPORT (si module)
// ============================================

// Si vous utilisez des modules ES6, décommentez :
// export { init, restart, createBoard };

// ============================================
// DEBUG (optionnel)
// ============================================

// Afficher les commandes dans la console
console.log('⌨️ Raccourcis:');
console.log('  - R: Recommencer');
console.log('  - Space: Rejouer (depuis la modal)');
// ============================================
// GAME VARIABLES
// ============================================

// Get references to HTML elements
const road = document.getElementById('road');
const playerCar = document.getElementById('player-car');
const scoreDisplay = document.getElementById('score');
const finalScoreDisplay = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over');
const restartBtn = document.getElementById('restart-btn');

// Game state variables
let score = 0;
let gameSpeed = 5; // How fast enemy cars move down
let enemyCarSpeed = 5;
let spawnInterval = 2000; // Time between enemy car spawns (milliseconds)
let gameRunning = true;
let animationId;
let spawnTimerId;

// Player car position
let playerX = 225; // Starting X position (centered)
const roadWidth = 500; // Road width
const carWidth = 50; // Player car width
const moveDistance = 15; // How much the car moves per key press

// Enemy cars array
let enemyCars = [];

// ============================================
// KEYBOARD CONTROLS
// ============================================

// Track which keys are currently pressed
const keys = {
    ArrowLeft: false,
    ArrowRight: false
};

// Listen for key presses
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); // Prevent page scrolling
        keys[e.key] = true;
    }
});

// Listen for key releases
document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        keys[e.key] = false;
    }
});

// ============================================
// PLAYER CAR MOVEMENT
// ============================================

function movePlayer() {
    // Move left
    if (keys.ArrowLeft && playerX > 0) {
        playerX -= moveDistance;
    }
    
    // Move right
    if (keys.ArrowRight && playerX < roadWidth - carWidth) {
        playerX += moveDistance;
    }
    
    // Update player car position on screen
    playerCar.style.left = playerX + 'px';
}

// ============================================
// ENEMY CAR CREATION
// ============================================

function createEnemyCar() {
    // Create a new enemy car div element
    const enemyCar = document.createElement('div');
    enemyCar.classList.add('car', 'enemy-car');
    
    // Random horizontal position
    const randomX = Math.floor(Math.random() * (roadWidth - carWidth));
    enemyCar.style.left = randomX + 'px';
    enemyCar.style.top = '-100px'; // Start above the visible road
    
    // Add to the road
    road.appendChild(enemyCar);
    
    // Store enemy car data
    enemyCars.push({
        element: enemyCar,
        x: randomX,
        y: -100
    });
}

// ============================================
// ENEMY CAR MOVEMENT
// ============================================

function moveEnemyCars() {
    // Loop through all enemy cars
    for (let i = enemyCars.length - 1; i >= 0; i--) {
        const enemy = enemyCars[i];
        
        // Move car down
        enemy.y += enemyCarSpeed;
        enemy.element.style.top = enemy.y + 'px';
        
        // Remove car if it goes off screen
        if (enemy.y > 600) {
            enemy.element.remove();
            enemyCars.splice(i, 1);
            
            // Increase score when enemy passes
            score += 10;
            scoreDisplay.textContent = score;
            
            // Increase difficulty gradually
            if (score % 100 === 0) {
                enemyCarSpeed += 0.5;
                if (spawnInterval > 800) {
                    spawnInterval -= 100;
                    resetSpawnTimer();
                }
            }
        }
    }
}

// ============================================
// COLLISION DETECTION
// ============================================

function checkCollision() {
    const playerRect = {
        left: playerX,
        right: playerX + carWidth,
        top: 600 - 50 - 80, // Road height - bottom position - car height
        bottom: 600 - 50
    };
    
    // Check collision with each enemy car
    for (let enemy of enemyCars) {
        const enemyRect = {
            left: enemy.x,
            right: enemy.x + carWidth,
            top: enemy.y,
            bottom: enemy.y + 80 // Enemy car height
        };
        
        // Check if rectangles overlap
        if (playerRect.left < enemyRect.right &&
            playerRect.right > enemyRect.left &&
            playerRect.top < enemyRect.bottom &&
            playerRect.bottom > enemyRect.top) {
            
            // Collision detected!
            gameOver();
            return true;
        }
    }
    
    return false;
}

// ============================================
// GAME LOOP
// ============================================

function gameLoop() {
    if (!gameRunning) return;
    
    // Update player position
    movePlayer();
    
    // Update enemy positions
    moveEnemyCars();
    
    // Check for collisions
    checkCollision();
    
    // Continue the game loop
    animationId = requestAnimationFrame(gameLoop);
}

// ============================================
// SPAWN ENEMY CARS
// ============================================

function startSpawning() {
    spawnTimerId = setInterval(createEnemyCar, spawnInterval);
}

function resetSpawnTimer() {
    clearInterval(spawnTimerId);
    startSpawning();
}

// ============================================
// GAME OVER
// ============================================

function gameOver() {
    gameRunning = false;
    
    // Stop the game loop
    cancelAnimationFrame(animationId);
    clearInterval(spawnTimerId);
    
    // Show final score
    finalScoreDisplay.textContent = score;
    
    // Display game over screen
    gameOverScreen.classList.remove('hidden');
}

// ============================================
// RESTART GAME
// ============================================

function restartGame() {
    // Reset game state
    score = 0;
    enemyCarSpeed = 5;
    spawnInterval = 2000;
    gameRunning = true;
    
    // Reset player position
    playerX = 225;
    playerCar.style.left = playerX + 'px';
    
    // Clear enemy cars
    enemyCars.forEach(enemy => enemy.element.remove());
    enemyCars = [];
    
    // Update score display
    scoreDisplay.textContent = score;
    
    // Hide game over screen
    gameOverScreen.classList.add('hidden');
    
    // Restart game loop and spawning
    startSpawning();
    gameLoop();
}

// ============================================
// EVENT LISTENERS
// ============================================

restartBtn.addEventListener('click', restartGame);

// ============================================
// START THE GAME
// ============================================

// Initialize the game when page loads
startSpawning();
gameLoop();

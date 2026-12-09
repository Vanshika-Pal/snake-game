const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");

//Snake position
let snake = [
    { x: 200, y: 200 },
    { x: 180, y: 200 },
    { x: 160, y: 200 }
];

// Movement Direction
let dx = 20;
let dy = 0;

let score = 0;

let gameOver = 0;
let gameInterval;

// Generate random food
let food = {};

function generateFood() {

    let newFood;

    do {
        newFood = {
            x: Math.floor(Math.random() * 20) * 20,
            y: Math.floor(Math.random() * 20) * 20
        };
    } while (
        snake.some(part => part.x === newFood.x && part.y === newFood.y)
    );

    food = newFood;
    console.log("New food position:", food);
}

//Draw the snake
function drawSnake() {
    ctx.clearRect(0, 0, 400, 400);
    snake.forEach((part, index) => {
         ctx.fillStyle = index === 0 ? "#7CFC00" : "#32CD32";
        ctx.fillRect(part.x, part.y, 20, 20);
    });
}

// Draw food
function drawFood() {
    ctx.fillStyle = "red";
    ctx.fillRect(food.x, food.y,20 ,20);
}

//Draw everything
function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSnake();
    drawFood();
}

function endGame() {
    if (gameOver) return;

    gameOver = true;

    clearInterval(gameInterval);

    // Mobile Vibration
    if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);

        // Game over sound
        try {
            const audio = new AudioContext();
            const oscillator = audio.createOscillator();

            oscillator.type = "square";
            oscillator.frequency.value = 200;
            
            oscillator.connect(audio.destination);
            oscillator.start();
            oscillator.stop(audio.currentTime + 0.3);
        }
        catch (error) {
            console.log("Sound not supported");
        }

        drawGame();
    }

    // Dark overlay
    ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Center alignment
    const centerX = canvas.width / 2;
    ctx.textAline = "left";
    ctx.textBaseline = "middle";

    //Game Over Text
    ctx.font = "bold 36px Arial";
    ctx.fillStyle = "#ff4444";

    let text = "GAME OVER";
    let textWidth = ctx.measureText(text).width;

    ctx.fillText(text, centerX - textWidth / 2, 160);

    // Final Score
    ctx.font = "bold 25px Arial";
    ctx.fillStyle = "white";

    text = "Score: " + score;
    textWidth = ctx.measureText(text).width;

    ctx.fillText(text, centerX - textWidth / 2, 210);

    // Refresh message
    ctx.font = "bold 17px Arial";
    ctx.fillStyle = "#7CFC00";

    text = "Refresh to Play Again";
    textWidth = ctx.measureText(text).width;

    ctx.fillText(text, centerX - textWidth / 2, 260);
}

// Move snake
function moveSnake() {

    if (gameOver) return;

    const head = {
        x: snake[0].x + dx,
        y: snake[0].y + dy
    };

    const eating = head.x === food.x && head.y === food.y;

    // Check wall collision
    if (
        head.x < 0 ||
        head.x >= canvas.width ||
        head.y < 0 ||
        head.y >= canvas.height
    ) {
        endGame();
        return;
    }

    // Check self collision
    const body = eating ? snake : snake.slice(0, -1);

    const hitTail = body.some(part => part.x === head.x && part.y === head.y);

    if (hitTail) {
        endGame();
        return;
    }

    snake.unshift(head);

    // Check food
    if (eating) {
        score += 10;
        scoreElement.textContent = score;

        generateFood();
    } else {
        snake.pop();
    }

    drawGame();
}

// Keyboard controls
document.addEventListener("keydown",function(event) {

    if (event.key.startsWith("Arrow")) {
        event.preventDefault();
    }
    if(event.key === "ArrowUp" && dy === 0) {
        dx = 0;
        dy = -20;
    }

    else if (event.key === "ArrowDown" && dy === 0) {
        dx = 0;
        dy = 20;
    }
    
    else if (event.key === "ArrowLeft" && dx === 0) {
        dx = -20;
        dy = 0;
    }
    else if (event.key === "ArrowRight" && dx === 0) {
        dx = 20;
        dy = 0;
    }

});

// Start Game Movement
generateFood();
drawGame();

gameInterval = setInterval(moveSnake, 150);
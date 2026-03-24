import { generateQuestion, checkAnswer } from './utils.js';

export class Game {
    constructor(uiManager, soundManager) {
        this.ui = uiManager;
        this.sound = soundManager;
        
        this.isRunning = false;
        this.isPaused = false;
        
        this.score = 0;
        this.lives = 3;
        this.mode = 'easy';
        
        // Timings
        this.lastTime = 0;
        this.questionStartTime = 0;
        this.questionDuration = 10000; // 10 seconds per question
        this.timeLeft = this.questionDuration;
        
        // Entities
        this.bubbles = []; // Array of { el: DOMElement, val, bottom: number, speed: number }
        this.currentQuestion = null;
        
        this.baseSpeed = 100; // px per second
        this.speedMultiplier = 1;
        
        // Bind loop to keep `this` context
        this.gameLoop = this.gameLoop.bind(this);
        this.animationFrameId = null;
    }

    start(mode) {
        console.log("Game Started with mode:", mode);
        this.mode = mode;
        this.score = 0;
        this.lives = 3;
        this.speedMultiplier = 1;
        
        // Set mode-based parameters
        if (mode === 'easy') this.questionDuration = 12000;
        else if (mode === 'medium') this.questionDuration = 15000;
        else if (mode === 'hard') this.questionDuration = 20000; // need more time for fractions
        
        this.ui.updateHUD(this.score, this.lives, this.mode);
        this.ui.showGame();
        
        this.isRunning = true;
        this.isPaused = false;
        this.sound.startBGM();
        
        this.nextQuestion();
        
        this.lastTime = performance.now();
        this.animationFrameId = requestAnimationFrame(this.gameLoop);
    }

    pause() {
        if (!this.isRunning) return;
        this.isPaused = !this.isPaused;
        if (!this.isPaused) {
            this.lastTime = performance.now(); // prevent huge delta
            this.animationFrameId = requestAnimationFrame(this.gameLoop);
        } else {
            cancelAnimationFrame(this.animationFrameId);
            this.ui.setQuestion(this.ui.questionTextEl.innerHTML + ' (PAUSED)');
        }
    }
    
    stop() {
        this.isRunning = false;
        cancelAnimationFrame(this.animationFrameId);
        this.clearBubbles();
        this.sound.stopBGM();
    }

    nextQuestion() {
        if (!this.isRunning) return;
        this.clearBubbles();
        
        console.log("Generating next question...");
        
        this.currentQuestion = generateQuestion(this.mode);
        this.ui.setQuestion(this.currentQuestion.text);
        
        // Reset timer
        this.questionStartTime = performance.now();
        this.timeLeft = this.questionDuration;
        
        // Spawn Answer Bubbles
        this.currentQuestion.options.forEach((opt, index) => {
            // vary speeds slightly so they don't overlap as much
            const varSpeed = this.baseSpeed * this.speedMultiplier * (0.8 + Math.random() * 0.4);
            // Delay spawn slightly to stagger them
            setTimeout(() => {
                if (!this.isRunning || this.isPaused) return; // Prevent spawning if paused/stopped
                const el = this.ui.createBubble(opt, this.currentQuestion.type, this.handleBubbleClick.bind(this));
                this.bubbles.push({ el, val: opt, bottom: -80, speed: varSpeed });
            }, index * 400); 
        });
    }

    handleBubbleClick(bubbleEl, value) {
        if (this.isPaused || !this.isRunning) return;
        
        console.log("Bubble clicked! Answer given:", value);
        
        // Determine correctness
        const isCorrect = checkAnswer(value, this.currentQuestion.answer, this.currentQuestion.type);
        
        this.ui.removeBubble(bubbleEl, true);
        this.bubbles = this.bubbles.filter(b => b.el !== bubbleEl); // Remove from logic array

        this.pause(); // Pause logical game loop while explaining

        if (isCorrect) {
            this.score += 10;
            this.speedMultiplier += 0.05; // Gets faster!
            this.ui.updateHUD(this.score, this.lives, this.mode);
            this.sound.playCorrect();
            this.ui.flashBackground('rgba(16, 185, 129, 0.2)'); // success green
            this.ui.showExplanation(true, this.currentQuestion.explanation);
        } else {
            this.loseLife();
            if (this.lives > 0) {
                this.ui.flashBackground('rgba(239, 68, 68, 0.2)'); // danger red
                this.ui.showExplanation(false, this.currentQuestion.explanation);
            }
        }
    }
    
    continueGame() {
        console.log("Continuing to next question...");
        if (!this.isRunning) return;
        this.ui.showGame(); // Hide explanation modal
        this.isPaused = false;
        this.nextQuestion();
        this.lastTime = performance.now();
        this.animationFrameId = requestAnimationFrame(this.gameLoop);
    }

    loseLife() {
        this.lives--;
        this.ui.updateHUD(this.score, this.lives, this.mode);
        
        if (this.lives <= 0) {
            this.sound.playGameOver();
            this.gameOver();
        } else {
            this.sound.playWrong();
        }
    }

    gameOver() {
        console.log("Game Over! Final Score:", this.score);
        this.stop();
        this.ui.showGameOver(this.score);
    }

    clearBubbles() {
        this.bubbles.forEach(b => this.ui.removeBubble(b.el));
        this.bubbles = [];
    }

    gameLoop(timestamp) {
        if (!this.isRunning || this.isPaused) return;

        const deltaTime = (timestamp - this.lastTime) / 1000; // in seconds
        this.lastTime = timestamp;

        // 1. Update Timer
        this.timeLeft -= (deltaTime * 1000);
        const timePerc = Math.max(0, (this.timeLeft / this.questionDuration) * 100);
        this.ui.updateTimer(timePerc);

        if (this.timeLeft <= 0) {
            // Time out = life lost
            this.pause();
            this.sound.playWrong();
            this.loseLife();
            if (this.lives > 0) {
                this.ui.flashBackground('rgba(239, 68, 68, 0.2)');
                this.ui.showExplanation(false, `<b>Time's up!</b><br><br>${this.currentQuestion.explanation}`);
            }
            return;
        }

        // 2. Update Bubbles
        const canvasHeight = window.innerHeight;
        
        for (let i = this.bubbles.length - 1; i >= 0; i--) {
            let b = this.bubbles[i];
            b.bottom += b.speed * deltaTime;
            this.ui.updateBubblePosition(b.el, b.bottom);
            
            // Check if bubble escaped the top
            // Bubble height is ~70px
            if (b.bottom > canvasHeight + 100) {
                // If it was the correct answer escaping, penalize
                if (checkAnswer(b.val, this.currentQuestion.answer, this.currentQuestion.type)) {
                    this.pause();
                    this.sound.playWrong();
                    this.loseLife();
                    if (this.lives > 0) {
                        this.ui.flashBackground('rgba(239, 68, 68, 0.2)');
                        this.ui.showExplanation(false, `<b>The correct answer escaped!</b><br><br>${this.currentQuestion.explanation}`);
                    }
                    return;
                } else {
                    // Wrong answer escaped, just remove it
                    this.ui.removeBubble(b.el);
                    this.bubbles.splice(i, 1);
                }
            }
        }

        this.animationFrameId = requestAnimationFrame(this.gameLoop);
    }
}

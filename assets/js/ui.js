/**
 * UI Manager Class
 * Handles everything related to DOM manipulation, screens, HUD, and bubble rendering.
 */
export class UIManager {
    constructor() {
        // Screens
        this.startScreen = document.getElementById('start-screen');
        this.gameContainer = document.getElementById('game-container');
        this.questionDisplay = document.getElementById('question-display');
        this.explanationModal = document.getElementById('explanation-modal');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.leaderboardScreen = document.getElementById('leaderboard-screen');
        this.hud = document.getElementById('hud');

        // Layers
        this.bubblesLayer = document.getElementById('bubbles-layer');

        // Elements
        this.scoreEl = document.getElementById('score');
        this.livesEl = document.getElementById('lives');
        this.modeEl = document.getElementById('current-mode');
        this.questionTextEl = document.getElementById('question-text');
        this.timerBarEl = document.getElementById('timer-bar');
        
        this.explanationTitle = document.getElementById('explanation-title');
        this.explanationContent = document.getElementById('explanation-content');
        this.finalScoreEl = document.getElementById('final-score');
        
        this.leaderboardList = document.getElementById('leaderboard-list');
    }

    // Screens Management
    hideAllScreens() {
        const screens = [this.startScreen, this.explanationModal, this.gameOverScreen, this.leaderboardScreen];
        screens.forEach(s => s.classList.add('hidden'));
        this.hud.classList.add('hidden');
        this.questionDisplay.classList.add('hidden');
    }

    showStartScreen() {
        this.hideAllScreens();
        this.startScreen.classList.remove('hidden');
    }

    showGame() {
        this.hideAllScreens();
        this.hud.classList.remove('hidden');
        this.questionDisplay.classList.remove('hidden');
        this.bubblesLayer.innerHTML = '';
    }

    showExplanation(isCorrect, explanationHtml) {
        this.explanationModal.classList.remove('hidden');
        
        this.explanationTitle.textContent = isCorrect ? 'Correct! +10' : 'Wrong! -1 Life';
        this.explanationTitle.className = isCorrect ? 'text-success' : 'text-danger';
        
        this.explanationContent.innerHTML = explanationHtml;
        this.explanationContent.className = 'feedback-content ' + (isCorrect ? '' : 'wrong');
        
        this.bubblesLayer.innerHTML = ''; // clear bubbles during explanation
    }

    showGameOver(score) {
        this.hideAllScreens();
        this.gameOverScreen.classList.remove('hidden');
        this.finalScoreEl.textContent = score;
    }

    showLeaderboard(data) {
        this.hideAllScreens();
        this.leaderboardScreen.classList.remove('hidden');
        
        if (!data || data.length === 0) {
            this.leaderboardList.innerHTML = '<p>No scores yet. Be the first!</p>';
            return;
        }

        let html = '';
        data.forEach((entry, index) => {
            html += `
                <div class="leaderboard-entry">
                    <span class="leaderboard-rank">#${index + 1}</span>
                    <span class="leaderboard-name">${this.escapeHTML(entry.name)}</span>
                    <span class="leaderboard-score">${entry.score}</span>
                </div>
            `;
        });
        this.leaderboardList.innerHTML = html;
    }

    // HUD Updates
    updateHUD(score, livesCount, mode) {
        this.scoreEl.textContent = score;
        
        // Add minimal animation to score
        this.scoreEl.classList.remove('pulse');
        void this.scoreEl.offsetWidth; // trigger reflow
        this.scoreEl.classList.add('pulse');
        
        this.livesEl.textContent = '❤️'.repeat(livesCount);
        this.modeEl.textContent = mode.charAt(0).toUpperCase() + mode.slice(1);
    }

    setQuestion(textHtml) {
        this.questionTextEl.innerHTML = textHtml;
    }

    updateTimer(percentage) {
        this.timerBarEl.style.width = `${percentage}%`;
        if (percentage < 25) {
            this.timerBarEl.style.backgroundColor = 'var(--danger)';
        } else if (percentage < 50) {
            this.timerBarEl.style.backgroundColor = '#facc15'; // yellow
        } else {
            this.timerBarEl.style.backgroundColor = 'var(--success)';
        }
    }

    // Bubble Spawning
    createBubble(valueObj, type, onClickCallback) {
        const bubble = document.createElement('div');
        bubble.className = 'bubble fade-in';
        
        if (type === 'fraction') {
            bubble.classList.add('fraction-layout');
            bubble.innerHTML = `
                <span>${valueObj.num}</span>
                <div class="fraction-line"></div>
                <span>${valueObj.den}</span>
            `;
        } else {
            bubble.textContent = valueObj;
        }

        // Random horizontal position (10% to 90% to avoid edges)
        const leftPos = 10 + Math.random() * 80;
        bubble.style.left = `${leftPos}%`;
        
        // Start below viewport
        bubble.style.bottom = '-80px';
        
        bubble.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            onClickCallback(bubble, valueObj);
        });
        
        // Disable drag
        bubble.ondragstart = () => false;

        this.bubblesLayer.appendChild(bubble);
        return bubble;
    }

    // Move bubble upwards
    updateBubblePosition(bubbleEl, bottomPx) {
        if(bubbleEl) {
            bubbleEl.style.bottom = `${bottomPx}px`;
        }
    }

    removeBubble(bubbleEl, clicked = false) {
        if (!bubbleEl || !bubbleEl.parentNode) return;
        
        if (clicked) {
            bubbleEl.classList.add('pop-out');
            setTimeout(() => {
                if(bubbleEl.parentNode) bubbleEl.parentNode.removeChild(bubbleEl);
            }, 300);
        } else {
            bubbleEl.parentNode.removeChild(bubbleEl);
        }
    }

    flashBackground(colorStr) {
        const orig = this.gameContainer.style.background;
        this.gameContainer.style.background = colorStr;
        setTimeout(() => {
            this.gameContainer.style.background = orig; // Revert to css class radial gradient
        }, 150);
    }
    
    escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

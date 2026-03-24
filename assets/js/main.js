import { UIManager } from './ui.js';
import { Game } from './game.js';
import { SoundManager } from './sound.js';

console.log("main.js script loaded - waiting for DOM");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOMContentLoaded fired. Initializing Managers...");
    
    const ui = new UIManager();
    const sound = new SoundManager();
    const game = new Game(ui, sound);
    
    let selectedMode = 'easy';

    // 1. Initial State
    ui.showStartScreen();

    // 2. Mode Selection
    const modeBtns = document.querySelectorAll('.mode-btn');
    modeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            sound.playClick();
            modeBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            selectedMode = e.target.getAttribute('data-mode');
            console.log("Mode selected:", selectedMode);
        });
    });

    // 3. Play Now Button
    document.getElementById('btn-start').addEventListener('click', () => {
        console.log("Play button clicked");
        sound.playClick();
        sound.init(); // Initialize audio context
        game.start(selectedMode);
    });

    // 4. Pause & Mute
    document.getElementById('btn-pause').addEventListener('click', () => {
        sound.playClick();
        game.pause();
    });

    const muteBtn = document.getElementById('btn-mute');
    muteBtn.addEventListener('click', () => {
        const isMuted = sound.toggleMute();
        muteBtn.textContent = isMuted ? '🔇' : '🔊';
    });

    // 5. Next Question (Explanation Modal)
    document.getElementById('btn-next-question').addEventListener('click', () => {
        sound.playClick();
        game.continueGame(); // Continue loop, fetch next question
    });

    // 6. Final Dialogues
    document.getElementById('btn-restart').addEventListener('click', () => {
        sound.playClick();
        game.start(selectedMode);
    });

    document.getElementById('btn-menu').addEventListener('click', () => {
        sound.playClick();
        ui.showStartScreen();
    });

    // 7. Save Score Form
    document.getElementById('save-score-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        sound.playClick();
        
        const nameInput = document.getElementById('player-name');
        const name = nameInput.value.trim();
        if (!name) return;

        const payload = { name, score: game.score };

        try {
            const btn = e.target.querySelector('button');
            btn.textContent = 'Saving...';
            btn.disabled = true;

            // Save to LocalStorage instead of PHP API
            let scores = JSON.parse(localStorage.getItem('math_game_scores') || '[]');
            scores.push({ name: payload.name, score: payload.score, date: new Date().toISOString() });
            
            // Sort descending
            scores.sort((a,b) => b.score - a.score);
            // Keep top 10
            scores = scores.slice(0, 10);
            
            localStorage.setItem('math_game_scores', JSON.stringify(scores));

            nameInput.value = '';
            btn.textContent = 'Saved!';
            
            setTimeout(() => {
                btn.textContent = 'Save Score';
                btn.disabled = false;
                loadLeaderboard();
            }, 1000);

        } catch (error) {
            console.error('Save score error', error);
            alert('Could not save score.');
            
            const btn = e.target.querySelector('button');
            btn.textContent = 'Save Score';
            btn.disabled = false;
        }
    });

    // 8. Leaderboard Modals
    document.getElementById('btn-leaderboard').addEventListener('click', () => {
        sound.playClick();
        loadLeaderboard();
    });

    document.getElementById('btn-close-leaderboard').addEventListener('click', () => {
        sound.playClick();
        if(game.lives <= 0) {
            ui.showGameOver(game.score);
        } else {
            ui.showStartScreen();
        }
    });

    // Fetch leaderboard
    function loadLeaderboard() {
        ui.showLeaderboard(null); // Show loading
        try {
            // Load from LocalStorage
            let scores = JSON.parse(localStorage.getItem('math_game_scores') || '[]');
            ui.showLeaderboard(scores);
        } catch(e) {
            console.error(e);
            ui.leaderboardList.innerHTML = '<p>Error loading leaderboard</p>';
        }
    }
});

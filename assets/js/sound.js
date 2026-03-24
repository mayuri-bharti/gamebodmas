/**
 * Audio Management Class
 * Uses Web Audio API dynamically or simple Audio elements for effects and music
 */

export class SoundManager {
    constructor() {
        this.muted = false;
        
        // Use extremely short data URIs or synthesize sounds using Web Audio API
        // to avoid external dependencies and keep the demo fully self-contained.
        this.audioCtx = null;
        this.bgmOsc = null;
    }

    init() {
        // Initialize Audio Context on first user interaction
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.muted && this.bgmOsc) {
            this.stopBGM();
        } else if (!this.muted && this.bgmOsc) {
            // Already tracking logic ignores it or resumes
        }
        return this.muted;
    }

    // Synthesize a simple "pop" or "click"
    playClick() {
        if (this.muted) return;
        this.init();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        
        osc.frequency.setValueAtTime(600, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, this.audioCtx.currentTime + 0.05);
        
        gain.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.1);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.1);
    }

    // Synthesize an upward "bling" for correct answers
    playCorrect() {
        if (this.muted) return;
        this.init();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, this.audioCtx.currentTime); // A5
        osc.frequency.setValueAtTime(1108.73, this.audioCtx.currentTime + 0.1); // C#6
        osc.frequency.setValueAtTime(1318.51, this.audioCtx.currentTime + 0.2); // E6
        
        gain.gain.setValueAtTime(0.5, this.audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.4);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.4);
    }

    // Synthesize a low "buzzer" for wrong answers
    playWrong() {
        if (this.muted) return;
        this.init();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, this.audioCtx.currentTime); 
        osc.frequency.linearRampToValueAtTime(100, this.audioCtx.currentTime + 0.3);
        
        gain.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.3);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.3);
    }

    playGameOver() {
        if (this.muted) return;
        this.init();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, this.audioCtx.currentTime + 1.5);
        
        gain.gain.setValueAtTime(0.4, this.audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 1.5);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 1.5);
    }
    
    // Abstracted for later use
    startBGM() {
        // Simple ambient hum
        if(this.muted) return;
        this.init();
        if(this.bgmOsc) return; 

        this.bgmOsc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        
        this.bgmOsc.type = 'sine';
        this.bgmOsc.frequency.value = 55; // low hum
        
        gain.gain.value = 0.05;
        
        this.bgmOsc.connect(gain);
        gain.connect(this.audioCtx.destination);
        
        this.bgmOsc.start();
    }
    
    stopBGM() {
        if(this.bgmOsc) {
            this.bgmOsc.stop();
            this.bgmOsc.disconnect();
            this.bgmOsc = null;
        }
    }
}

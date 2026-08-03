/* ==========================================================================
   MAIN APPLICATION CONTROLLER
   Manages audio, speech synthesis, transitions, gestures, and canvas hooks
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------------
    // 1. Initial State & DOM Elements
    // ----------------------------------------------------------------------
    const introStage = document.getElementById('intro-stage');
    const celebrationStage = document.getElementById('celebration-stage');
    const envelopeWrapper = document.querySelector('.envelope-wrapper');
    const openBtn = document.getElementById('open-btn');
    const musicBtn = document.getElementById('music-btn');
    const loveYouBtn = document.getElementById('love-you-btn');
    const catMascot = document.getElementById('cat-mascot-container');
    const catBubble = document.getElementById('cat-bubble');
    
    // Carousel Elements
    const carouselTrack = document.getElementById('carousel-track');
    const cards = Array.from(document.querySelectorAll('.carousel-card'));
    const prevBtn = document.getElementById('prev-card');
    const nextBtn = document.getElementById('next-card');
    const dotsContainer = document.getElementById('carousel-dots');
    
    let currentCardIndex = 0;
    let fireworks = null;
    let fireworksTimer = null;
    let musicPlaying = false;
    
    // ----------------------------------------------------------------------
    // 2. Web Audio Synthesizer: Romantic "Love Tone" Melody & Water Drop Sound
    // ----------------------------------------------------------------------
    let audioCtx = null;
    let masterGain = null;
    let delayNode = null;
    let synthInterval = null;
    
    // Romantic Love Tone Chord & Melody Progression (Cmaj9, Am9, Fmaj7, G7sus4)
    const loveToneChords = [
        { bass: 130.81, chord: [261.63, 329.63, 392.00, 493.88, 587.33] }, // Cmaj9
        { bass: 110.00, chord: [220.00, 261.63, 329.63, 392.00, 493.88] }, // Am9
        { bass: 87.31,  chord: [174.61, 261.63, 329.63, 440.00, 523.25] }, // Fmaj7
        { bass: 98.00,  chord: [196.00, 261.63, 349.23, 392.00, 587.33] }  // G7sus4
    ];
    
    // Love Melody Lead Notes (Music Box Bell Frequencies)
    const loveMelodyNotes = [
        523.25, 659.25, 783.99, 1046.50, 783.99, 659.25, 587.33, 659.25,
        440.00, 523.25, 659.25, 880.00,  659.25, 523.25, 493.88, 523.25
    ];
    
    let curChordIdx = 0;
    let curStepIdx = 0;
    
    function initSynth() {
        if (audioCtx) return;
        
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.0, audioCtx.currentTime);
        
        // Lush spatial delay line for floating love tone echoes
        delayNode = audioCtx.createDelay(2.0);
        delayNode.delayTime.setValueAtTime(0.48, audioCtx.currentTime);
        
        const delayFeedback = audioCtx.createGain();
        delayFeedback.gain.setValueAtTime(0.38, audioCtx.currentTime);
        
        delayNode.connect(delayFeedback);
        delayFeedback.connect(delayNode);
        
        masterGain.connect(audioCtx.destination);
        delayNode.connect(masterGain);
        
        const tempo = 200; // ms per love tone beat
        
        synthInterval = setInterval(() => {
            if (!musicPlaying || !audioCtx) return;
            const now = audioCtx.currentTime;
            const chordObj = loveToneChords[curChordIdx];
            
            // 1. Play Soft Electric Piano Chord Note (Sine/Triangle blend)
            const noteIdx = curStepIdx % chordObj.chord.length;
            const freq = chordObj.chord[noteIdx];
            playLoveToneNote(freq, now, 0.65, 'sine', 0.16);
            
            // 2. Play Deep Warm Bass note every 8 steps
            if (curStepIdx % 8 === 0) {
                playLoveToneNote(chordObj.bass, now, 1.2, 'triangle', 0.22);
            }
            
            // 3. Play High Music Box Love Melody Bell Note
            if (curStepIdx % 2 === 0) {
                const melFreq = loveMelodyNotes[(curStepIdx / 2) % loveMelodyNotes.length];
                playLoveToneNote(melFreq, now, 0.8, 'sine', 0.12, true);
            }
            
            curStepIdx++;
            if (curStepIdx % 16 === 0) {
                curChordIdx = (curChordIdx + 1) % loveToneChords.length;
            }
        }, tempo);
    }
    
    function playLoveToneNote(freq, time, duration, type = 'sine', vol = 0.15, isBell = false) {
        if (!audioCtx) return;
        
        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, time);
        
        noteGain.gain.setValueAtTime(0, time);
        noteGain.gain.linearRampToValueAtTime(vol, time + (isBell ? 0.01 : 0.05));
        noteGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        
        osc.connect(noteGain);
        noteGain.connect(masterGain);
        if (isBell) {
            noteGain.connect(delayNode);
        }
        
        osc.start(time);
        osc.stop(time + duration);
    }
    
    // Synthesize crisp liquid iOS water droplet sound on touch/tap
    function playWaterDropSound(x = 0.5) {
        if (!audioCtx || audioCtx.state !== 'running') return;
        try {
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            // Water droplet frequency pitch bend (600Hz -> 1400Hz quick sweep)
            const startFreq = 600 + Math.random() * 200;
            const endFreq = startFreq * (1.8 + Math.random() * 0.4);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(startFreq, now);
            osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.08);
            
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start(now);
            osc.stop(now + 0.12);
        } catch (e) {
            // Audio context safely ignored if suspended
        }
    }
    
    function startMusic() {
        initSynth();
        musicPlaying = true;
        musicBtn.classList.add('playing');
        
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.35, audioCtx.currentTime + 1.5);
    }
    
    function stopMusic() {
        musicPlaying = false;
        musicBtn.classList.remove('playing');
        if (masterGain) {
            masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
            masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        }
    }
    
    function toggleMusic() {
        if (musicPlaying) {
            stopMusic();
        } else {
            startMusic();
        }
    }
    
    musicBtn.addEventListener('click', toggleMusic);
    musicBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        toggleMusic();
    });

    // ----------------------------------------------------------------------
    // Fullscreen Mode Toggle (Hides search/address bar for full view)
    // ----------------------------------------------------------------------
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    
    function toggleFullscreen() {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            const docEl = document.documentElement;
            if (docEl.requestFullscreen) {
                docEl.requestFullscreen();
            } else if (docEl.webkitRequestFullscreen) {
                docEl.webkitRequestFullscreen();
            } else if (docEl.msRequestFullscreen) {
                docEl.msRequestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            }
        }
    }
    
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', toggleFullscreen);
        fullscreenBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            toggleFullscreen();
        });
    }

    // Automatically trigger fullscreen mode on page load & on ANY tap/touch anywhere
    function autoEnableFullscreen() {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            const docEl = document.documentElement;
            if (docEl.requestFullscreen) {
                docEl.requestFullscreen().catch(() => {});
            } else if (docEl.webkitRequestFullscreen) {
                docEl.webkitRequestFullscreen();
            }
        }
        window.scrollTo(0, 1);
    }

    // Try auto-fullscreen immediately on load
    setTimeout(autoEnableFullscreen, 200);

    // Trigger auto-fullscreen on first tap anywhere on screen without asking
    document.addEventListener('click', autoEnableFullscreen, { passive: true });
    document.addEventListener('touchstart', autoEnableFullscreen, { passive: true });
    document.addEventListener('pointerdown', autoEnableFullscreen, { passive: true });

    // Synthesize a cute kitten meow sound before speaking
    // Synthesize a soft, sweet baby bell chime before speaking
    function playBabyChimeSound() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        const now = audioCtx.currentTime;
        // Two soft high bell-like harmonic tones (E5 -> A5)
        [659.25, 880.00].forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.08);
            
            gain.gain.setValueAtTime(0, now + i * 0.08);
            gain.gain.linearRampToValueAtTime(0.18, now + i * 0.08 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);
            
            osc.connect(gain);
            gain.connect(masterGain ? masterGain : audioCtx.destination);
            
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.3);
        });
    }

    // ----------------------------------------------------------------------
    // 3. Web Speech Text-to-Speech: Authentic Cute Toddler (Baby Voice)
    // ----------------------------------------------------------------------
    function speakCartoonVoice(text = "Love you Sandhiya!") {
        if (!('speechSynthesis' in window)) return;
        
        // Play soft sweet baby chime
        playBabyChimeSound();
        
        window.speechSynthesis.cancel();
        
        // Formatted with slight pause for clear, affectionate toddler speech pacing
        const babySpeechText = "Love you... Sandhiya!";
        const utterance = new SpeechSynthesisUtterance(babySpeechText);
        
        // Cute Toddler / Baby Voice Settings:
        // Pitch: 1.92 (High-pitched, sweet, playful toddler tone)
        // Rate: 0.88 (Slightly slow, clear baby pacing with natural innocence)
        utterance.pitch = 1.92; 
        utterance.rate = 0.88; 
        utterance.volume = 1.0;
        
        // Locate highest quality, softest female or child voice for realistic baby tone
        const voices = window.speechSynthesis.getVoices();
        const toddlerVoice = voices.find(v => 
            v.name.toLowerCase().includes('google uk english female') ||
            v.name.toLowerCase().includes('google us english') ||
            v.name.toLowerCase().includes('jenny') ||
            v.name.toLowerCase().includes('ana') ||
            v.name.toLowerCase().includes('child') ||
            v.name.toLowerCase().includes('zira') ||
            v.name.toLowerCase().includes('samantha') ||
            v.name.toLowerCase().includes('female')
        );
        if (toddlerVoice) {
            utterance.voice = toddlerVoice;
        }
        
        // Trigger blinking eye animation while speaking
        const eyeLeft = document.querySelector('.cat-eye-left');
        const eyeLeftWink = document.querySelector('.cat-eye-left-wink');
        const eyeRight = document.querySelector('.cat-eye-right');
        const eyeRightWink = document.querySelector('.cat-eye-right-wink');
        
        if (eyeLeft && eyeLeftWink && eyeRight && eyeRightWink) {
            eyeLeft.style.display = 'none';
            eyeLeftWink.style.display = 'block';
            eyeRight.style.display = 'none';
            eyeRightWink.style.display = 'block';
            
            utterance.onend = () => {
                eyeLeft.style.display = 'block';
                eyeLeftWink.style.display = 'none';
                eyeRight.style.display = 'block';
                eyeRightWink.style.display = 'none';
            };
            
            setTimeout(() => {
                eyeLeft.style.display = 'block';
                eyeLeftWink.style.display = 'none';
                eyeRight.style.display = 'block';
                eyeRightWink.style.display = 'none';
            }, 3500);
        }
        
        setTimeout(() => {
            window.speechSynthesis.speak(utterance);
        }, 120);
    }
    
    // Prime speech voices load
    if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
        }
    }

    // ----------------------------------------------------------------------
    // 4. Envelope Reveal Animation Logic
    // ----------------------------------------------------------------------
    function triggerEnvelopeOpen() {
        if (envelopeWrapper.classList.contains('open')) return;
        
        // 1. Play CSS animation of opening flap & letter rising
        envelopeWrapper.classList.add('open');
        
        // 2. Audio stays off by default (user can toggle via music button)
        
        // 3. Wait for letter to rise, then transition screens
        setTimeout(() => {
            introStage.style.opacity = '0';
            introStage.style.transition = 'opacity 0.8s ease';
            
            setTimeout(() => {
                introStage.classList.remove('active');
                celebrationStage.classList.add('active');
                celebrationStage.style.opacity = '0';
                
                // Reflow canvas sizes
                fireworks.resize();
                
                setTimeout(() => {
                    celebrationStage.style.opacity = '1';
                    celebrationStage.style.transition = 'opacity 0.8s ease';
                    
                    // Welcome greeting
                    setTimeout(() => {
                        catBubble.textContent = "Happy 19th Birthday!";
                        catBubble.style.opacity = '1';
                    }, 500);
                    
                    // Start automatic celebratory rockets background
                    startAutomaticFireworks();
                }, 50);
            }, 800);
        }, 1800);
    }
    
    openBtn.addEventListener('click', triggerEnvelopeOpen);
    envelopeWrapper.addEventListener('click', triggerEnvelopeOpen);

    // ----------------------------------------------------------------------
    // 5. Canvas Fireworks Trigger & Tap-to-Explode
    // ----------------------------------------------------------------------
    fireworks = new FireworksEngine('fireworks-canvas');
    fireworks.startLoop();

    const canvasEl = document.getElementById('fireworks-canvas');
    
    function triggerTapExplosion(e) {
        if (e.target.closest('.floating-control') || 
            e.target.closest('.carousel-section') || 
            e.target.closest('.action-section') ||
            e.target.closest('#cat-mascot-container')) {
            return;
        }
        
        let clientX = 0;
        let clientY = 0;
        
        if (e.touches && e.touches[0]) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }
        
        fireworks.spawnFirework(clientX, clientY, clientY, null, 'heart');
    }
    
    canvasEl.addEventListener('click', triggerTapExplosion);
    canvasEl.addEventListener('touchstart', triggerTapExplosion, { passive: true });
    
    // Initialize iOS Water Touch Liquid Ripple Overlay Engine
    class WaterTouchEngine {
        constructor(canvasId) {
            this.canvas = document.getElementById(canvasId);
            if (!this.canvas) return;
            this.ctx = this.canvas.getContext('2d');
            this.ripples = [];
            this.droplets = [];
            this.resize();
            window.addEventListener('resize', () => this.resize());
            this.initEvents();
            this.animate();
        }

        resize() {
            if (!this.canvas) return;
            const dpr = Math.max(window.devicePixelRatio || 1, 2);
            this.canvas.width = window.innerWidth * dpr;
            this.canvas.height = window.innerHeight * dpr;
            this.ctx.scale(dpr, dpr);
        }

        addTouch(x, y) {
            const touchColors = ['rgba(255, 0, 127, ', 'rgba(0, 240, 255, ', 'rgba(255, 215, 0, ', 'rgba(255, 255, 255, '];
            const chosenColor = touchColors[Math.floor(Math.random() * touchColors.length)];

            this.ripples.push({
                x, y,
                radius: 6,
                maxRadius: Math.random() * 80 + 120,
                alpha: 0.9,
                lineWidth: 3.5,
                speed: 4.8,
                color: chosenColor
            });
            this.ripples.push({
                x, y,
                radius: 2,
                maxRadius: Math.random() * 60 + 80,
                alpha: 0.95,
                lineWidth: 2,
                speed: 3.5,
                color: 'rgba(255, 255, 255, '
            });

            for (let i = 0; i < 8; i++) {
                const angle = Math.random() * Math.PI * 2;
                const spd = Math.random() * 4.5 + 2;
                this.droplets.push({
                    x, y,
                    vx: Math.cos(angle) * spd,
                    vy: Math.sin(angle) * spd,
                    radius: Math.random() * 3 + 1.5,
                    alpha: 1,
                    decay: Math.random() * 0.03 + 0.02
                });
            }

            playWaterDropSound(x / window.innerWidth);
        }

        initEvents() {
            const handleEvent = (e) => {
                let points = [];
                if (e.touches && e.touches.length > 0) {
                    for (let i = 0; i < e.touches.length; i++) {
                        points.push({ x: e.touches[i].clientX, y: e.touches[i].clientY });
                    }
                } else if (e.clientX !== undefined) {
                    points.push({ x: e.clientX, y: e.clientY });
                }
                points.forEach(p => this.addTouch(p.x, p.y));
            };

            window.addEventListener('pointerdown', handleEvent, { passive: true });
            window.addEventListener('touchmove', (e) => {
                if (Math.random() < 0.25) handleEvent(e);
            }, { passive: true });
        }

        animate() {
            requestAnimationFrame(() => this.animate());
            if (!this.ctx) return;

            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            for (let i = this.ripples.length - 1; i >= 0; i--) {
                const r = this.ripples[i];
                r.radius += r.speed;
                r.alpha *= 0.94;

                if (r.alpha <= 0.01 || r.radius >= r.maxRadius) {
                    this.ripples.splice(i, 1);
                    continue;
                }

                this.ctx.save();
                this.ctx.beginPath();
                this.ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
                this.ctx.strokeStyle = r.color + r.alpha + ')';
                this.ctx.lineWidth = r.lineWidth;
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = 'rgba(255, 117, 143, 0.6)';
                this.ctx.stroke();
                this.ctx.restore();
            }

            for (let i = this.droplets.length - 1; i >= 0; i--) {
                const d = this.droplets[i];
                d.x += d.vx;
                d.y += d.vy;
                d.vy += 0.08;
                d.alpha -= d.decay;

                if (d.alpha <= 0) {
                    this.droplets.splice(i, 1);
                    continue;
                }

                this.ctx.save();
                this.ctx.beginPath();
                this.ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(255, 255, 255, ${d.alpha})`;
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = 'rgba(255, 182, 193, 0.8)';
                this.ctx.fill();
                this.ctx.restore();
            }
        }
    }

    const waterTouch = new WaterTouchEngine('water-touch-canvas');
    
    function startAutomaticFireworks() {
        if (fireworksTimer) clearInterval(fireworksTimer);
        
        fireworksTimer = setInterval(() => {
            if (introStage.classList.contains('active')) return;
            
            const count = Math.random() < 0.4 ? 2 : 1;
            for (let i = 0; i < count; i++) {
                const targetX = Math.random() * (window.innerWidth * 0.7) + (window.innerWidth * 0.15);
                const targetY = Math.random() * (window.innerHeight * 0.4) + (window.innerHeight * 0.1);
                
                fireworks.spawnFirework(targetX, targetY, targetY);
            }
        }, 1800);
    }

    // ----------------------------------------------------------------------
    // 6. Interactive Memory Card Slider Carousel
    // ----------------------------------------------------------------------
    function buildDots() {
        dotsContainer.innerHTML = '';
        cards.forEach((_, idx) => {
            const dot = document.createElement('div');
            dot.classList.add('carousel-dot');
            if (idx === 0) dot.classList.add('active');
            
            dot.addEventListener('click', () => {
                showCard(idx);
            });
            dotsContainer.appendChild(dot);
        });
    }
    
    function updateCardsClasses() {
        cards.forEach((card, idx) => {
            card.classList.remove('active', 'prev', 'next');
            
            if (idx === currentCardIndex) {
                card.classList.add('active');
                card.style.order = '2';
                card.style.display = 'flex';
            } else if (idx === (currentCardIndex - 1 + cards.length) % cards.length) {
                card.classList.add('prev');
                card.style.order = '1';
                card.style.display = 'flex';
            } else if (idx === (currentCardIndex + 1) % cards.length) {
                card.classList.add('next');
                card.style.order = '3';
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
        
        const dots = Array.from(document.querySelectorAll('.carousel-dot'));
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === currentCardIndex);
        });
    }
    
    function showCard(index) {
        currentCardIndex = index;
        updateCardsClasses();
    }
    
    function nextCard() {
        currentCardIndex = (currentCardIndex + 1) % cards.length;
        updateCardsClasses();
    }
    
    function prevCard() {
        currentCardIndex = (currentCardIndex - 1 + cards.length) % cards.length;
        updateCardsClasses();
    }
    
    nextBtn.addEventListener('click', nextCard);
    prevBtn.addEventListener('click', prevCard);
    
    let touchStartX = 0;
    let touchEndX = 0;
    
    carouselTrack.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    carouselTrack.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
    
    function handleSwipe() {
        const threshold = 55;
        if (touchStartX - touchEndX > threshold) {
            nextCard();
        } else if (touchEndX - touchStartX > threshold) {
            prevCard();
        }
    }
    
    buildDots();
    updateCardsClasses();

    // ----------------------------------------------------------------------
    // 7. Cartoon Cat Mascot Click Interaction (Triggers Funny Super Dance Mode!)
    // ----------------------------------------------------------------------
    catMascot.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Trigger hilarious super dance animation!
        catMascot.classList.add('super-dance');
        
        // Blink cat eyes
        const eyeLeft = document.querySelector('.cat-eye-left');
        const eyeLeftWink = document.querySelector('.cat-eye-left-wink');
        const eyeRight = document.querySelector('.cat-eye-right');
        const eyeRightWink = document.querySelector('.cat-eye-right-wink');
        
        if (eyeLeft && eyeLeftWink && eyeRight && eyeRightWink) {
            eyeLeft.style.display = 'none';
            eyeLeftWink.style.display = 'block';
            eyeRight.style.display = 'none';
            eyeRightWink.style.display = 'block';
            
            setTimeout(() => {
                eyeLeft.style.display = 'block';
                eyeLeftWink.style.display = 'none';
                eyeRight.style.display = 'block';
                eyeRightWink.style.display = 'none';
            }, 2500);
        }
        
        // Funny Dance Speech Bubble Messages
        const funnyDanceMessages = [
            "Look at my dance moves Sandhiya! 🐱💃✨",
            "Disco Cat Mode Activated! 🕺🐾",
            "Party Time! Happy 19th Birthday! 🎉🎂",
            "I'm groovin' for Sandhiya! 💖✨"
        ];
        const randomMsg = funnyDanceMessages[Math.floor(Math.random() * funnyDanceMessages.length)];
        catBubble.textContent = randomMsg;
        catBubble.style.opacity = '1';
        
        setTimeout(() => {
            catMascot.classList.remove('super-dance');
        }, 3500);
        
        // Launch heart fireworks cascade from cat
        const catRect = catMascot.getBoundingClientRect();
        const startX = catRect.left + catRect.width / 2;
        const startY = catRect.top;
        
        fireworks.spawnFirework(startX, startY - 120, startY - 120, '#ff007f', 'heart');
        
        // Cascade extra heart fireworks around screen
        const screenW = window.innerWidth;
        const screenH = window.innerHeight;
        
        let heartTimer = 0;
        const interval = setInterval(() => {
            if (heartTimer >= 5) {
                clearInterval(interval);
                return;
            }
            
            const rx = (screenW * 0.15) + (Math.random() * screenW * 0.7);
            const ry = (screenH * 0.25) + (Math.random() * screenH * 0.35);
            fireworks.spawnFirework(rx, ry, ry, '#ff4d6d', 'heart');
            heartTimer++;
        }, 350);

        // Increment permanent database counter on cat mascot click
        incrementLoveCounterDB();
    });

    // ----------------------------------------------------------------------
    // 8. PERMANENT DATABASE INTEGRATION (Wishes Vault & Love Tap Counter)
    // ----------------------------------------------------------------------
    const wishesFeed = document.getElementById('wishes-feed');
    const wishForm = document.getElementById('wish-form');
    const wishNameInput = document.getElementById('wish-name');
    const wishMessageInput = document.getElementById('wish-message');
    const wishEmojiSelect = document.getElementById('wish-emoji');
    const loveCountNum = document.getElementById('love-count-num');
    
    let currentLoveCount = 19;

    // Fetch permanent wishes from DB
    async function loadWishesFromDB() {
        try {
            const res = await fetch('/api/wishes');
            if (res.ok) {
                const data = await res.json();
                if (data.success && data.wishes) {
                    renderWishesFeed(data.wishes);
                    return;
                }
            }
        } catch (e) {
            console.log('Using local fallback for wishes database:', e);
        }
        
        // Fallback demo data if running as static standalone file
        renderWishesFeed([
            {
                id: '1',
                name: 'Abisheck',
                message: 'Happy 19th Birthday Sandhiya! May your year be filled with endless smiles, warmth, and laughter. You mean the world to me!',
                emoji: '💖',
                date: new Date().toISOString()
            }
        ]);
    }

    function renderWishesFeed(wishes) {
        if (!wishesFeed) return;
        if (wishes.length === 0) {
            wishesFeed.innerHTML = '<div class="feed-loading">Be the first to leave a birthday wish for Sandhiya! 💌</div>';
            return;
        }

        wishesFeed.innerHTML = wishes.map(wish => {
            const formattedDate = new Date(wish.date).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
            
            return `
                <div class="wish-card">
                    <div class="wish-card-header">
                        <span class="wish-card-name"><span>${escapeHtml(wish.emoji || '💖')}</span> ${escapeHtml(wish.name)}</span>
                        <span class="wish-card-date">${formattedDate}</span>
                    </div>
                    <div class="wish-card-body">${escapeHtml(wish.message)}</div>
                </div>
            `;
        }).join('');
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Submit new birthday wish to DB
    if (wishForm) {
        wishForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = wishNameInput.value.trim();
            const message = wishMessageInput.value.trim();
            const emoji = wishEmojiSelect.value;
            
            if (!name || !message) return;
            
            const submitBtn = document.getElementById('wish-submit-btn');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Saving to DB...</span> ✨';
            
            let newWish = null;
            try {
                const res = await fetch('/api/wishes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, message, emoji })
                });
                
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        newWish = data.wish;
                    }
                }
            } catch (err) {
                console.log('API POST offline fallback:', err);
            }
            
            if (!newWish) {
                newWish = {
                    id: 'local-' + Date.now(),
                    name: name,
                    message: message,
                    emoji: emoji,
                    date: new Date().toISOString()
                };
            }

            // Reset form
            wishMessageInput.value = '';
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>Wish Saved!</span> ❤️';
            
            setTimeout(() => {
                submitBtn.innerHTML = originalBtnText;
            }, 2500);

            // Re-fetch or prepend wish to UI
            loadWishesFromDB();
            
            // Celebrate wish submission with fireworks!
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight * 0.35;
            fireworks.spawnFirework(centerX, centerY, centerY, '#ff4d6d', 'heart');
        });
    }

    // Load & Increment Love Tap Counter in DB
    async function loadLoveCounterDB() {
        try {
            const res = await fetch('/api/counter');
            if (res.ok) {
                const data = await res.json();
                if (data.success && typeof data.count === 'number') {
                    currentLoveCount = data.count;
                    if (loveCountNum) loveCountNum.textContent = currentLoveCount;
                }
            }
        } catch (e) {
            console.log('Counter DB fetch skipped:', e);
        }
    }

    async function incrementLoveCounterDB() {
        currentLoveCount++;
        if (loveCountNum) loveCountNum.textContent = currentLoveCount;
        
        try {
            await fetch('/api/counter/increment', { method: 'POST' });
        } catch (e) {
            // Local fallback count stored
        }
    }

    // Initialize DB features on page load
    loadWishesFromDB();
    loadLoveCounterDB();

    // Auto-start celebration features (skip intro stage)
    setTimeout(() => {
        fireworks.resize();
        catBubble.textContent = "Happy 19th Birthday!";
        catBubble.style.opacity = '1';
        startAutomaticFireworks();
    }, 100);

    // ----------------------------------------------------------------------
    // 9. Cute Monkey Mascot - Cycling Kiss Messages
    // ----------------------------------------------------------------------
    const monkeyBubble = document.getElementById('monkey-bubble');
    const monkeyMessages = [
        "Muah! 💋",
        "Kiss kiss Sandhiya! 😘",
        "Happy Birthday! 🎂💕",
        "Love you! 💖",
        "Flying kiss! 💋✨",
        "Mwah mwah! 🐒💗",
        "You're the best! 🌟",
        "19 kisses for you! 😘💋"
    ];
    let monkeyMsgIdx = 0;

    setInterval(() => {
        monkeyMsgIdx = (monkeyMsgIdx + 1) % monkeyMessages.length;
        if (monkeyBubble) {
            monkeyBubble.style.opacity = '0';
            setTimeout(() => {
                monkeyBubble.textContent = monkeyMessages[monkeyMsgIdx];
                monkeyBubble.style.opacity = '1';
            }, 300);
        }
    }, 4000);
});


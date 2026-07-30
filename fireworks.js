/* ==========================================================================
   CANVAS FIREWORKS & PARTICLE TEXT ENGINE
   Optimized for Mobile and Desktop
   ========================================================================== */

class Particle {
    constructor(x, y, color, type = 'normal') {
        this.x = x;
        this.y = y;
        this.color = color;
        this.type = type;
        
        // Physical properties
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        this.gravity = 0.06;
        this.friction = 0.98;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.008;
        this.size = Math.random() * 2 + 1.2;
    }

    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Special particle for assembling text
class TextParticle {
    constructor(startX, startY, targetX, targetY, color) {
        this.x = startX;
        this.y = startY;
        this.targetX = targetX;
        this.targetY = targetY;
        this.color = color;
        
        // Easing properties for assembly
        this.progress = 0;
        this.speed = Math.random() * 0.02 + 0.015;
        
        // Hover/Float offset after assembly
        this.hoverOffset = Math.random() * Math.PI * 2;
        this.hoverSpeed = Math.random() * 0.03 + 0.01;
        this.hoverRadius = Math.random() * 1.5 + 0.5;

        // Disperse velocity (active during fade out)
        this.vx = (Math.random() - 0.5) * 1.5;
        this.vy = (Math.random() - 0.5) * 1.5;
        this.gravity = 0.01;
        this.friction = 0.98;
        
        this.alpha = 0;
        this.size = Math.random() * 1.5 + 1;
        this.phase = 'assembling'; // 'assembling', 'holding', 'dispersing'
    }

    update(stateTicks) {
        if (this.phase === 'assembling') {
            // Fade in as we assemble
            if (this.alpha < 1) this.alpha += 0.04;
            this.progress += this.speed;
            
            // Simple easeOut cubic
            const t = 1 - Math.pow(1 - this.progress, 3);
            this.x = this.x + (this.targetX - this.x) * t;
            this.y = this.y + (this.targetY - this.y) * t;
            
            if (this.progress >= 0.98) {
                this.x = this.targetX;
                this.y = this.targetY;
                this.phase = 'holding';
            }
        } else if (this.phase === 'holding') {
            // Hover gently in place
            this.hoverOffset += this.hoverSpeed;
            this.x = this.targetX + Math.sin(this.hoverOffset) * this.hoverRadius;
            this.y = this.targetY + Math.cos(this.hoverOffset) * this.hoverRadius;
            this.alpha = 1;
        } else if (this.phase === 'dispersing') {
            // Apply physics and fade out
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.vy += this.gravity;
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= 0.012; // slow fade out
        }
    }

    draw(ctx) {
        if (this.alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class Rocket {
    constructor(startX, startY, targetX, targetY, color, explosionType = 'normal') {
        this.x = startX;
        this.y = startY;
        this.targetX = targetX;
        this.targetY = targetY;
        this.color = color;
        this.explosionType = explosionType;
        
        // Calculate velocity to reach target
        const dx = targetX - startX;
        const dy = targetY - startY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const duration = Math.random() * 30 + 40; // frames
        this.vx = dx / duration;
        this.vy = dy / duration;
        
        this.isDead = false;
        this.sparkleTimer = 0;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Check if rocket reached target height (or close to it)
        if (this.vy >= 0 || this.y <= this.targetY) {
            this.isDead = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 5;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        
        // Render simple rocket trail
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Sparkle trail
        if (Math.random() < 0.3) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(this.x - this.vx * 2, this.y - this.vy * 2 + 2, 1, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

class FireworksEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.rockets = [];
        this.particles = [];
        this.textParticles = [];
        
        this.isMobile = window.innerWidth <= 480;
        this.maxParticles = this.isMobile ? 1200 : 2500;
        
        this.textSequenceState = 'idle'; // 'idle', 'assembling', 'holding', 'dispersing'
        this.textStateTicks = 0;
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // High-Vivid 4K Neon AMOLED Palette
        this.colors = [
            '#ff007f', // Vivid Cyber Pink
            '#ffd700', // 24K Electric Gold
            '#00f0ff', // Cyber Neon Cyan
            '#a855f7', // Radiant Violet
            '#ff1493', // Neon Rose Pink
            '#39ff14', // Neon Emerald Spark
            '#ffffff'  // Pure Diamond White
        ];
    }

    resize() {
        const dpr = Math.max(window.devicePixelRatio || 1, 2); // 4K Crisp Retina Scaling
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.ctx.scale(dpr, dpr);
        this.isMobile = window.innerWidth <= 480;
        this.maxParticles = this.isMobile ? 1800 : 3500;
    }

    spawnFirework(x, y, targetY, color = null, type = 'normal') {
        const startX = x;
        const startY = window.innerHeight + 10;
        const selectedColor = color || this.colors[Math.floor(Math.random() * this.colors.length)];
        
        let finalType = type;
        if (type === 'normal') {
            const rand = Math.random();
            if (rand < 0.3) finalType = 'heart';
            else if (rand < 0.6) finalType = 'double-ring';
            else finalType = 'burst';
        }

        this.rockets.push(new Rocket(startX, startY, x, targetY, selectedColor, finalType));
    }

    explode(x, y, color, type) {
        if (this.particles.length >= this.maxParticles) {
            this.particles.splice(0, 200);
        }

        const particleCount = this.isMobile ? 60 : 120;

        if (type === 'heart') {
            for (let i = 0; i < particleCount; i++) {
                const angle = (i / particleCount) * Math.PI * 2;
                const p = new Particle(x, y, color, 'heart');
                const scale = this.isMobile ? 0.45 : 0.75;
                const xt = 16 * Math.pow(Math.sin(angle), 3);
                const yt = -(13 * Math.cos(angle) - 5 * Math.cos(2*angle) - 2 * Math.cos(3*angle) - Math.cos(4*angle));
                
                p.vx = xt * scale * (Math.random() * 0.25 + 0.88);
                p.vy = yt * scale * (Math.random() * 0.25 + 0.88);
                p.friction = 0.97;
                p.decay = Math.random() * 0.01 + 0.005;
                p.size = Math.random() * 2.5 + 1.8;
                this.particles.push(p);
            }
        } else if (type === 'double-ring') {
            // Outer Neon Ring
            for (let i = 0; i < particleCount; i++) {
                const angle = (i / particleCount) * Math.PI * 2;
                const spd = Math.random() * 1.5 + 5.5;
                const p = new Particle(x, y, color);
                p.vx = Math.cos(angle) * spd;
                p.vy = Math.sin(angle) * spd;
                p.size = Math.random() * 2.8 + 1.8;
                this.particles.push(p);
            }
            // Inner Electric Gold Ring
            for (let i = 0; i < Math.floor(particleCount * 0.6); i++) {
                const angle = (i / (particleCount * 0.6)) * Math.PI * 2;
                const spd = Math.random() * 1.2 + 2.8;
                const p = new Particle(x, y, '#ffd700');
                p.vx = Math.cos(angle) * spd;
                p.vy = Math.sin(angle) * spd;
                p.size = Math.random() * 2 + 1.2;
                this.particles.push(p);
            }
        } else {
            // High-Speed Burst
            for (let i = 0; i < particleCount; i++) {
                const p = new Particle(x, y, color);
                p.size = Math.random() * 3 + 1.5;
                p.decay = Math.random() * 0.012 + 0.006;
                this.particles.push(p);
            }
        }
    }

    // Trigger [LOVE YOU SANDHIYA] dynamic particle layout
    spawnLoveYouText() {
        if (this.textSequenceState !== 'idle') return;
        this.textParticles = [];
        
        // 1. Render text in an offscreen canvas to scan pixel points
        const offscreen = document.createElement('canvas');
        const oCtx = offscreen.getContext('2d');
        
        // Offscreen canvas sized appropriately for "LOVE YOU SANDHIYA"
        const oWidth = 520;
        const oHeight = 80;
        offscreen.width = oWidth;
        offscreen.height = oHeight;
        
        oCtx.fillStyle = '#000';
        oCtx.fillRect(0, 0, oWidth, oHeight);
        
        // Font configuration
        oCtx.fillStyle = '#fff';
        oCtx.font = 'bold 30px "Playfair Display", serif';
        oCtx.textAlign = 'center';
        oCtx.textBaseline = 'middle';
        oCtx.fillText('LOVE YOU SANDHIYA', oWidth / 2, oHeight / 2);
        
        const imgData = oCtx.getImageData(0, 0, oWidth, oHeight);
        const data = imgData.data;
        
        // Calculate offsets to center on main screen
        const screenCenterX = window.innerWidth / 2;
        const screenCenterY = window.innerHeight * 0.42; // slightly above vertical center
        
        // Grid scanning step
        const step = this.isMobile ? 4 : 3;
        
        // 2. Scan and build particle positions
        for (let y = 0; y < oHeight; y += step) {
            for (let x = 0; x < oWidth; x += step) {
                const index = (y * oWidth + x) * 4;
                const r = data[index]; // read red channel
                
                if (r > 128) { // if pixel is light (text area)
                    const scaleFactor = this.isMobile ? 0.72 : 1.1;
                    const px = (x - oWidth / 2) * scaleFactor + screenCenterX;
                    const py = (y - oHeight / 2) * scaleFactor + screenCenterY;
                    
                    const startX = screenCenterX + (Math.random() - 0.5) * window.innerWidth * 0.6;
                    const startY = window.innerHeight + 50;
                    
                    const textColors = ['#ff4d6d', '#ff85a2', '#ffb703', '#ffffff', '#ffb3c1'];
                    const color = textColors[Math.floor(Math.random() * textColors.length)];
                    
                    this.textParticles.push(new TextParticle(startX, startY, px, py, color));
                }
            }
        }
        
        // Start state machine
        this.textSequenceState = 'assembling';
        this.textStateTicks = 0;
    }

    updateTextSequence() {
        if (this.textSequenceState === 'idle') return;
        
        this.textStateTicks++;
        
        if (this.textSequenceState === 'assembling') {
            let allAssembled = true;
            this.textParticles.forEach(p => {
                p.update();
                if (p.phase === 'assembling') allAssembled = false;
            });
            
            if (allAssembled) {
                this.textSequenceState = 'holding';
                this.textStateTicks = 0;
            }
        } else if (this.textSequenceState === 'holding') {
            this.textParticles.forEach(p => p.update());
            
            // Hold text on screen for exactly ~120 frames (~2.0 seconds)
            if (this.textStateTicks > 120) {
                this.textSequenceState = 'dispersing';
                this.textParticles.forEach(p => p.phase = 'dispersing');
                this.textStateTicks = 0;
            }
        } else if (this.textSequenceState === 'dispersing') {
            // Particles fade away and drift to disappear
            let alive = false;
            this.textParticles.forEach(p => {
                p.update();
                if (p.alpha > 0) alive = true;
            });
            
            if (!alive) {
                this.textSequenceState = 'idle';
                this.textParticles = [];
            }
        }
    }

    startLoop() {
        const loop = () => {
            // True AMOLED Pitch Black Trail Effect
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
            this.ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
            
            // 1. Process Rockets
            for (let i = this.rockets.length - 1; i >= 0; i--) {
                const r = this.rockets[i];
                r.update();
                r.draw(this.ctx);
                
                if (r.isDead) {
                    this.explode(r.targetX, r.targetY, r.color, r.explosionType);
                    this.rockets.splice(i, 1);
                }
            }
            
            // 2. Process Particles
            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];
                p.update();
                p.draw(this.ctx);
                
                if (p.alpha <= 0) {
                    this.particles.splice(i, 1);
                }
            }
            
            // 3. Process Text Morphing Sequence
            this.updateTextSequence();
            this.textParticles.forEach(tp => tp.draw(this.ctx));
            
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }
}

// Attach to window object
window.FireworksEngine = FireworksEngine;

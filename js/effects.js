/**
 * Effects Module - Visual effects for particles, energy, and animations
 */

const Effects = {
    particles: [],
    canvas: null,
    ctx: null,

    /**
     * Initialize effects system
     */
    init(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
    },

    /**
     * Particle class
     */
    Particle: class {
        constructor(x, y, options = {}) {
            this.x = x;
            this.y = y;
            this.vx = options.vx || (Math.random() - 0.5) * 2;
            this.vy = options.vy || (Math.random() - 0.5) * 2;
            this.life = options.life || 60;
            this.maxLife = this.life;
            this.size = options.size || Math.random() * 3 + 2;
            this.color = options.color || '#FFD700';
            this.alpha = 1;
            this.gravity = options.gravity || 0;
            this.decay = options.decay || 0.02;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += this.gravity;
            this.life -= 1;
            this.alpha = this.life / this.maxLife;
            this.size *= 0.98;
            return this.life > 0;
        }

        draw(ctx) {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    },

    /**
     * Create particle burst
     */
    createBurst(x, y, count = 20, options = {}) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = options.speed || 2;
            this.particles.push(new this.Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: options.color || '#FFD700',
                life: options.life || 60,
                size: options.size || 3
            }));
        }
    },

    /**
     * Create charging particles
     */
    createChargingParticles(x, y, count = 5) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new this.Particle(x, y, {
                vx: (Math.random() - 0.5) * 0.5,
                vy: -Math.random() * 2 - 1,
                color: '#4CAF50',
                life: 40,
                size: 4
            }));
        }
    },

    /**
     * Create trail particles
     */
    createTrail(x, y, velocity) {
        if (Math.random() < 0.3) {
            this.particles.push(new this.Particle(x, y, {
                vx: -velocity.x * 0.1,
                vy: -velocity.y * 0.1,
                color: '#4CAF50',
                life: 20,
                size: 2
            }));
        }
    },

    /**
     * Create goal glow effect
     */
    drawGoalGlow(x, y, width, height, time) {
        if (!this.ctx) return;

        const pulse = Math.sin(time / 500) * 0.3 + 0.7;

        this.ctx.save();
        this.ctx.globalAlpha = 0.3 * pulse;

        // Outer glow
        const gradient = this.ctx.createRadialGradient(
            x, y, 0,
            x, y, Math.max(width, height) * 0.8
        );
        gradient.addColorStop(0, '#FFD700');
        gradient.addColorStop(1, 'transparent');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(
            x - width,
            y - height,
            width * 2,
            height * 2
        );

        this.ctx.restore();
    },

    /**
     * Draw player glow
     */
    drawPlayerGlow(x, y, radius, energy, isCharging) {
        if (!this.ctx) return;

        this.ctx.save();

        // Energy-based color
        const energyRatio = energy / 100;
        let color;
        if (energyRatio > 0.5) {
            color = '#4CAF50';
        } else if (energyRatio > 0.2) {
            color = '#FFC107';
        } else {
            color = '#F44336';
        }

        // Charging effect
        if (isCharging) {
            const pulse = Math.sin(Date.now() / 100) * 0.5 + 0.5;
            this.ctx.globalAlpha = 0.4 + pulse * 0.3;

            const gradient = this.ctx.createRadialGradient(
                x, y, radius * 0.5,
                x, y, radius * 3
            );
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, 'transparent');

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius * 3, 0, Math.PI * 2);
            this.ctx.fill();
        } else {
            // Normal glow
            this.ctx.globalAlpha = 0.3;
            const gradient = this.ctx.createRadialGradient(
                x, y, radius * 0.5,
                x, y, radius * 2
            );
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, 'transparent');

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.restore();
    },

    /**
     * Draw charging zone effect
     */
    drawChargingZoneEffect(x, y, width, height, time) {
        if (!this.ctx) return;

        this.ctx.save();

        const pulse = Math.sin(time / 300) * 0.2 + 0.3;
        this.ctx.globalAlpha = pulse;

        const gradient = this.ctx.createRadialGradient(
            x, y, 0,
            x, y, Math.max(width, height) * 0.7
        );
        gradient.addColorStop(0, '#4CAF50');
        gradient.addColorStop(1, 'transparent');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(
            x - width / 2,
            y - height / 2,
            width,
            height
        );

        this.ctx.restore();
    },

    /**
     * Draw celestial body indicator on canvas
     */
    drawCelestialIndicator(angle, isDaytime) {
        // This is handled by the HUD, but could add canvas effects here
    },

    /**
     * Draw starfield (night mode)
     */
    drawStarfield(time, isDaytime) {
        if (isDaytime || !this.ctx) return;

        this.ctx.save();

        // Draw twinkling stars
        for (let i = 0; i < 50; i++) {
            const x = (i * 97) % this.canvas.width;
            const y = (i * 137) % this.canvas.height;
            const twinkle = Math.sin(time / 200 + i) * 0.5 + 0.5;

            this.ctx.globalAlpha = twinkle * 0.6;
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.beginPath();
            this.ctx.arc(x, y, 1, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.restore();
    },

    /**
     * Update all particles
     */
    update() {
        this.particles = this.particles.filter(particle => particle.update());
    },

    /**
     * Render all effects
     */
    render(gameState) {
        if (!this.ctx) return;

        const time = Date.now();

        // Clear previous frame effects (not the whole canvas, as Matter.js draws)
        // We draw on top of Matter.js

        // Draw starfield in night mode
        if (!gameState.isDaytime) {
            this.drawStarfield(time, gameState.isDaytime);
        }

        // Draw goal glow
        if (gameState.goal) {
            this.drawGoalGlow(
                gameState.goal.x,
                gameState.goal.y,
                gameState.goal.width,
                gameState.goal.height,
                time
            );
        }

        // Draw charging zones
        if (gameState.chargingZones) {
            gameState.chargingZones.forEach(zone => {
                this.drawChargingZoneEffect(
                    zone.x,
                    zone.y,
                    zone.width,
                    zone.height,
                    time
                );
            });
        }

        // Draw player glow
        if (gameState.player) {
            this.drawPlayerGlow(
                gameState.player.x,
                gameState.player.y,
                gameState.player.radius || 20,
                gameState.energy,
                gameState.isCharging
            );
        }

        // Render particles
        this.particles.forEach(particle => {
            particle.draw(this.ctx);
        });
    },

    /**
     * Create level complete effect
     */
    levelCompleteEffect(x, y) {
        this.createBurst(x, y, 50, {
            color: '#FFD700',
            speed: 4,
            life: 80,
            size: 5
        });

        // Add some secondary particles
        setTimeout(() => {
            this.createBurst(x, y, 30, {
                color: '#FFA500',
                speed: 3,
                life: 60,
                size: 4
            });
        }, 100);
    },

    /**
     * Create energy depleted effect
     */
    energyDepletedEffect(x, y) {
        this.createBurst(x, y, 30, {
            color: '#F44336',
            speed: 2,
            life: 60,
            size: 4
        });
    },

    /**
     * Clear all particles
     */
    clear() {
        this.particles = [];
    },

    /**
     * Resize canvas
     */
    resize(width, height) {
        if (this.canvas) {
            this.canvas.width = width;
            this.canvas.height = height;
        }
    }
};

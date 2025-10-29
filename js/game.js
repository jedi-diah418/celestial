/**
 * Game Module - Core game logic and state management
 */

const Game = {
    // State
    state: 'menu', // menu, playing, paused, complete, gameover
    currentLevel: 1,
    levelData: null,

    // Game variables
    energy: 100,
    maxEnergy: 100,
    energyDrain: 0.5,
    energyRechargeRate: 2.0,
    isCharging: false,

    // Time tracking
    startTime: 0,
    pauseTime: 0,
    totalPausedTime: 0,
    elapsedTime: 0,

    // Hint tracking
    currentHintNumber: 0,
    maxHints: 3,

    // Device heading
    deviceHeading: 0,

    // Animation
    animationFrameId: null,
    lastFrameTime: 0,
    fps: 0,

    // Callbacks
    onLevelComplete: null,
    onGameOver: null,
    onEnergyChange: null,

    /**
     * Initialize game
     */
    init() {
        console.log('Initializing game...');

        // Initialize physics
        const canvas = document.getElementById('gameCanvas');
        Physics.init(canvas);

        // Initialize effects
        Effects.init(canvas);

        // Set physics callbacks
        Physics.onGoalReached = this.handleGoalReached.bind(this);

        // Handle window resize
        window.addEventListener('resize', this.handleResize.bind(this));

        console.log('Game initialized');
    },

    /**
     * Start a level
     */
    startLevel(levelNumber) {
        console.log('Starting level', levelNumber);

        this.currentLevel = levelNumber;
        this.levelData = Levels.getLevel(levelNumber);

        if (!this.levelData) {
            console.error('Level not found:', levelNumber);
            return false;
        }

        // Adjust level for screen size
        this.levelData = Levels.adjustPositionsForScreen(
            this.levelData,
            Physics.canvasWidth,
            Physics.canvasHeight
        );

        // Reset game state
        this.energy = this.maxEnergy;
        this.energyDrain = this.levelData.energyDrain;
        this.isCharging = false;
        this.startTime = Date.now();
        this.totalPausedTime = 0;
        this.elapsedTime = 0;
        this.currentHintNumber = 0;

        // Clear physics world
        Physics.clear();

        // Create boundaries
        Physics.createBoundaries();

        // Create player
        Physics.createPlayer(
            this.levelData.playerStart.x,
            this.levelData.playerStart.y
        );

        // Create goal
        Physics.createGoal(
            this.levelData.goal.x,
            this.levelData.goal.y,
            this.levelData.goal.width,
            this.levelData.goal.height
        );

        // Create obstacles
        if (this.levelData.obstacles) {
            this.levelData.obstacles.forEach(obs => {
                Physics.createCircleObstacle(obs.x, obs.y, obs.radius);
            });
        }

        // Create walls
        if (this.levelData.walls) {
            this.levelData.walls.forEach(wall => {
                Physics.createWall(wall.x, wall.y, wall.width, wall.height);
            });
        }

        // Create charging zones
        if (this.levelData.chargingZones) {
            this.levelData.chargingZones.forEach(zone => {
                Physics.createChargingZone(zone.x, zone.y, zone.width, zone.height);
            });
        }

        // Update celestial positions
        Celestial.update();

        // Set state
        this.state = 'playing';

        // Start game loop
        this.startGameLoop();

        return true;
    },

    /**
     * Start game loop
     */
    startGameLoop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }

        this.lastFrameTime = performance.now();
        this.gameLoop();
    },

    /**
     * Main game loop
     */
    gameLoop(currentTime) {
        if (this.state !== 'playing') {
            return;
        }

        this.animationFrameId = requestAnimationFrame(this.gameLoop.bind(this));

        // Calculate delta time
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;

        // Calculate FPS
        this.fps = Math.round(1000 / deltaTime);

        // Update elapsed time
        this.elapsedTime = (Date.now() - this.startTime - this.totalPausedTime) / 1000;

        // Update game
        this.update(deltaTime);

        // Render effects
        this.render();

        // Update HUD
        this.updateHUD();
    },

    /**
     * Update game state
     */
    update(deltaTime) {
        // Update celestial positions (every second)
        if (Date.now() - Celestial.lastUpdate > Celestial.updateInterval) {
            Celestial.update();
        }

        // Update arcade mode
        if (Celestial.arcadeMode.enabled) {
            Celestial.arcadeMode.update(deltaTime);
        }

        // Get tilt from sensors
        const tilt = Sensors.getTiltVector();

        // Apply tilt to player
        Physics.applyTilt(tilt.x, tilt.y);

        // Get device heading
        this.deviceHeading = Sensors.getHeading();

        // Check if facing celestial body
        this.isCharging = Celestial.isEffectivelyFacing(this.deviceHeading, 45);

        // Update energy
        this.updateEnergy(deltaTime);

        // Create trail particles
        if (Physics.player) {
            Effects.createTrail(
                Physics.player.position.x,
                Physics.player.position.y,
                Physics.player.velocity
            );
        }

        // Create charging particles
        if (this.isCharging && Physics.player) {
            Effects.createChargingParticles(
                Physics.player.position.x,
                Physics.player.position.y
            );
        }

        // Update effects
        Effects.update();

        // Check for game over
        if (this.energy <= 0) {
            this.handleGameOver();
        }
    },

    /**
     * Update energy
     */
    updateEnergy(deltaTime) {
        const deltaSeconds = deltaTime / 1000;

        if (this.isCharging) {
            // Recharge energy
            this.energy = Math.min(
                this.maxEnergy,
                this.energy + this.energyRechargeRate * deltaSeconds * 60
            );
        } else {
            // Drain energy
            this.energy = Math.max(
                0,
                this.energy - this.energyDrain * deltaSeconds * 60
            );
        }

        // Trigger callback
        if (this.onEnergyChange) {
            this.onEnergyChange(this.energy);
        }
    },

    /**
     * Render effects
     */
    render() {
        const playerPos = Physics.getPlayerPosition();

        const gameState = {
            player: playerPos ? {
                x: playerPos.x,
                y: playerPos.y,
                radius: 20
            } : null,
            goal: this.levelData.goal,
            chargingZones: this.levelData.chargingZones,
            energy: this.energy,
            isCharging: this.isCharging,
            isDaytime: Celestial.isDaytime
        };

        Effects.render(gameState);
    },

    /**
     * Update HUD elements
     */
    updateHUD() {
        // Update energy bar
        const energyBar = document.getElementById('energyBar');
        if (energyBar) {
            const percentage = (this.energy / this.maxEnergy) * 100;
            energyBar.style.width = percentage + '%';

            if (percentage < 30) {
                energyBar.classList.add('low');
            } else {
                energyBar.classList.remove('low');
            }
        }

        // Update charging indicator
        const chargingIndicator = document.getElementById('chargingIndicator');
        if (chargingIndicator) {
            if (this.isCharging) {
                chargingIndicator.classList.add('active');
            } else {
                chargingIndicator.classList.remove('active');
            }
        }

        // Update celestial direction
        const celestialArrow = document.getElementById('celestialArrow');
        const celestialBody = document.getElementById('celestialBody');
        const celestialDirection = document.getElementById('celestialDirection');

        if (celestialArrow && celestialBody && celestialDirection) {
            const angle = Celestial.getEffectiveAngle(this.deviceHeading);
            celestialArrow.style.transform = `rotate(${angle}deg)`;

            celestialBody.textContent = Celestial.isDaytime ? '☀ Sun' : '🌙 Moon';
            celestialDirection.textContent = Math.round(Celestial.getEffectiveAzimuth()) + '°';
        }

        // Update compass
        const compassNeedle = document.getElementById('compassNeedle');
        if (compassNeedle) {
            compassNeedle.style.transform = `translate(-50%, -100%) rotate(${this.deviceHeading}deg)`;
        }

        // Update tilt indicator
        const tiltDot = document.getElementById('tiltDot');
        if (tiltDot) {
            const tilt = Sensors.getTiltVector();
            const offsetX = tilt.x * 20; // 20px max offset
            const offsetY = tilt.y * 20;
            tiltDot.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`;
        }

        // Update level number
        const levelNumber = document.getElementById('levelNumber');
        if (levelNumber) {
            levelNumber.textContent = `Level ${this.currentLevel}`;
        }

        // Update debug info
        if (Storage.getSettings().debugMode) {
            this.updateDebugInfo();
        }
    },

    /**
     * Update debug info
     */
    updateDebugInfo() {
        const debugInfo = document.getElementById('debugInfo');
        if (!debugInfo) return;

        debugInfo.classList.remove('hidden');

        const tilt = Sensors.getTiltVector();
        document.getElementById('debugTilt').textContent =
            `${tilt.x.toFixed(2)}, ${tilt.y.toFixed(2)}`;
        document.getElementById('debugHeading').textContent =
            `${this.deviceHeading.toFixed(1)}°`;
        document.getElementById('debugSunAz').textContent =
            `${Celestial.getSunAzimuthDegrees().toFixed(1)}°`;
        document.getElementById('debugSunAlt').textContent =
            `${Celestial.getSunAltitudeDegrees().toFixed(1)}°`;
        document.getElementById('debugLocation').textContent =
            `${Celestial.location.lat.toFixed(4)}, ${Celestial.location.lon.toFixed(4)}`;
        document.getElementById('debugFPS').textContent = this.fps;
    },

    /**
     * Handle goal reached
     */
    handleGoalReached() {
        if (this.state !== 'playing') return;

        console.log('Goal reached!');

        // Calculate stats
        const completionTime = this.elapsedTime;
        const stars = Levels.calculateStars(this.currentLevel, completionTime);

        // Create effect
        const playerPos = Physics.getPlayerPosition();
        if (playerPos) {
            Effects.levelCompleteEffect(playerPos.x, playerPos.y);
        }

        // Save score
        Storage.updateLevelScore(this.currentLevel, {
            time: completionTime,
            stars: stars,
            completed: true
        });

        // Unlock next level
        Storage.unlockNextLevel();

        // Update progress
        Storage.updateProgress({
            currentLevel: this.currentLevel
        });

        // Stop game loop
        this.state = 'complete';
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }

        // Trigger callback
        if (this.onLevelComplete) {
            this.onLevelComplete({
                time: completionTime,
                stars: stars,
                level: this.currentLevel
            });
        }
    },

    /**
     * Handle game over
     */
    handleGameOver() {
        if (this.state !== 'playing') return;

        console.log('Game over - energy depleted');

        // Create effect
        const playerPos = Physics.getPlayerPosition();
        if (playerPos) {
            Effects.energyDepletedEffect(playerPos.x, playerPos.y);
        }

        // Stop game loop
        this.state = 'gameover';
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }

        // Trigger callback
        if (this.onGameOver) {
            this.onGameOver();
        }
    },

    /**
     * Pause game
     */
    pause() {
        if (this.state !== 'playing') return;

        this.state = 'paused';
        this.pauseTime = Date.now();

        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
    },

    /**
     * Resume game
     */
    resume() {
        if (this.state !== 'paused') return;

        this.state = 'playing';
        this.totalPausedTime += Date.now() - this.pauseTime;

        this.startGameLoop();
    },

    /**
     * Restart current level
     */
    restart() {
        this.startLevel(this.currentLevel);
    },

    /**
     * Handle resize
     */
    handleResize() {
        Physics.resize();
        Effects.resize(window.innerWidth, window.innerHeight);

        // Reload level with new dimensions
        if (this.state === 'playing' || this.state === 'paused') {
            const wasPlaying = this.state === 'playing';
            this.startLevel(this.currentLevel);
            if (!wasPlaying) {
                this.pause();
            }
        }
    },

    /**
     * Get next hint
     */
    getNextHint() {
        if (this.currentHintNumber >= this.maxHints) {
            return null;
        }

        this.currentHintNumber++;
        return Hints.getHint(this.currentLevel, this.currentHintNumber);
    },

    /**
     * Reset hints
     */
    resetHints() {
        this.currentHintNumber = 0;
    },

    /**
     * Clean up
     */
    destroy() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }

        Physics.destroy();
        Effects.clear();
    }
};

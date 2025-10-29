/**
 * UI Module - Handles all UI screens and interactions
 */

const UI = {
    currentScreen: 'mainMenu',

    /**
     * Initialize UI
     */
    init() {
        console.log('Initializing UI...');

        this.setupEventListeners();
        this.updateDayNightTheme();
        this.populateLevelSelect();

        // Hide loading screen
        setTimeout(() => {
            this.hideScreen('loadingScreen');
            this.showScreen('mainMenu');
        }, 1000);

        console.log('UI initialized');
    },

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Main Menu
        document.getElementById('btnPlay')?.addEventListener('click', () => {
            this.handlePlayButton();
        });

        document.getElementById('btnLevelSelect')?.addEventListener('click', () => {
            this.showScreen('levelSelectScreen');
        });

        document.getElementById('btnHowToPlay')?.addEventListener('click', () => {
            this.showScreen('howToPlayScreen');
        });

        document.getElementById('btnSettings')?.addEventListener('click', () => {
            this.showScreen('settingsScreen');
            this.loadSettings();
        });

        // Back buttons
        document.getElementById('btnBackFromLevels')?.addEventListener('click', () => {
            this.showScreen('mainMenu');
        });

        document.getElementById('btnBackFromHowTo')?.addEventListener('click', () => {
            this.showScreen('mainMenu');
        });

        document.getElementById('btnBackFromSettings')?.addEventListener('click', () => {
            this.showScreen('mainMenu');
        });

        // Game controls
        document.getElementById('btnPause')?.addEventListener('click', () => {
            this.pauseGame();
        });

        document.getElementById('btnHint')?.addEventListener('click', () => {
            this.showHint();
        });

        // Pause menu
        document.getElementById('btnResume')?.addEventListener('click', () => {
            this.resumeGame();
        });

        document.getElementById('btnRestartLevel')?.addEventListener('click', () => {
            this.restartLevel();
        });

        document.getElementById('btnQuitToMenu')?.addEventListener('click', () => {
            this.quitToMenu();
        });

        // Level complete
        document.getElementById('btnNextLevel')?.addEventListener('click', () => {
            this.nextLevel();
        });

        document.getElementById('btnRetryLevel')?.addEventListener('click', () => {
            this.retryLevel();
        });

        document.getElementById('btnMenuFromComplete')?.addEventListener('click', () => {
            this.quitToMenu();
        });

        // Game over
        document.getElementById('btnRetryFromGameOver')?.addEventListener('click', () => {
            this.retryLevel();
        });

        document.getElementById('btnMenuFromGameOver')?.addEventListener('click', () => {
            this.quitToMenu();
        });

        // Hint overlay
        document.getElementById('btnCloseHint')?.addEventListener('click', () => {
            this.hideHint();
        });

        document.getElementById('btnNextHint')?.addEventListener('click', () => {
            this.showNextHint();
        });

        // Permission screen
        document.getElementById('btnRequestPermissions')?.addEventListener('click', () => {
            this.requestPermissions();
        });

        document.getElementById('btnSkipPermissions')?.addEventListener('click', () => {
            this.skipPermissions();
        });

        // Settings
        document.getElementById('gyroSensitivity')?.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('gyroValue').textContent = value.toFixed(1) + 'x';
            Storage.updateSetting('gyroSensitivity', value);
            Sensors.setSensitivity(value);
        });

        document.getElementById('debugMode')?.addEventListener('change', (e) => {
            Storage.updateSetting('debugMode', e.target.checked);
            const debugInfo = document.getElementById('debugInfo');
            if (debugInfo) {
                if (e.target.checked) {
                    debugInfo.classList.remove('hidden');
                } else {
                    debugInfo.classList.add('hidden');
                }
            }
        });

        document.getElementById('arcadeMode')?.addEventListener('change', (e) => {
            Storage.updateSetting('arcadeMode', e.target.checked);
            if (e.target.checked) {
                Celestial.arcadeMode.enable();
            } else {
                Celestial.arcadeMode.disable();
            }
        });

        document.getElementById('manualLocationEnabled')?.addEventListener('change', (e) => {
            Storage.updateSetting('manualLocationEnabled', e.target.checked);
            const inputs = document.getElementById('manualLocationInputs');
            if (inputs) {
                inputs.style.display = e.target.checked ? 'block' : 'none';
            }
        });

        document.getElementById('manualLat')?.addEventListener('change', (e) => {
            const lat = parseFloat(e.target.value);
            Storage.updateSetting('manualLat', lat);
            if (Storage.getSettings().manualLocationEnabled) {
                Sensors.setManualLocation(lat, Storage.getSettings().manualLon);
                Celestial.init(lat, Storage.getSettings().manualLon);
            }
        });

        document.getElementById('manualLon')?.addEventListener('change', (e) => {
            const lon = parseFloat(e.target.value);
            Storage.updateSetting('manualLon', lon);
            if (Storage.getSettings().manualLocationEnabled) {
                Sensors.setManualLocation(Storage.getSettings().manualLat, lon);
                Celestial.init(Storage.getSettings().manualLat, lon);
            }
        });

        document.getElementById('btnResetProgress')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
                Storage.resetProgress();
                alert('Progress reset successfully!');
                this.populateLevelSelect();
            }
        });
    },

    /**
     * Show screen
     */
    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show target screen
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.add('active');
            this.currentScreen = screenId;
        }
    },

    /**
     * Hide screen
     */
    hideScreen(screenId) {
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.remove('active');
        }
    },

    /**
     * Handle play button
     */
    async handlePlayButton() {
        // Check if we have permissions
        if (!Sensors.hasPermissions) {
            this.showScreen('permissionScreen');
        } else {
            this.startGame();
        }
    },

    /**
     * Request permissions
     */
    async requestPermissions() {
        this.showLoadingMessage('Requesting permissions...');

        try {
            const granted = await Sensors.requestPermissions();

            if (granted) {
                // Initialize sensors
                await Sensors.init({
                    onOrientationChange: () => {},
                    onLocationChange: (location) => {
                        Celestial.init(location.latitude, location.longitude);
                    },
                    onError: (type, error) => {
                        console.error('Sensor error:', type, error);
                    }
                });

                // Get location
                if (Sensors.hasValidLocation()) {
                    const location = Sensors.getLocation();
                    Celestial.init(location.latitude, location.longitude);
                } else {
                    // Use default location
                    Celestial.init(37.7749, -122.4194);
                }

                this.hideScreen('loadingScreen');
                this.startGame();
            } else {
                this.hideScreen('loadingScreen');
                alert('Permissions are required to play. You can use Arcade Mode in settings for testing.');
                this.showScreen('mainMenu');
            }
        } catch (error) {
            console.error('Permission error:', error);
            this.hideScreen('loadingScreen');
            alert('Error requesting permissions. Try enabling Arcade Mode in settings.');
            this.showScreen('mainMenu');
        }
    },

    /**
     * Skip permissions (arcade mode)
     */
    skipPermissions() {
        Storage.updateSetting('arcadeMode', true);
        Celestial.arcadeMode.enable();

        // Initialize sensors without permissions
        Sensors.init({
            onOrientationChange: () => {},
            onError: () => {}
        });

        // Use default location
        Celestial.init(37.7749, -122.4194);

        this.startGame();
    },

    /**
     * Start game
     */
    startGame() {
        const progress = Storage.getProgress();
        this.startLevel(progress.currentLevel);
    },

    /**
     * Start specific level
     */
    startLevel(levelNumber) {
        if (!Levels.levelExists(levelNumber)) {
            console.error('Invalid level:', levelNumber);
            return;
        }

        this.showScreen('gameScreen');
        this.hideOverlay('pauseMenu');
        this.hideOverlay('levelCompleteScreen');
        this.hideOverlay('gameOverScreen');
        this.hideHint();

        // Update day/night theme
        this.updateDayNightTheme();

        // Set game callbacks
        Game.onLevelComplete = (stats) => {
            this.showLevelComplete(stats);
        };

        Game.onGameOver = () => {
            this.showGameOver();
        };

        // Start level
        Game.startLevel(levelNumber);
    },

    /**
     * Pause game
     */
    pauseGame() {
        Game.pause();
        this.showOverlay('pauseMenu');
    },

    /**
     * Resume game
     */
    resumeGame() {
        Game.resume();
        this.hideOverlay('pauseMenu');
    },

    /**
     * Restart level
     */
    restartLevel() {
        this.hideOverlay('pauseMenu');
        this.hideOverlay('gameOverScreen');
        Game.restart();
    },

    /**
     * Retry level
     */
    retryLevel() {
        this.hideOverlay('levelCompleteScreen');
        this.hideOverlay('gameOverScreen');
        Game.restart();
    },

    /**
     * Next level
     */
    nextLevel() {
        const nextLevel = Game.currentLevel + 1;
        if (Levels.levelExists(nextLevel)) {
            this.hideOverlay('levelCompleteScreen');
            this.startLevel(nextLevel);
        } else {
            // All levels complete!
            alert('Congratulations! You\'ve completed all levels!');
            this.quitToMenu();
        }
    },

    /**
     * Quit to menu
     */
    quitToMenu() {
        Game.destroy();
        this.hideOverlay('pauseMenu');
        this.hideOverlay('levelCompleteScreen');
        this.hideOverlay('gameOverScreen');
        this.showScreen('mainMenu');
    },

    /**
     * Show hint
     */
    showHint() {
        const hint = Game.getNextHint();
        if (hint) {
            const hintText = document.getElementById('hintText');
            const btnNextHint = document.getElementById('btnNextHint');

            if (hintText) {
                hintText.textContent = Hints.formatHint(hint);
            }

            // Show/hide next hint button
            if (btnNextHint) {
                if (Game.currentHintNumber >= Game.maxHints) {
                    btnNextHint.style.display = 'none';
                } else {
                    btnNextHint.style.display = 'inline-block';
                }
            }

            const overlay = document.getElementById('hintOverlay');
            if (overlay) {
                overlay.classList.remove('hidden');
                overlay.classList.add('active');
            }
        } else {
            alert('No more hints available for this level!');
        }
    },

    /**
     * Show next hint
     */
    showNextHint() {
        this.showHint();
    },

    /**
     * Hide hint
     */
    hideHint() {
        const overlay = document.getElementById('hintOverlay');
        if (overlay) {
            overlay.classList.remove('active');
        }
    },

    /**
     * Show level complete
     */
    showLevelComplete(stats) {
        const timeDisplay = document.getElementById('completionTime');
        if (timeDisplay) {
            timeDisplay.textContent = this.formatTime(stats.time);
        }

        // Update stars
        for (let i = 1; i <= 3; i++) {
            const star = document.getElementById(`star${i}`);
            if (star) {
                if (i <= stats.stars) {
                    star.classList.add('earned');
                    star.textContent = '★';
                } else {
                    star.classList.remove('earned');
                    star.textContent = '☆';
                }
            }
        }

        // Show next level button only if there's a next level
        const btnNextLevel = document.getElementById('btnNextLevel');
        if (btnNextLevel) {
            if (Levels.levelExists(Game.currentLevel + 1)) {
                btnNextLevel.style.display = 'inline-block';
            } else {
                btnNextLevel.style.display = 'none';
            }
        }

        this.showOverlay('levelCompleteScreen');
    },

    /**
     * Show game over
     */
    showGameOver() {
        this.showOverlay('gameOverScreen');
    },

    /**
     * Show overlay
     */
    showOverlay(overlayId) {
        const overlay = document.getElementById(overlayId);
        if (overlay) {
            overlay.classList.add('active');
        }
    },

    /**
     * Hide overlay
     */
    hideOverlay(overlayId) {
        const overlay = document.getElementById(overlayId);
        if (overlay) {
            overlay.classList.remove('active');
        }
    },

    /**
     * Populate level select
     */
    populateLevelSelect() {
        const grid = document.getElementById('levelGrid');
        if (!grid) return;

        grid.innerHTML = '';

        const progress = Storage.getProgress();
        const scores = Storage.getLevelScores();

        for (let i = 1; i <= Levels.getTotalLevels(); i++) {
            const levelItem = document.createElement('div');
            levelItem.className = 'level-item';

            // Check if locked
            if (i > progress.unlockedLevels) {
                levelItem.classList.add('locked');
            } else {
                levelItem.addEventListener('click', () => {
                    this.startLevel(i);
                });
            }

            // Check if completed
            if (scores[i]?.completed) {
                levelItem.classList.add('completed');
            }

            // Add level number
            const levelNumber = document.createElement('div');
            levelNumber.className = 'level-number';
            levelNumber.textContent = i > progress.unlockedLevels ? '🔒' : i;
            levelItem.appendChild(levelNumber);

            // Add stars if completed
            if (scores[i]?.stars) {
                const stars = document.createElement('div');
                stars.className = 'level-stars';
                stars.textContent = '★'.repeat(scores[i].stars);
                levelItem.appendChild(stars);
            }

            grid.appendChild(levelItem);
        }
    },

    /**
     * Load settings into UI
     */
    loadSettings() {
        const settings = Storage.getSettings();

        const gyroSlider = document.getElementById('gyroSensitivity');
        const gyroValue = document.getElementById('gyroValue');
        if (gyroSlider && gyroValue) {
            gyroSlider.value = settings.gyroSensitivity;
            gyroValue.textContent = settings.gyroSensitivity.toFixed(1) + 'x';
        }

        const debugMode = document.getElementById('debugMode');
        if (debugMode) {
            debugMode.checked = settings.debugMode;
        }

        const arcadeMode = document.getElementById('arcadeMode');
        if (arcadeMode) {
            arcadeMode.checked = settings.arcadeMode;
        }

        const manualLocationEnabled = document.getElementById('manualLocationEnabled');
        const manualLocationInputs = document.getElementById('manualLocationInputs');
        if (manualLocationEnabled && manualLocationInputs) {
            manualLocationEnabled.checked = settings.manualLocationEnabled;
            manualLocationInputs.style.display = settings.manualLocationEnabled ? 'block' : 'none';
        }

        const manualLat = document.getElementById('manualLat');
        const manualLon = document.getElementById('manualLon');
        if (manualLat && manualLon) {
            manualLat.value = settings.manualLat;
            manualLon.value = settings.manualLon;
        }
    },

    /**
     * Update day/night theme
     */
    updateDayNightTheme() {
        Celestial.update();
        if (Celestial.isDaytime) {
            document.body.classList.remove('night-mode');
        } else {
            document.body.classList.add('night-mode');
        }
    },

    /**
     * Format time as MM:SS
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    /**
     * Show loading message
     */
    showLoadingMessage(message) {
        const loadingText = document.getElementById('loadingText');
        if (loadingText) {
            loadingText.textContent = message;
        }

        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.add('active');
        }
    }
};

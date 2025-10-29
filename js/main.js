/**
 * Main Entry Point - Initializes and coordinates all modules
 */

(function() {
    'use strict';

    console.log('Celestial Navigator - Starting...');

    // Check browser support
    function checkBrowserSupport() {
        const support = {
            canvas: !!document.createElement('canvas').getContext,
            localStorage: typeof Storage !== 'undefined',
            deviceOrientation: 'DeviceOrientationEvent' in window,
            geolocation: 'geolocation' in navigator
        };

        const unsupported = [];

        if (!support.canvas) unsupported.push('Canvas');
        if (!support.localStorage) unsupported.push('LocalStorage');

        if (unsupported.length > 0) {
            alert(`Your browser doesn't support required features: ${unsupported.join(', ')}. Please use a modern browser.`);
            return false;
        }

        if (!support.deviceOrientation) {
            console.warn('Device orientation not supported - game will have limited functionality');
        }

        if (!support.geolocation) {
            console.warn('Geolocation not supported - using default location');
        }

        return true;
    }

    // Initialize app
    async function init() {
        console.log('Initializing Celestial Navigator...');

        try {
            // Check browser support
            if (!checkBrowserSupport()) {
                return;
            }

            // Check if Matter.js loaded
            if (typeof Matter === 'undefined') {
                throw new Error('Matter.js not loaded');
            }

            // Check if SunCalc loaded
            if (typeof SunCalc === 'undefined') {
                throw new Error('SunCalc not loaded');
            }

            // Initialize Storage (already initialized on load)
            console.log('Storage initialized');

            // Load settings
            const settings = Storage.getSettings();
            console.log('Settings loaded:', settings);

            // Initialize Celestial with default or manual location
            if (settings.manualLocationEnabled) {
                Celestial.init(settings.manualLat, settings.manualLon);
                console.log('Using manual location:', settings.manualLat, settings.manualLon);
            } else {
                // Use default location (will be updated when geolocation is available)
                Celestial.init(37.7749, -122.4194);
                console.log('Using default location');
            }

            // Enable arcade mode if set
            if (settings.arcadeMode) {
                Celestial.arcadeMode.enable();
                console.log('Arcade mode enabled');
            }

            // Initialize Game
            Game.init();

            // Initialize UI
            UI.init();

            // Update theme periodically
            setInterval(() => {
                if (UI.currentScreen !== 'gameScreen') {
                    UI.updateDayNightTheme();
                }
            }, 60000); // Every minute

            console.log('Celestial Navigator initialized successfully!');

            // Log welcome message
            console.log('%cCelestial Navigator', 'font-size: 24px; font-weight: bold; color: #FFD700;');
            console.log('%cNavigate by the Stars 🌟', 'font-size: 14px; color: #87ceeb;');

        } catch (error) {
            console.error('Initialization error:', error);
            alert('Failed to initialize game. Please refresh the page. Error: ' + error.message);
        }
    }

    // Handle page visibility changes (pause when hidden)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (Game.state === 'playing') {
                Game.pause();
                UI.showOverlay('pauseMenu');
            }
        }
    });

    // Prevent default touch behaviors
    document.addEventListener('touchmove', (e) => {
        if (UI.currentScreen === 'gameScreen') {
            e.preventDefault();
        }
    }, { passive: false });

    // Prevent pull-to-refresh on mobile
    document.body.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }, { passive: false });

    let lastTouchEnd = 0;
    document.body.addEventListener('touchend', (e) => {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }, false);

    // Prevent pinch zoom
    document.addEventListener('gesturestart', (e) => {
        e.preventDefault();
    });

    // Handle orientation changes
    window.addEventListener('orientationchange', () => {
        // Delay resize to ensure dimensions are updated
        setTimeout(() => {
            if (Game.state === 'playing' || Game.state === 'paused') {
                Game.handleResize();
            }
        }, 100);
    });

    // Error handling
    window.addEventListener('error', (e) => {
        console.error('Global error:', e.error);
    });

    window.addEventListener('unhandledrejection', (e) => {
        console.error('Unhandled promise rejection:', e.reason);
    });

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Expose to window for debugging
    if (typeof window !== 'undefined') {
        window.CelestialNavigator = {
            Game,
            UI,
            Physics,
            Celestial,
            Sensors,
            Storage,
            Levels,
            Hints,
            Effects,
            version: '1.0.0'
        };

        console.log('Debug: window.CelestialNavigator available');
    }

})();

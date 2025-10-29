/**
 * Sensors Module - Handles device APIs (gyroscope, compass, geolocation)
 */

const Sensors = {
    // State
    isInitialized: false,
    hasPermissions: false,

    // Orientation data
    orientation: {
        alpha: 0,    // Compass heading (0-360)
        beta: 0,     // Tilt front-to-back (-180 to 180)
        gamma: 0,    // Tilt left-to-right (-90 to 90)
        absolute: false
    },

    // Geolocation data
    geolocation: {
        latitude: null,
        longitude: null,
        accuracy: null,
        hasLocation: false
    },

    // Callbacks
    onOrientationChange: null,
    onLocationChange: null,
    onError: null,

    // Calibration
    calibration: {
        gyroSensitivity: 1.0
    },

    /**
     * Check if device supports required APIs
     */
    checkSupport() {
        return {
            orientation: 'DeviceOrientationEvent' in window,
            geolocation: 'geolocation' in navigator,
            ios: /iPad|iPhone|iPod/.test(navigator.userAgent)
        };
    },

    /**
     * Request permissions (iOS 13+ requires explicit permission for orientation)
     */
    async requestPermissions() {
        const support = this.checkSupport();

        try {
            // Request orientation permission (iOS 13+)
            if (support.ios && typeof DeviceOrientationEvent.requestPermission === 'function') {
                const permission = await DeviceOrientationEvent.requestPermission();
                if (permission !== 'granted') {
                    throw new Error('Device orientation permission denied');
                }
            }

            // Request geolocation
            if (support.geolocation) {
                await this.requestGeolocation();
            }

            this.hasPermissions = true;
            return true;
        } catch (error) {
            console.error('Permission request failed:', error);
            if (this.onError) {
                this.onError('permission', error);
            }
            return false;
        }
    },

    /**
     * Request geolocation
     */
    requestGeolocation() {
        return new Promise((resolve, reject) => {
            if (!('geolocation' in navigator)) {
                reject(new Error('Geolocation not supported'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.geolocation = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        hasLocation: true
                    };

                    if (this.onLocationChange) {
                        this.onLocationChange(this.geolocation);
                    }

                    // Watch for location changes
                    this.watchLocation();

                    resolve(this.geolocation);
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    if (this.onError) {
                        this.onError('geolocation', error);
                    }
                    reject(error);
                },
                {
                    enableHighAccuracy: false, // Battery saving
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes
                }
            );
        });
    },

    /**
     * Watch for location changes
     */
    watchLocation() {
        if ('geolocation' in navigator) {
            navigator.geolocation.watchPosition(
                (position) => {
                    this.geolocation = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        hasLocation: true
                    };

                    if (this.onLocationChange) {
                        this.onLocationChange(this.geolocation);
                    }
                },
                null,
                {
                    enableHighAccuracy: false,
                    maximumAge: 300000
                }
            );
        }
    },

    /**
     * Set manual location (fallback)
     */
    setManualLocation(lat, lon) {
        this.geolocation = {
            latitude: lat,
            longitude: lon,
            accuracy: null,
            hasLocation: true,
            manual: true
        };

        if (this.onLocationChange) {
            this.onLocationChange(this.geolocation);
        }
    },

    /**
     * Initialize sensors
     */
    async init(options = {}) {
        if (this.isInitialized) return true;

        const support = this.checkSupport();

        if (!support.orientation) {
            console.error('Device orientation not supported');
            if (this.onError) {
                this.onError('support', new Error('Device orientation not supported'));
            }
            return false;
        }

        // Set callbacks
        if (options.onOrientationChange) {
            this.onOrientationChange = options.onOrientationChange;
        }
        if (options.onLocationChange) {
            this.onLocationChange = options.onLocationChange;
        }
        if (options.onError) {
            this.onError = options.onError;
        }

        // Set calibration
        if (options.gyroSensitivity) {
            this.calibration.gyroSensitivity = options.gyroSensitivity;
        }

        // Start orientation listening
        this.startOrientationListening();

        this.isInitialized = true;
        return true;
    },

    /**
     * Start listening to device orientation
     */
    startOrientationListening() {
        // Try absolute orientation first (includes compass)
        window.addEventListener('deviceorientationabsolute', (event) => {
            this.handleOrientation(event, true);
        }, true);

        // Fallback to regular orientation
        window.addEventListener('deviceorientation', (event) => {
            if (!event.absolute) {
                this.handleOrientation(event, false);
            }
        }, true);
    },

    /**
     * Handle orientation event
     */
    handleOrientation(event, isAbsolute) {
        this.orientation = {
            alpha: event.alpha || 0,      // 0-360
            beta: event.beta || 0,        // -180 to 180
            gamma: event.gamma || 0,      // -90 to 90
            absolute: isAbsolute
        };

        if (this.onOrientationChange) {
            this.onOrientationChange(this.orientation);
        }
    },

    /**
     * Get compass heading (0-360, 0=North)
     */
    getHeading() {
        // Alpha is the compass heading when absolute is true
        // 0 = North, 90 = East, 180 = South, 270 = West
        return this.orientation.alpha;
    },

    /**
     * Get tilt vector for physics
     * Returns normalized x, y values based on device tilt
     */
    getTiltVector() {
        const beta = this.orientation.beta;   // Front-back tilt
        const gamma = this.orientation.gamma; // Left-right tilt

        // Normalize and apply sensitivity
        const sensitivity = this.calibration.gyroSensitivity;

        // Portrait mode
        let x = gamma / 90 * sensitivity;  // -1 to 1
        let y = beta / 180 * sensitivity;  // -1 to 1

        // Clamp values
        x = Math.max(-1, Math.min(1, x));
        y = Math.max(-1, Math.min(1, y));

        return { x, y };
    },

    /**
     * Get tilt angles for UI display
     */
    getTiltAngles() {
        return {
            pitch: this.orientation.beta,
            roll: this.orientation.gamma
        };
    },

    /**
     * Check if device is roughly level
     */
    isLevel(tolerance = 10) {
        return Math.abs(this.orientation.beta) < tolerance &&
               Math.abs(this.orientation.gamma) < tolerance;
    },

    /**
     * Get current location
     */
    getLocation() {
        return this.geolocation;
    },

    /**
     * Check if we have valid location
     */
    hasValidLocation() {
        return this.geolocation.hasLocation &&
               this.geolocation.latitude !== null &&
               this.geolocation.longitude !== null;
    },

    /**
     * Update gyroscope sensitivity
     */
    setSensitivity(sensitivity) {
        this.calibration.gyroSensitivity = Math.max(0.1, Math.min(3.0, sensitivity));
    },

    /**
     * Get debug info
     */
    getDebugInfo() {
        return {
            alpha: this.orientation.alpha.toFixed(1),
            beta: this.orientation.beta.toFixed(1),
            gamma: this.orientation.gamma.toFixed(1),
            absolute: this.orientation.absolute,
            heading: this.getHeading().toFixed(1),
            hasLocation: this.hasValidLocation(),
            lat: this.geolocation.latitude?.toFixed(4) || 'N/A',
            lon: this.geolocation.longitude?.toFixed(4) || 'N/A'
        };
    },

    /**
     * Cleanup
     */
    destroy() {
        // Note: Can't remove event listeners added with addEventListener
        // without keeping references, but this is okay for this app
        this.isInitialized = false;
    }
};

/**
 * Celestial Module - Handles astronomical calculations using SunCalc
 * Calculates real-time positions of Sun and Moon based on location and time
 */

const Celestial = {
    location: {
        lat: 37.7749, // Default: San Francisco
        lon: -122.4194
    },

    sunPosition: null,
    moonPosition: null,
    isDaytime: true,
    lastUpdate: 0,
    updateInterval: 1000, // Update every second

    /**
     * Initialize with user's location
     */
    init(lat, lon) {
        this.location.lat = lat;
        this.location.lon = lon;
        this.update();
    },

    /**
     * Update celestial positions
     */
    update() {
        const now = new Date();
        this.lastUpdate = now.getTime();

        // Calculate sun position
        this.sunPosition = SunCalc.getPosition(now, this.location.lat, this.location.lon);

        // Calculate moon position
        this.moonPosition = SunCalc.getMoonPosition(now, this.location.lat, this.location.lon);

        // Determine if it's daytime (sun above horizon)
        // Adding a small buffer for twilight
        this.isDaytime = this.sunPosition.altitude > -0.1; // ~6 degrees below horizon

        return {
            sun: this.sunPosition,
            moon: this.moonPosition,
            isDaytime: this.isDaytime
        };
    },

    /**
     * Get current celestial body (Sun or Moon based on time)
     */
    getCurrentCelestialBody() {
        return this.isDaytime ? 'sun' : 'moon';
    },

    /**
     * Get position of current celestial body
     */
    getCurrentPosition() {
        return this.isDaytime ? this.sunPosition : this.moonPosition;
    },

    /**
     * Convert altitude and azimuth to degrees
     * Altitude: angle above horizon (-90 to 90 degrees)
     * Azimuth: angle from north (0 to 360 degrees)
     */
    toDegrees(radians) {
        return radians * (180 / Math.PI);
    },

    /**
     * Get sun azimuth in degrees (0-360, 0=North, 90=East, 180=South, 270=West)
     */
    getSunAzimuthDegrees() {
        // SunCalc returns azimuth from south, we want from north
        let azimuth = this.toDegrees(this.sunPosition.azimuth) + 180;
        if (azimuth >= 360) azimuth -= 360;
        return azimuth;
    },

    /**
     * Get sun altitude in degrees
     */
    getSunAltitudeDegrees() {
        return this.toDegrees(this.sunPosition.altitude);
    },

    /**
     * Get moon azimuth in degrees
     */
    getMoonAzimuthDegrees() {
        let azimuth = this.toDegrees(this.moonPosition.azimuth) + 180;
        if (azimuth >= 360) azimuth -= 360;
        return azimuth;
    },

    /**
     * Get moon altitude in degrees
     */
    getMoonAltitudeDegrees() {
        return this.toDegrees(this.moonPosition.altitude);
    },

    /**
     * Get current celestial body azimuth
     */
    getCurrentAzimuth() {
        return this.isDaytime ? this.getSunAzimuthDegrees() : this.getMoonAzimuthDegrees();
    },

    /**
     * Get current celestial body altitude
     */
    getCurrentAltitude() {
        return this.isDaytime ? this.getSunAltitudeDegrees() : this.getMoonAltitudeDegrees();
    },

    /**
     * Calculate if device is facing the celestial body
     * @param {number} deviceHeading - Device compass heading in degrees
     * @param {number} tolerance - Tolerance angle in degrees (default: 45)
     */
    isFacingCelestialBody(deviceHeading, tolerance = 45) {
        const celestialAzimuth = this.getCurrentAzimuth();
        let diff = Math.abs(deviceHeading - celestialAzimuth);

        // Handle wrap-around (e.g., 350° vs 10°)
        if (diff > 180) {
            diff = 360 - diff;
        }

        return diff <= tolerance;
    },

    /**
     * Get angle difference between device heading and celestial body
     * @param {number} deviceHeading - Device compass heading in degrees
     * @returns {number} Angle difference (-180 to 180)
     */
    getAngleToCelestialBody(deviceHeading) {
        const celestialAzimuth = this.getCurrentAzimuth();
        let diff = celestialAzimuth - deviceHeading;

        // Normalize to -180 to 180
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;

        return diff;
    },

    /**
     * Get sun/moon times for current location
     */
    getTimes() {
        const now = new Date();
        const times = SunCalc.getTimes(now, this.location.lat, this.location.lon);
        return {
            sunrise: times.sunrise,
            sunset: times.sunset,
            solarNoon: times.solarNoon,
            nightStart: times.night,
            nightEnd: times.nightEnd
        };
    },

    /**
     * Get moon illumination
     */
    getMoonIllumination() {
        const illumination = SunCalc.getMoonIllumination(new Date());
        return {
            fraction: illumination.fraction, // 0-1
            phase: illumination.phase, // 0-1 (0 and 1 are new moon, 0.5 is full moon)
            angle: illumination.angle
        };
    },

    /**
     * Get cardinal direction name from azimuth
     */
    getCardinalDirection(azimuth) {
        const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const index = Math.round(azimuth / 45) % 8;
        return directions[index];
    },

    /**
     * Get debug info
     */
    getDebugInfo() {
        return {
            lat: this.location.lat.toFixed(4),
            lon: this.location.lon.toFixed(4),
            isDaytime: this.isDaytime,
            sunAzimuth: this.getSunAzimuthDegrees().toFixed(1),
            sunAltitude: this.getSunAltitudeDegrees().toFixed(1),
            moonAzimuth: this.getMoonAzimuthDegrees().toFixed(1),
            moonAltitude: this.getMoonAltitudeDegrees().toFixed(1),
            currentBody: this.getCurrentCelestialBody()
        };
    },

    /**
     * Arcade mode - virtual sun that rotates
     * For testing indoors or when GPS is unavailable
     */
    arcadeMode: {
        enabled: false,
        virtualAzimuth: 0,
        rotationSpeed: 0.5, // degrees per second

        enable() {
            this.enabled = true;
            this.virtualAzimuth = 0;
        },

        disable() {
            this.enabled = false;
        },

        update(deltaTime) {
            if (this.enabled) {
                this.virtualAzimuth += this.rotationSpeed * (deltaTime / 1000);
                if (this.virtualAzimuth >= 360) {
                    this.virtualAzimuth -= 360;
                }
            }
        },

        getAzimuth() {
            return this.virtualAzimuth;
        }
    },

    /**
     * Get azimuth considering arcade mode
     */
    getEffectiveAzimuth() {
        if (this.arcadeMode.enabled) {
            return this.arcadeMode.virtualAzimuth;
        }
        return this.getCurrentAzimuth();
    },

    /**
     * Check if facing celestial body (with arcade mode support)
     */
    isEffectivelyFacing(deviceHeading, tolerance = 45) {
        const celestialAzimuth = this.getEffectiveAzimuth();
        let diff = Math.abs(deviceHeading - celestialAzimuth);

        if (diff > 180) {
            diff = 360 - diff;
        }

        return diff <= tolerance;
    },

    /**
     * Get angle to celestial body (with arcade mode support)
     */
    getEffectiveAngle(deviceHeading) {
        const celestialAzimuth = this.getEffectiveAzimuth();
        let diff = celestialAzimuth - deviceHeading;

        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;

        return diff;
    }
};

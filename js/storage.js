/**
 * Storage Module - Handles localStorage persistence for game progress and settings
 */

const Storage = {
    keys: {
        PROGRESS: 'celestialNavigator_progress',
        SETTINGS: 'celestialNavigator_settings',
        LEVEL_SCORES: 'celestialNavigator_levelScores'
    },

    /**
     * Initialize storage with default values if not exists
     */
    init() {
        if (!this.getProgress()) {
            this.saveProgress({
                currentLevel: 1,
                unlockedLevels: 1,
                totalStars: 0
            });
        }

        if (!this.getSettings()) {
            this.saveSettings({
                gyroSensitivity: 1.0,
                debugMode: false,
                arcadeMode: false,
                manualLocationEnabled: false,
                manualLat: 37.7749,
                manualLon: -122.4194
            });
        }

        if (!this.getLevelScores()) {
            this.saveLevelScores({});
        }
    },

    /**
     * Get game progress
     */
    getProgress() {
        const data = localStorage.getItem(this.keys.PROGRESS);
        return data ? JSON.parse(data) : null;
    },

    /**
     * Save game progress
     */
    saveProgress(progress) {
        localStorage.setItem(this.keys.PROGRESS, JSON.stringify(progress));
    },

    /**
     * Update specific progress fields
     */
    updateProgress(updates) {
        const progress = this.getProgress();
        const updated = { ...progress, ...updates };
        this.saveProgress(updated);
    },

    /**
     * Get settings
     */
    getSettings() {
        const data = localStorage.getItem(this.keys.SETTINGS);
        return data ? JSON.parse(data) : null;
    },

    /**
     * Save settings
     */
    saveSettings(settings) {
        localStorage.setItem(this.keys.SETTINGS, JSON.stringify(settings));
    },

    /**
     * Update specific setting
     */
    updateSetting(key, value) {
        const settings = this.getSettings();
        settings[key] = value;
        this.saveSettings(settings);
    },

    /**
     * Get level scores
     */
    getLevelScores() {
        const data = localStorage.getItem(this.keys.LEVEL_SCORES);
        return data ? JSON.parse(data) : null;
    },

    /**
     * Save level scores
     */
    saveLevelScores(scores) {
        localStorage.setItem(this.keys.LEVEL_SCORES, JSON.stringify(scores));
    },

    /**
     * Update score for a specific level
     * @param {number} level - Level number
     * @param {Object} score - Score object with time, stars, completed
     */
    updateLevelScore(level, score) {
        const scores = this.getLevelScores();

        // Only update if it's a better score or first completion
        if (!scores[level] || score.stars > scores[level].stars ||
            (score.stars === scores[level].stars && score.time < scores[level].time)) {
            scores[level] = {
                ...score,
                timestamp: Date.now()
            };
            this.saveLevelScores(scores);
            return true;
        }
        return false;
    },

    /**
     * Get score for a specific level
     */
    getLevelScore(level) {
        const scores = this.getLevelScores();
        return scores[level] || null;
    },

    /**
     * Check if level is completed
     */
    isLevelCompleted(level) {
        const score = this.getLevelScore(level);
        return score && score.completed;
    },

    /**
     * Unlock next level
     */
    unlockNextLevel() {
        const progress = this.getProgress();
        const nextLevel = progress.currentLevel + 1;

        if (nextLevel > progress.unlockedLevels) {
            this.updateProgress({
                unlockedLevels: nextLevel
            });
        }
    },

    /**
     * Reset all progress
     */
    resetProgress() {
        this.saveProgress({
            currentLevel: 1,
            unlockedLevels: 1,
            totalStars: 0
        });
        this.saveLevelScores({});
    },

    /**
     * Calculate total stars earned
     */
    getTotalStars() {
        const scores = this.getLevelScores();
        let total = 0;
        for (const level in scores) {
            total += scores[level].stars || 0;
        }
        return total;
    },

    /**
     * Export all data (for backup)
     */
    exportData() {
        return {
            progress: this.getProgress(),
            settings: this.getSettings(),
            scores: this.getLevelScores(),
            exportDate: new Date().toISOString()
        };
    },

    /**
     * Import data (from backup)
     */
    importData(data) {
        if (data.progress) this.saveProgress(data.progress);
        if (data.settings) this.saveSettings(data.settings);
        if (data.scores) this.saveLevelScores(data.scores);
    }
};

// Initialize storage on load
if (typeof window !== 'undefined') {
    Storage.init();
}

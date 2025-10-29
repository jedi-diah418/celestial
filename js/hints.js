/**
 * Hints Module - Provides progressive hints for each level
 */

const Hints = {
    // Hint definitions for each level (3 progressive hints per level)
    hints: {
        1: [
            "Tilt your phone gently to move the glowing craft toward the golden goal zone.",
            "The craft responds to your phone's tilt. Try tilting forward to move up, backward to move down, and left/right to move sideways.",
            "Keep your phone steady when you reach the goal. The golden box is your target!"
        ],
        2: [
            "Your energy is draining! Watch the energy bar at the top of the screen.",
            "Face your phone toward the Sun to recharge. Look at the celestial indicator at the bottom - it shows where the Sun is in real life.",
            "Point your phone in the direction shown by the celestial arrow. When you're facing the Sun, you'll see '⚡ Charging' appear and your energy will refill."
        ],
        3: [
            "This level requires strategic navigation. Plan your path around the obstacles.",
            "Use the compass rose at the bottom to identify cardinal directions (N, S, E, W). The red needle points North.",
            "Navigate through the narrow passages while maintaining your energy. Stop to recharge when needed by facing the Sun/Moon."
        ],
        4: [
            "Avoid the circular obstacles - touching them will slow you down.",
            "Plan a path that avoids obstacles while staying close to charging zones.",
            "Move carefully around the red circles. Use small, controlled tilts to navigate precisely through tight spaces."
        ],
        5: [
            "This is a long course - you'll need to recharge multiple times. Don't let your energy hit zero!",
            "The green zones are charging stations where energy recharges faster. Plan your route to pass through them.",
            "Stop in the green charging zones when your energy is below 50%. Face the celestial body (Sun/Moon) for maximum recharge speed."
        ],
        6: [
            "Night mode! You're now powered by the Moon instead of the Sun. Same mechanics, different celestial body.",
            "The Moon indicator shows where the Moon is in the real sky. Point your phone toward it to charge.",
            "Navigate carefully through the obstacles. The Moon provides energy just like the Sun did during the day."
        ],
        7: [
            "This level requires precise compass alignment. Pay attention to the compass rose.",
            "Face specific cardinal directions as you navigate. The charging zones work better when you're aligned correctly.",
            "Try facing North, then East, then South as you progress through the level. The compass needle (red arrow) helps you align correctly."
        ],
        8: [
            "Welcome to the labyrinth! This maze has multiple paths - explore to find the best route.",
            "The charging zones are strategically placed. Map out which ones you'll need to use.",
            "Take the path: Start → Right around first obstacle → Use top charging zone → Navigate down → Use middle charging zone → Proceed to goal."
        ],
        9: [
            "Speed is key! This level rewards fast completion. Time for 3 stars: 25 seconds.",
            "Don't stop to charge unless absolutely necessary. Plan a direct route.",
            "Weave between obstacles quickly. Use charging zones only if energy drops below 30%. Bold, smooth movements win this one!"
        ],
        10: [
            "The ultimate challenge! This level tests everything you've learned: navigation, energy management, and compass alignment.",
            "Multiple obstacles, multiple charging zones. Plan your route carefully and recharge strategically.",
            "Recommended path: Start → Charge at first zone → Navigate right → Charge at right zone → Move down carefully → Charge at bottom zone → Sprint to goal. Face the correct celestial body (Sun/Moon) and use cardinal directions for optimal charging."
        ]
    },

    /**
     * Get hint for a specific level and hint number
     * @param {number} level - Level number
     * @param {number} hintNumber - Hint number (1-3)
     * @returns {string} Hint text
     */
    getHint(level, hintNumber) {
        const levelHints = this.hints[level];
        if (!levelHints || hintNumber < 1 || hintNumber > levelHints.length) {
            return "No more hints available for this level.";
        }
        return levelHints[hintNumber - 1];
    },

    /**
     * Get total number of hints for a level
     * @param {number} level - Level number
     * @returns {number} Total hints available
     */
    getTotalHints(level) {
        return this.hints[level]?.length || 0;
    },

    /**
     * Get all hints for a level
     * @param {number} level - Level number
     * @returns {Array} Array of hint strings
     */
    getAllHints(level) {
        return this.hints[level] || [];
    },

    /**
     * Get contextual hint based on game state
     * @param {number} level - Current level
     * @param {Object} gameState - Current game state
     * @returns {string} Contextual hint
     */
    getContextualHint(level, gameState) {
        const { energy, timePlayed, isCharging, playerPosition, goalPosition } = gameState;

        // Energy-based hints
        if (energy < 20) {
            return "⚠️ Critical energy! Face the " + (gameState.isDaytime ? "Sun" : "Moon") + " immediately to recharge!";
        }

        if (energy < 50 && !isCharging) {
            return "Your energy is getting low. Consider facing the celestial body to recharge.";
        }

        // Position-based hints
        if (playerPosition && goalPosition) {
            const distance = Math.sqrt(
                Math.pow(goalPosition.x - playerPosition.x, 2) +
                Math.pow(goalPosition.y - playerPosition.y, 2)
            );

            if (distance < 100) {
                return "You're very close to the goal! Keep going!";
            }
        }

        // Time-based hints
        if (timePlayed > 60 && level <= 3) {
            return "Take your time, but remember - faster completion earns more stars!";
        }

        // Default to first hint
        return this.getHint(level, 1);
    },

    /**
     * Get hint urgency level
     * @param {Object} gameState - Current game state
     * @returns {string} Urgency level: 'low', 'medium', 'high', 'critical'
     */
    getHintUrgency(gameState) {
        const { energy } = gameState;

        if (energy < 15) return 'critical';
        if (energy < 30) return 'high';
        if (energy < 50) return 'medium';
        return 'low';
    },

    /**
     * Generate dynamic hint overlay (visual hint)
     * @param {number} level - Current level
     * @param {number} hintNumber - Hint number
     * @returns {Object} Visual hint configuration
     */
    getVisualHint(level, hintNumber) {
        // Define visual overlays for specific hints
        const visualHints = {
            1: {
                1: { type: 'arrow', target: 'goal', color: '#FFD700' },
                2: { type: 'tilt-demo', animation: 'bounce' },
                3: { type: 'goal-highlight', pulse: true }
            },
            2: {
                1: { type: 'energy-highlight', pulse: true },
                2: { type: 'celestial-highlight', arrow: true },
                3: { type: 'charging-demo', direction: 'celestial' }
            },
            3: {
                1: { type: 'path-suggestion', waypoints: ['start', 'mid', 'goal'] },
                2: { type: 'compass-highlight', pulse: true },
                3: { type: 'charging-zone-highlight' }
            }
            // Add more as needed
        };

        return visualHints[level]?.[hintNumber] || { type: 'none' };
    },

    /**
     * Format hint text with emojis based on content
     * @param {string} hint - Hint text
     * @returns {string} Formatted hint
     */
    formatHint(hint) {
        // Add appropriate emoji prefix based on hint content
        if (hint.includes('energy') || hint.includes('Energy')) {
            return '⚡ ' + hint;
        }
        if (hint.includes('Sun') || hint.includes('Moon')) {
            return '☀️ ' + hint;
        }
        if (hint.includes('compass') || hint.includes('direction')) {
            return '🧭 ' + hint;
        }
        if (hint.includes('goal')) {
            return '🎯 ' + hint;
        }
        if (hint.includes('obstacle')) {
            return '⚠️ ' + hint;
        }
        return '💡 ' + hint;
    }
};

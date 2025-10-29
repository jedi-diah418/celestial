/**
 * Levels Module - Defines all game levels with progressive difficulty
 */

const Levels = {
    levels: [
        // Level 1: Tutorial - Simple Navigation
        {
            number: 1,
            name: "First Light",
            description: "Learn to tilt and move your craft to the goal",
            difficulty: "easy",
            playerStart: { x: 100, y: 100 },
            goal: { x: 300, y: 400, width: 80, height: 80 },
            obstacles: [],
            walls: [],
            timeTarget: 15, // seconds for 3 stars
            energyDrain: 0.3 // energy per second
        },

        // Level 2: Introduction to Solar Charging
        {
            number: 2,
            name: "Solar Discovery",
            description: "Face the sun to recharge your energy",
            difficulty: "easy",
            playerStart: { x: 100, y: 200 },
            goal: { x: 300, y: 500, width: 80, height: 80 },
            obstacles: [],
            walls: [
                { x: 200, y: 350, width: 30, height: 200 }
            ],
            timeTarget: 25,
            energyDrain: 1.0, // Higher drain to encourage charging
            requireCharging: true
        },

        // Level 3: Compass Challenge
        {
            number: 3,
            name: "Cardinal Gates",
            description: "Navigate through gates by facing cardinal directions",
            difficulty: "medium",
            playerStart: { x: 150, y: 100 },
            goal: { x: 250, y: 600, width: 80, height: 80 },
            obstacles: [],
            walls: [
                // Create a maze-like structure
                { x: 200, y: 250, width: 300, height: 20 },
                { x: 200, y: 450, width: 300, height: 20 }
            ],
            chargingZones: [
                { x: 150, y: 350, width: 60, height: 60 }
            ],
            timeTarget: 35,
            energyDrain: 0.8
        },

        // Level 4: Shadow Obstacles (Day-specific)
        {
            number: 4,
            name: "Shadow Dance",
            description: "Avoid obstacles while managing energy",
            difficulty: "medium",
            playerStart: { x: 100, y: 350 },
            goal: { x: 300, y: 350, width: 70, height: 70 },
            obstacles: [
                { x: 200, y: 200, radius: 40 },
                { x: 200, y: 500, radius: 40 }
            ],
            walls: [
                { x: 200, y: 100, width: 20, height: 100 },
                { x: 200, y: 600, width: 20, height: 100 }
            ],
            timeTarget: 30,
            energyDrain: 0.9
        },

        // Level 5: Energy Management - Longer Course
        {
            number: 5,
            name: "Endurance Run",
            description: "Navigate a long course with strategic charging",
            difficulty: "hard",
            playerStart: { x: 50, y: 100 },
            goal: { x: 350, y: 650, width: 70, height: 70 },
            obstacles: [
                { x: 200, y: 250, radius: 30 },
                { x: 300, y: 400, radius: 35 },
                { x: 150, y: 500, radius: 30 }
            ],
            walls: [
                { x: 100, y: 300, width: 150, height: 20 },
                { x: 300, y: 500, width: 150, height: 20 }
            ],
            chargingZones: [
                { x: 200, y: 150, width: 50, height: 50 },
                { x: 100, y: 450, width: 50, height: 50 }
            ],
            timeTarget: 50,
            energyDrain: 1.2
        },

        // Level 6: Night Level - Moon Power
        {
            number: 6,
            name: "Lunar Navigation",
            description: "Navigate by moonlight with reduced visibility",
            difficulty: "hard",
            playerStart: { x: 200, y: 100 },
            goal: { x: 200, y: 600, width: 80, height: 80 },
            obstacles: [
                { x: 150, y: 300, radius: 35 },
                { x: 250, y: 300, radius: 35 },
                { x: 200, y: 450, radius: 40 }
            ],
            walls: [
                { x: 100, y: 350, width: 80, height: 20 },
                { x: 300, y: 350, width: 80, height: 20 }
            ],
            timeTarget: 45,
            energyDrain: 1.0,
            preferNight: true // Best played at night
        },

        // Level 7: Constellation Puzzle
        {
            number: 7,
            name: "Star Alignment",
            description: "Align with specific compass bearings to proceed",
            difficulty: "hard",
            playerStart: { x: 200, y: 100 },
            goal: { x: 200, y: 650, width: 70, height: 70 },
            obstacles: [
                { x: 100, y: 250, radius: 30 },
                { x: 300, y: 250, radius: 30 },
                { x: 100, y: 450, radius: 30 },
                { x: 300, y: 450, radius: 30 }
            ],
            walls: [
                { x: 200, y: 300, width: 200, height: 20 },
                { x: 200, y: 500, width: 200, height: 20 }
            ],
            chargingZones: [
                { x: 200, y: 350, width: 60, height: 60 },
                { x: 200, y: 550, width: 60, height: 60 }
            ],
            timeTarget: 60,
            energyDrain: 1.1,
            requiresAlignment: true // Must face specific directions
        },

        // Level 8: Complex Maze
        {
            number: 8,
            name: "Celestial Labyrinth",
            description: "Navigate a complex maze with multiple charging points",
            difficulty: "expert",
            playerStart: { x: 50, y: 50 },
            goal: { x: 350, y: 650, width: 60, height: 60 },
            obstacles: [
                { x: 150, y: 150, radius: 25 },
                { x: 250, y: 250, radius: 25 },
                { x: 150, y: 400, radius: 25 },
                { x: 300, y: 500, radius: 25 }
            ],
            walls: [
                // Maze walls
                { x: 100, y: 200, width: 20, height: 200 },
                { x: 200, y: 100, width: 20, height: 200 },
                { x: 300, y: 200, width: 20, height: 200 },
                { x: 150, y: 300, width: 200, height: 20 },
                { x: 250, y: 400, width: 200, height: 20 },
                { x: 100, y: 500, width: 20, height: 200 },
                { x: 200, y: 550, width: 200, height: 20 }
            ],
            chargingZones: [
                { x: 75, y: 300, width: 50, height: 50 },
                { x: 250, y: 200, width: 50, height: 50 },
                { x: 350, y: 350, width: 50, height: 50 }
            ],
            timeTarget: 90,
            energyDrain: 1.3
        },

        // Level 9: Speed Challenge
        {
            number: 9,
            name: "Solar Sprint",
            description: "Race to the goal as fast as possible",
            difficulty: "expert",
            playerStart: { x: 50, y: 350 },
            goal: { x: 350, y: 350, width: 70, height: 70 },
            obstacles: [
                { x: 120, y: 250, radius: 30 },
                { x: 200, y: 350, radius: 35 },
                { x: 280, y: 450, radius: 30 }
            ],
            walls: [
                { x: 200, y: 200, width: 20, height: 100 },
                { x: 200, y: 500, width: 20, height: 100 }
            ],
            chargingZones: [
                { x: 120, y: 450, width: 50, height: 50 },
                { x: 280, y: 250, width: 50, height: 50 }
            ],
            timeTarget: 25,
            energyDrain: 1.5
        },

        // Level 10: Final Challenge
        {
            number: 10,
            name: "Cosmic Convergence",
            description: "Master all skills in the ultimate challenge",
            difficulty: "expert",
            playerStart: { x: 200, y: 100 },
            goal: { x: 200, y: 650, width: 60, height: 60 },
            obstacles: [
                { x: 100, y: 200, radius: 30 },
                { x: 300, y: 200, radius: 30 },
                { x: 200, y: 300, radius: 35 },
                { x: 100, y: 450, radius: 30 },
                { x: 300, y: 450, radius: 30 },
                { x: 200, y: 550, radius: 30 }
            ],
            walls: [
                { x: 50, y: 350, width: 100, height: 20 },
                { x: 350, y: 350, width: 100, height: 20 },
                { x: 200, y: 250, width: 100, height: 20 },
                { x: 200, y: 500, width: 100, height: 20 }
            ],
            chargingZones: [
                { x: 200, y: 200, width: 50, height: 50 },
                { x: 100, y: 350, width: 50, height: 50 },
                { x: 300, y: 350, width: 50, height: 50 },
                { x: 200, y: 550, width: 50, height: 50 }
            ],
            timeTarget: 120,
            energyDrain: 1.4,
            requiresAlignment: true
        }
    ],

    /**
     * Get level by number
     */
    getLevel(levelNumber) {
        return this.levels[levelNumber - 1] || null;
    },

    /**
     * Get total number of levels
     */
    getTotalLevels() {
        return this.levels.length;
    },

    /**
     * Check if level exists
     */
    levelExists(levelNumber) {
        return levelNumber >= 1 && levelNumber <= this.levels.length;
    },

    /**
     * Get level difficulty color
     */
    getDifficultyColor(difficulty) {
        const colors = {
            easy: '#4CAF50',
            medium: '#FFC107',
            hard: '#FF9800',
            expert: '#F44336'
        };
        return colors[difficulty] || '#999';
    },

    /**
     * Calculate stars based on completion time
     * 3 stars: <= timeTarget
     * 2 stars: <= timeTarget * 1.5
     * 1 star: > timeTarget * 1.5
     */
    calculateStars(levelNumber, completionTime) {
        const level = this.getLevel(levelNumber);
        if (!level) return 0;

        const target = level.timeTarget;

        if (completionTime <= target) return 3;
        if (completionTime <= target * 1.5) return 2;
        return 1;
    },

    /**
     * Adjust level positions for current screen size
     */
    adjustPositionsForScreen(levelData, screenWidth, screenHeight) {
        // Calculate scale factors
        const baseWidth = 400;
        const baseHeight = 700;

        const scaleX = screenWidth / baseWidth;
        const scaleY = screenHeight / baseHeight;

        // Use minimum scale to maintain aspect ratio
        const scale = Math.min(scaleX, scaleY);

        // Adjust player start
        const adjusted = {
            ...levelData,
            playerStart: {
                x: levelData.playerStart.x * scale,
                y: levelData.playerStart.y * scale
            },
            goal: {
                x: levelData.goal.x * scale,
                y: levelData.goal.y * scale,
                width: levelData.goal.width * scale,
                height: levelData.goal.height * scale
            },
            obstacles: levelData.obstacles?.map(obs => ({
                x: obs.x * scale,
                y: obs.y * scale,
                radius: obs.radius * scale
            })) || [],
            walls: levelData.walls?.map(wall => ({
                x: wall.x * scale,
                y: wall.y * scale,
                width: wall.width * scale,
                height: wall.height * scale
            })) || [],
            chargingZones: levelData.chargingZones?.map(zone => ({
                x: zone.x * scale,
                y: zone.y * scale,
                width: zone.width * scale,
                height: zone.height * scale
            })) || []
        };

        return adjusted;
    }
};

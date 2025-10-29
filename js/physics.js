/**
 * Physics Module - Handles Matter.js physics engine integration
 */

const Physics = {
    // Matter.js modules
    Engine: null,
    Render: null,
    World: null,
    Bodies: null,
    Body: null,
    Events: null,

    // Physics world
    engine: null,
    world: null,
    render: null,

    // Game objects
    player: null,
    goal: null,
    obstacles: [],
    walls: [],

    // Canvas
    canvas: null,
    canvasWidth: 0,
    canvasHeight: 0,

    // Physics settings
    settings: {
        gravity: { x: 0, y: 0 }, // We control gravity via tilt
        airFriction: 0.05,
        playerForce: 0.0005,
        maxSpeed: 5
    },

    /**
     * Initialize physics engine
     */
    init(canvasElement) {
        // Get Matter.js modules
        this.Engine = Matter.Engine;
        this.Render = Matter.Render;
        this.World = Matter.World;
        this.Bodies = Matter.Bodies;
        this.Body = Matter.Body;
        this.Events = Matter.Events;

        // Create engine
        this.engine = this.Engine.create({
            gravity: this.settings.gravity
        });

        this.world = this.engine.world;
        this.canvas = canvasElement;

        // Set canvas size
        this.resize();

        // Create renderer
        this.render = this.Render.create({
            canvas: this.canvas,
            engine: this.engine,
            options: {
                width: this.canvasWidth,
                height: this.canvasHeight,
                wireframes: false,
                background: 'transparent'
            }
        });

        // Start renderer
        this.Render.run(this.render);

        // Start engine
        this.Engine.run(this.engine);

        // Listen for collisions
        this.Events.on(this.engine, 'collisionStart', this.handleCollision.bind(this));

        return true;
    },

    /**
     * Resize canvas and renderer
     */
    resize() {
        this.canvasWidth = window.innerWidth;
        this.canvasHeight = window.innerHeight;

        if (this.canvas) {
            this.canvas.width = this.canvasWidth;
            this.canvas.height = this.canvasHeight;
        }

        if (this.render) {
            this.render.canvas.width = this.canvasWidth;
            this.render.canvas.height = this.canvasHeight;
            this.render.options.width = this.canvasWidth;
            this.render.options.height = this.canvasHeight;
        }
    },

    /**
     * Create player craft
     */
    createPlayer(x, y, radius = 20) {
        this.player = this.Bodies.circle(x, y, radius, {
            friction: 0.3,
            frictionAir: this.settings.airFriction,
            restitution: 0.6,
            density: 0.04,
            render: {
                fillStyle: '#4CAF50',
                strokeStyle: '#81C784',
                lineWidth: 3
            },
            label: 'player'
        });

        this.World.add(this.world, this.player);
        return this.player;
    },

    /**
     * Create goal zone
     */
    createGoal(x, y, width, height) {
        this.goal = this.Bodies.rectangle(x, y, width, height, {
            isStatic: true,
            isSensor: true,
            render: {
                fillStyle: 'rgba(255, 215, 0, 0.3)',
                strokeStyle: '#FFD700',
                lineWidth: 3
            },
            label: 'goal'
        });

        this.World.add(this.world, this.goal);
        return this.goal;
    },

    /**
     * Create wall/obstacle
     */
    createWall(x, y, width, height, options = {}) {
        const wall = this.Bodies.rectangle(x, y, width, height, {
            isStatic: true,
            friction: 0.5,
            render: {
                fillStyle: options.color || '#2c3e50',
                strokeStyle: options.strokeColor || '#34495e',
                lineWidth: 2
            },
            label: options.label || 'wall'
        });

        this.walls.push(wall);
        this.World.add(this.world, wall);
        return wall;
    },

    /**
     * Create circular obstacle
     */
    createCircleObstacle(x, y, radius, options = {}) {
        const obstacle = this.Bodies.circle(x, y, radius, {
            isStatic: true,
            render: {
                fillStyle: options.color || '#e74c3c',
                strokeStyle: options.strokeColor || '#c0392b',
                lineWidth: 2
            },
            label: options.label || 'obstacle'
        });

        this.obstacles.push(obstacle);
        this.World.add(this.world, obstacle);
        return obstacle;
    },

    /**
     * Create energy charging zone
     */
    createChargingZone(x, y, width, height) {
        const zone = this.Bodies.rectangle(x, y, width, height, {
            isStatic: true,
            isSensor: true,
            render: {
                fillStyle: 'rgba(76, 175, 80, 0.2)',
                strokeStyle: '#4CAF50',
                lineWidth: 2
            },
            label: 'chargingZone'
        });

        this.World.add(this.world, zone);
        return zone;
    },

    /**
     * Create boundary walls
     */
    createBoundaries(thickness = 50) {
        const walls = [
            // Top
            this.Bodies.rectangle(
                this.canvasWidth / 2,
                -thickness / 2,
                this.canvasWidth,
                thickness,
                { isStatic: true, label: 'boundary' }
            ),
            // Bottom
            this.Bodies.rectangle(
                this.canvasWidth / 2,
                this.canvasHeight + thickness / 2,
                this.canvasWidth,
                thickness,
                { isStatic: true, label: 'boundary' }
            ),
            // Left
            this.Bodies.rectangle(
                -thickness / 2,
                this.canvasHeight / 2,
                thickness,
                this.canvasHeight,
                { isStatic: true, label: 'boundary' }
            ),
            // Right
            this.Bodies.rectangle(
                this.canvasWidth + thickness / 2,
                this.canvasHeight / 2,
                thickness,
                this.canvasHeight,
                { isStatic: true, label: 'boundary' }
            )
        ];

        walls.forEach(wall => {
            wall.render.visible = false; // Hide boundary walls
            this.walls.push(wall);
        });

        this.World.add(this.world, walls);
        return walls;
    },

    /**
     * Apply tilt-based force to player
     */
    applyTilt(tiltX, tiltY) {
        if (!this.player) return;

        const force = this.settings.playerForce;

        // Apply force based on tilt
        this.Body.applyForce(this.player, this.player.position, {
            x: tiltX * force,
            y: tiltY * force
        });

        // Limit max speed
        const speed = Math.sqrt(
            this.player.velocity.x ** 2 +
            this.player.velocity.y ** 2
        );

        if (speed > this.settings.maxSpeed) {
            const scale = this.settings.maxSpeed / speed;
            this.Body.setVelocity(this.player, {
                x: this.player.velocity.x * scale,
                y: this.player.velocity.y * scale
            });
        }
    },

    /**
     * Handle collisions
     */
    handleCollision(event) {
        const pairs = event.pairs;

        pairs.forEach(pair => {
            const { bodyA, bodyB } = pair;

            // Check for player-goal collision
            if (
                (bodyA.label === 'player' && bodyB.label === 'goal') ||
                (bodyA.label === 'goal' && bodyB.label === 'player')
            ) {
                if (this.onGoalReached) {
                    this.onGoalReached();
                }
            }

            // Check for player-charging zone collision
            if (
                (bodyA.label === 'player' && bodyB.label === 'chargingZone') ||
                (bodyA.label === 'chargingZone' && bodyB.label === 'player')
            ) {
                if (this.onEnterChargingZone) {
                    this.onEnterChargingZone();
                }
            }
        });
    },

    /**
     * Update physics (called each frame)
     */
    update() {
        // Physics is automatically updated by Matter.js engine
        // This method can be used for custom per-frame logic
    },

    /**
     * Clear all bodies except boundaries
     */
    clear() {
        // Remove player
        if (this.player) {
            this.World.remove(this.world, this.player);
            this.player = null;
        }

        // Remove goal
        if (this.goal) {
            this.World.remove(this.world, this.goal);
            this.goal = null;
        }

        // Remove obstacles
        this.obstacles.forEach(obstacle => {
            this.World.remove(this.world, obstacle);
        });
        this.obstacles = [];

        // Remove walls (except boundaries)
        const boundaries = this.walls.filter(wall => wall.label === 'boundary');
        this.walls.forEach(wall => {
            if (wall.label !== 'boundary') {
                this.World.remove(this.world, wall);
            }
        });
        this.walls = boundaries;
    },

    /**
     * Reset player position and velocity
     */
    resetPlayer(x, y) {
        if (this.player) {
            this.Body.setPosition(this.player, { x, y });
            this.Body.setVelocity(this.player, { x: 0, y: 0 });
            this.Body.setAngularVelocity(this.player, 0);
        }
    },

    /**
     * Get player position
     */
    getPlayerPosition() {
        if (!this.player) return null;
        return {
            x: this.player.position.x,
            y: this.player.position.y
        };
    },

    /**
     * Check if player is in goal
     */
    isPlayerInGoal() {
        if (!this.player || !this.goal) return false;

        const playerPos = this.player.position;
        const goalBounds = this.goal.bounds;

        return (
            playerPos.x >= goalBounds.min.x &&
            playerPos.x <= goalBounds.max.x &&
            playerPos.y >= goalBounds.min.y &&
            playerPos.y <= goalBounds.max.y
        );
    },

    /**
     * Set callbacks
     */
    onGoalReached: null,
    onEnterChargingZone: null,

    /**
     * Destroy physics world
     */
    destroy() {
        if (this.render) {
            this.Render.stop(this.render);
        }

        if (this.engine) {
            this.Engine.clear(this.engine);
        }

        this.clear();
    }
};

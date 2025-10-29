# Celestial Navigator

**Navigate by the Stars** - A mobile-first physics puzzle game that uses real astronomical calculations, your phone's gyroscope, compass, and geolocation to create a unique gameplay experience that adapts to your real-world location and time of day.

## Overview

Celestial Navigator is an innovative puzzle game where you pilot a glowing craft powered by real celestial bodies - the Sun during the day and the Moon at night. Tilt your phone to navigate through increasingly complex levels while managing your energy by facing the actual Sun or Moon in the sky.

## Features

### Core Gameplay
- **Physics-Based Movement**: Tilt your phone to control your craft using realistic physics
- **Real Astronomical Calculations**: Uses SunCalc.js to calculate actual Sun and Moon positions based on your location
- **Day/Night Mechanics**: Game adapts automatically - solar-powered during day, lunar-powered at night
- **Energy Management**: Recharge by pointing your phone toward the real celestial body
- **10 Progressive Levels**: From tutorial to expert challenges

### Device Integration
- **Gyroscope**: Tilt controls for intuitive movement
- **Compass**: Real-time cardinal directions for navigation
- **Geolocation**: Calculates sun/moon positions for your exact location
- **Time-Aware**: Automatically determines day/night based on sun altitude

### Game Features
- **Progressive Difficulty**: 10 levels with increasing complexity
- **Hint System**: 3 progressive hints per level
- **Star Rating**: Earn up to 3 stars based on completion time
- **Progress Tracking**: LocalStorage persistence for scores and progress
- **Arcade Mode**: Virtual sun for indoor testing
- **Manual Location**: Override GPS with custom coordinates

### Visual Design
- **Dynamic Themes**: Bright/warm colors for day, dark/cool for night
- **Particle Effects**: Energy charging, trails, explosions
- **Glow Effects**: Visual feedback for player, goal, and charging zones
- **Starfield**: Animated stars during night mode
- **Responsive Design**: Works on phones 320px-428px wide

## Technology Stack

- **Pure HTML5/CSS3/JavaScript** - No frameworks, works everywhere
- **Matter.js** - 2D physics engine
- **SunCalc.js** - Astronomical calculations
- **Canvas API** - High-performance rendering
- **Device APIs**:
  - DeviceOrientation API
  - DeviceOrientationAbsolute API
  - Geolocation API

## File Structure

```
celestial-navigator/
├── index.html                 # Main HTML file
├── css/
│   └── styles.css            # All styles with day/night themes
└── js/
    ├── main.js               # Entry point and initialization
    ├── game.js               # Core game logic and state management
    ├── ui.js                 # UI screens and interactions
    ├── physics.js            # Matter.js integration
    ├── celestial.js          # Astronomical calculations
    ├── sensors.js            # Device API handlers
    ├── levels.js             # Level definitions
    ├── hints.js              # Hint system
    ├── effects.js            # Visual effects
    └── storage.js            # LocalStorage management
```

## Game Mechanics

### Energy System
- Energy depletes continuously (rate varies by level)
- Recharge by pointing your phone toward the Sun (day) or Moon (night)
- Tolerance: ±45° from celestial body's azimuth
- Charging zones in some levels provide faster recharge

### Controls
- **Tilt**: Move your device in any direction
- **Pause Button**: Pause the game
- **Hint Button**: Get progressive hints
- **Sensitivity**: Adjustable in settings (0.5x - 2.0x)

### Level Progression

1. **First Light** - Tutorial: Learn basic movement
2. **Solar Discovery** - Introduction to energy charging
3. **Cardinal Gates** - Navigate using compass directions
4. **Shadow Dance** - Avoid obstacles while managing energy
5. **Endurance Run** - Long course with strategic charging
6. **Lunar Navigation** - Night mode, moon-powered
7. **Star Alignment** - Precise compass alignment required
8. **Celestial Labyrinth** - Complex maze with multiple paths
9. **Solar Sprint** - Speed challenge
10. **Cosmic Convergence** - Ultimate test of all skills

### Star Rating
- ⭐⭐⭐ : Complete within target time
- ⭐⭐ : Complete within 1.5x target time
- ⭐ : Complete in any time

## Settings

### Gyroscope Sensitivity
Adjust how responsive the craft is to tilting (0.5x - 2.0x)

### Debug Mode
Shows real-time sensor data:
- Device tilt (x, y)
- Compass heading
- Sun/Moon azimuth and altitude
- Current location
- FPS counter

### Arcade Mode
Uses a virtual sun that rotates continuously, perfect for:
- Indoor testing
- Devices without gyroscope
- Development/debugging

### Manual Location
Override GPS with custom coordinates:
- Useful when GPS is unavailable
- Test game at different locations worldwide
- Default: San Francisco (37.7749, -122.4194)

## Browser Support

### Required
- Canvas support
- LocalStorage
- JavaScript ES6+

### Optional (Graceful Degradation)
- DeviceOrientation API (gyroscope)
- Geolocation API (GPS)

### Tested Browsers
- ✅ iOS Safari 13+
- ✅ Android Chrome 80+
- ✅ Mobile Firefox
- ⚠️ Desktop browsers (limited functionality without gyroscope)

## Deployment

### GitHub Pages

1. **Enable GitHub Pages**:
   - Go to repository Settings
   - Navigate to Pages section
   - Select branch: `main` or your deployment branch
   - Select folder: `/` (root)
   - Save

2. **Access your game**:
   - URL: `https://[username].github.io/[repository-name]/`
   - All files are static, no build process needed

3. **HTTPS Required**:
   - Device APIs require HTTPS
   - GitHub Pages automatically provides HTTPS

## Development

### Local Testing

```bash
# Simple HTTP server (Python 3)
python -m http.server 8000

# Or use Node.js
npx http-server

# Or use PHP
php -S localhost:8000
```

**Important**: Device APIs may not work on `localhost`. Use HTTPS or test on actual devices.

### Mobile Testing

1. **iOS**:
   - Deploy to GitHub Pages (HTTPS required)
   - Or use Safari's development tools with HTTPS proxy

2. **Android**:
   - Use Chrome remote debugging
   - Deploy to GitHub Pages for full functionality

### Debug Console

Access debug object in browser console:
```javascript
window.CelestialNavigator
```

Available modules:
- `Game` - Game state and controls
- `Physics` - Physics engine
- `Celestial` - Astronomical calculations
- `Sensors` - Device sensors
- `Storage` - LocalStorage
- `UI` - UI management
- `Levels` - Level data
- `Hints` - Hint system
- `Effects` - Visual effects

## Troubleshooting

### Permissions Not Working
- **iOS 13+**: Requires user gesture to request orientation permission
- **Solution**: Button click triggers permission request
- **Fallback**: Enable Arcade Mode in settings

### GPS Not Available
- Enable Location Services in device settings
- Grant permission when prompted
- **Fallback**: Use Manual Location in settings

### Gyroscope Not Responding
- Check device orientation lock
- Ensure browser supports DeviceOrientation API
- Try adjusting sensitivity in settings
- **Fallback**: Enable Arcade Mode

### Game Runs Slow
- Close background apps
- Lower device brightness (helps with battery)
- Check if other tabs are using resources

## Performance

- **Target**: 60 FPS on modern mobile devices
- **Optimization**:
  - Canvas rendering with Matter.js
  - Particle system with lifecycle management
  - Efficient physics updates
  - RequestAnimationFrame for smooth animations
  - Minimal DOM manipulation during gameplay

## Accessibility

- Touch-friendly buttons (minimum 44px)
- High contrast UI elements
- Clear visual feedback
- Progressive hints
- Adjustable difficulty via settings
- Works without sound (visual-only)
- Supports reduced motion preference

## Future Enhancements

Potential additions:
- More levels (15-20 total)
- Constellation mini-games
- Planet positions (Mars, Venus, etc.)
- Multiplayer challenges
- Level editor
- Custom themes
- Sound effects and music
- Haptic feedback
- Achievements system

## Credits

### Libraries
- [Matter.js](https://brm.io/matter-js/) - 2D physics engine
- [SunCalc](https://github.com/mourner/suncalc) - Sun/moon position calculations

### Inspiration
- Real astronomical phenomena
- Classic physics puzzle games
- Mobile-first game design principles

## License

This project is open source and available for educational purposes.

---

**Enjoy navigating by the stars!** ⭐🌙☀️

# Mario Kart-Style Racing Game - Comprehensive Development Prompt

## Project Overview
Create a complete 3D racing game inspired by Mario Kart, featuring a single spectacular Rainbow Road track with high-quality visuals, smooth gameplay mechanics, and an authentic UI experience.

## Technical Requirements

### Core Technologies
- **Three.js** for 3D rendering and scene management
- **Vite** for fast development and bundling
- **Vanilla JavaScript** (ES6+ modules)
- **HTML5 Canvas** for procedural texture generation
- **CSS3** for polished UI components

### Visual Quality Standards

#### Track Design (Rainbow Road)
1. **Geometry & Layout**
   - Create an elevated, winding track using `CatmullRomCurve3` for smooth curves
   - Implement multiple elevation changes and spirals (2+ full loops)
   - Track width: 15 units with proper banking on turns
   - Length: Sufficient for 3-lap races (200+ curve segments)

2. **Surface Materials**
   - Procedural rainbow gradient texture (ROYGBIV color spectrum)
   - Semi-transparent checkerboard overlay pattern
   - Metallic/reflective surface properties (roughness: 0.3, metalness: 0.7)
   - Glowing emissive edges for futuristic look
   - Animated UV mapping for sense of speed

3. **Environmental Elements**
   - Colorful support pillars beneath track (HSL rainbow gradient)
   - Floating golden rings/coins along the track path
   - Dynamic point lights in various colors positioned around track
   - Starry space background with fog effects
   - Checkered start/finish line with proper texture

4. **Lighting Setup**
   - Ambient light for base illumination (40% intensity)
   - Directional sunlight with soft shadows (PCFSoftShadowMap, 2048x2048)
   - 20+ animated point lights cycling through rainbow colors
   - Emissive materials on decorative elements

#### Kart Models
1. **Player Kart (Red)**
   - Detailed body with cockpit, wheels, spoiler assembly
   - Four visible wheels with proper rotation
   - Rear spoiler with dual supports
   - Engine exhaust with glowing effect
   - Animated flame particle (cone geometry) that pulses with speed
   - Metallic paint finish (roughness: 0.3, metalness: 0.7)
   - Proper shadow casting

2. **AI Opponent Karts (5 total)**
   - Same model as player but different colors:
     - Luigi: Green (#00ff00)
     - Toad: Blue (#0000ff)
     - Yoshi: Yellow (#ffff00)
     - Peach: Pink/Magenta (#ff00ff)
     - Daisy: Cyan (#00ffff)
   - Slightly varied performance characteristics

### Gameplay Mechanics

#### Controls
- **W / Arrow Up**: Accelerate
- **S / Arrow Down**: Brake/Reverse
- **A / D or Arrow Left/Right**: Steer
- **Spacebar**: Drift (when turning)

#### Physics System
1. **Movement**
   - Acceleration: 0.5 units/frame²
   - Braking: 1.0 units/frame²
   - Friction: 0.98 (natural deceleration)
   - Max speed: 200 km/h (displayed in UI)
   - Smooth steering interpolation

2. **Drifting**
   - Activate with Spacebar while turning
   - Builds drift angle based on steering input
   - Slight speed penalty while drifting (0.995 multiplier)
   - Visual kart tilt during drift
   - Automatic drift decay when released

3. **Track Following**
   - Player moves along predefined curve parameter (0-1)
   - Lateral movement allowed via steering (±5 units from center)
   - Drift adds additional lateral offset
   - Automatic lap counting when completing full circuit

#### AI Behavior
- 5 AI karts race independently along track
- Each has slightly different base speed (offset: 0.01-0.05)
- Position calculation based on track progress
- Staggered starting positions to avoid clipping
- Real-time position ranking system

#### Race Structure
- 3 laps total
- Countdown sequence: "READY?" → "SET..." → "GO!"
- Lap counter display (e.g., "LAP 1/3")
- Position tracker (1st, 2nd, 3rd, etc.)
- Finish detection with victory banner

### User Interface (Mario Kart Style)

#### HUD Elements
1. **Speedometer** (Bottom Right)
   - Circular gauge design (150x150px)
   - White/blue gradient background
   - Large digital speed readout (48px, orange #ff6b00)
   - "km/h" label below
   - White border with glow effect
   - Inset shadow for depth

2. **Position Display** (Top Right)
   - Gold/orange gradient background
   - Large position text (36px, e.g., "1st", "2nd")
   - White border with golden glow
   - Rounded corners (10px radius)

3. **Lap Counter** (Top Left)
   - Blue gradient background
   - Current lap out of total (24px, "LAP 1/3")
   - White border with blue glow
   - Consistent styling with other HUD elements

4. **Item Box** (Bottom Left)
   - Square container (100x100px)
   - White/blue gradient background
   - Pulsing animation (scale 1.0 ↔ 1.05 every 0.5s)
   - Rotating item icons: 🍄 ⭐ 🍌 🔴 💨 ⚡
   - Random item changes (5% chance per frame)

5. **Controls Help** (Bottom Center)
   - Semi-transparent black background
   - Key indicators in white boxes
   - Clear instruction text

6. **Start/Race Banner** (Center Screen)
   - Tri-color gradient (red → white → blue)
   - Large bold text (48px)
   - Golden border with strong glow
   - Fade in/out transitions
   - Messages: "READY?", "SET...", "GO!", "FINISHED!"

#### Visual Polish
- All UI elements have pointer-events: none (don't block game view)
- Consistent use of gradients, borders, and shadows
- Text shadows for readability
- Smooth CSS transitions and animations
- Responsive to window resizing

### Camera System
- Third-person follow camera
- Positioned behind and above kart (0, 5, -10 offset)
- Smooth lerp interpolation (0.1 factor)
- Automatically tracks player position and rotation
- Looks at player kart center
- Adjusts aspect ratio on window resize

### Code Architecture

#### File Structure
```
mario-kart/
├── index.html          # Main HTML with embedded CSS
├── main.js            # Game logic and Three.js setup
├── package.json       # Dependencies and scripts
└── vite.config.js     # (optional) Vite configuration
```

#### Key Functions
1. `createRainbowRoad()` - Generates track geometry, materials, decorations
2. `createKart()` - Builds detailed kart model with all components
3. `animate()` - Main game loop (requestAnimationFrame)
4. `updateUI()` - Refreshes HUD elements each frame
5. `showStartBanner()` - Manages race countdown sequence

#### State Management
Centralized `gameState` object tracking:
- Speed, acceleration, braking values
- Steering angle and drift state
- Current lap and total laps
- Race position (1st-6th)
- Track progress (0-1 normalized)
- Item box status and current item
- Race started/finished flags

### Performance Considerations
- Use shared geometries where possible
- Efficient shadow map resolution (2048x2048)
- Limit draw calls with merged geometries
- Object pooling for particles (if expanded)
- Smooth LOD transitions (if adding detail levels)
- 60 FPS target (delta time: 0.016s)

### Enhancement Opportunities
1. **Power-up System**: Implement actual item usage with effects
2. **Sound Effects**: Engine sounds, item collection, music
3. **Multiplayer**: Local split-screen or online multiplayer
4. **Multiple Tracks**: Add more courses beyond Rainbow Road
5. **Character Selection**: Choose different drivers with stats
6. **Kart Customization**: Unlockable parts and colors
7. **Time Trial Mode**: Race against ghosts and best times
8. **Particle Systems**: Enhanced exhaust, drift sparks, item effects
9. **Physics Improvements**: Collision detection, track boundaries
10. **Minimap**: Track overview with player/AI positions

### Build & Deployment
```bash
# Development
npm install
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

### Browser Compatibility
- Modern browsers with WebGL 2.0 support
- Chrome, Firefox, Safari, Edge (latest versions)
- Minimum screen resolution: 1280x720
- Touch controls could be added for mobile

## Success Criteria
✅ Visually stunning Rainbow Road track with rainbow surface and space theme
✅ Detailed, colorful kart models with animated elements
✅ Smooth 60 FPS gameplay with responsive controls
✅ Authentic Mario Kart-style UI with all key HUD elements
✅ Functional racing mechanics (acceleration, steering, drifting)
✅ AI opponents providing competition
✅ Complete race flow (countdown, laps, finish)
✅ Professional code quality with clear organization
✅ Single self-contained implementation (no external assets needed)

## Example Usage Prompt
"Create a Mario Kart-inspired 3D racing game using Three.js and Vite. Build a spectacular Rainbow Road track floating in space with rainbow-colored surface, glowing edges, colorful support pillars, and floating rings. Model detailed karts with metallic finishes, spoilers, and animated exhaust flames. Implement smooth driving physics with acceleration, braking, steering, and drifting mechanics. Add 5 AI opponents in different colored karts. Create an authentic Mario Kart UI with speedometer, position tracker, lap counter, item box with rotating power-ups, and start/finish banners. Include a third-person follow camera, dynamic lighting with shadows, and a complete 3-lap race structure. All code should be in vanilla JavaScript with procedural textures—no external asset dependencies."

---

This prompt template provides comprehensive specifications for recreating or extending this Mario Kart-style racing game project.

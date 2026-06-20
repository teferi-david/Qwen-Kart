import * as THREE from 'three';

// Game State
const gameState = {
    speed: 0,
    maxSpeed: 200,
    acceleration: 0.5,
    braking: 1.0,
    friction: 0.98,
    steering: 0,
    steeringAngle: 0,
    drift: false,
    driftAngle: 0,
    lap: 1,
    totalLaps: 3,
    position: 1,
    trackProgress: 0,
    checkpoints: [],
    currentCheckpoint: 0,
    itemBoxActive: true,
    currentItem: '🍄',
    started: false,
    finished: false
};

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a20);
scene.fog = new THREE.FogExp2(0x0a0a20, 0.002);

// Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
camera.position.set(0, 5, -10);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(50, 100, 50);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 500;
directionalLight.shadow.camera.left = -100;
directionalLight.shadow.camera.right = 100;
directionalLight.shadow.camera.top = 100;
directionalLight.shadow.camera.bottom = -100;
scene.add(directionalLight);

// Add colorful point lights along the track
const pointLights = [];
for (let i = 0; i < 20; i++) {
    const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
    const color = colors[i % colors.length];
    const light = new THREE.PointLight(color, 2, 100);
    light.position.set(Math.sin(i * 0.5) * 100, 10, Math.cos(i * 0.5) * 100);
    scene.add(light);
    pointLights.push(light);
}

// Rainbow Road Track
function createRainbowRoad() {
    const trackGroup = new THREE.Group();
    
    // Create the main track path (spiral/rainbow shape)
    const trackPoints = [];
    const numPoints = 200;
    const radius = 80;
    const height = 60;
    
    for (let i = 0; i <= numPoints; i++) {
        const t = (i / numPoints) * Math.PI * 4; // Two full circles
        const x = Math.cos(t) * radius + Math.sin(t * 2) * 20;
        const z = Math.sin(t) * radius + Math.cos(t * 2) * 20;
        const y = Math.sin(t * 3) * (height / 3) + 10;
        trackPoints.push(new THREE.Vector3(x, y, z));
    }
    
    // Create track geometry using CatmullRomCurve3
    const trackCurve = new THREE.CatmullRomCurve3(trackPoints);
    trackCurve.closed = true;
    
    // Create track surface
    const trackWidth = 15;
    const trackGeometry = new THREE.TubeGeometry(trackCurve, 200, trackWidth, 16, true);
    
    // Create rainbow gradient texture
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // Create rainbow gradient
    const gradient = ctx.createLinearGradient(0, 0, 1024, 0);
    gradient.addColorStop(0, '#ff0000');
    gradient.addColorStop(0.17, '#ff8800');
    gradient.addColorStop(0.33, '#ffff00');
    gradient.addColorStop(0.5, '#00ff00');
    gradient.addColorStop(0.67, '#0088ff');
    gradient.addColorStop(0.83, '#4b0082');
    gradient.addColorStop(1, '#ee82ee');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 512);
    
    // Add checkerboard pattern on top
    ctx.globalAlpha = 0.3;
    const checkSize = 32;
    for (let y = 0; y < 512; y += checkSize) {
        for (let x = 0; x < 1024; x += checkSize) {
            if ((x / checkSize + y / checkSize) % 2 === 0) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(x, y, checkSize, checkSize);
            }
        }
    }
    
    const trackTexture = new THREE.CanvasTexture(canvas);
    trackTexture.wrapS = THREE.RepeatWrapping;
    trackTexture.wrapT = THREE.RepeatWrapping;
    trackTexture.repeat.set(20, 4);
    
    const trackMaterial = new THREE.MeshStandardMaterial({
        map: trackTexture,
        roughness: 0.3,
        metalness: 0.7,
        emissive: 0x222222,
        side: THREE.DoubleSide
    });
    
    const trackMesh = new THREE.Mesh(trackGeometry, trackMaterial);
    trackMesh.receiveShadow = true;
    trackGroup.add(trackMesh);
    
    // Add glowing edges
    const edgeGeometry = new THREE.TubeGeometry(trackCurve, 200, trackWidth + 1, 16, true);
    const edgeMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3,
        side: THREE.BackSide
    });
    const edgeMesh = new THREE.Mesh(edgeGeometry, edgeMaterial);
    trackGroup.add(edgeMesh);
    
    // Add decorative pillars/supports
    for (let i = 0; i < 50; i++) {
        const t = (i / 50) * Math.PI * 4;
        const x = Math.cos(t) * radius + Math.sin(t * 2) * 20;
        const z = Math.sin(t) * radius + Math.cos(t * 2) * 20;
        const y = Math.sin(t * 3) * (height / 3);
        
        const pillarGeometry = new THREE.CylinderGeometry(1, 2, y + 20, 8);
        const pillarMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color().setHSL(i / 50, 1, 0.5),
            roughness: 0.2,
            metalness: 0.8,
            emissive: new THREE.Color().setHSL(i / 50, 1, 0.3)
        });
        const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
        pillar.position.set(x, y / 2 - 10, z);
        pillar.castShadow = true;
        trackGroup.add(pillar);
    }
    
    // Add floating rings/coins along the track
    for (let i = 0; i < 30; i++) {
        const t = (i / 30) * Math.PI * 4 + 0.1;
        const x = Math.cos(t) * radius + Math.sin(t * 2) * 20;
        const z = Math.sin(t) * radius + Math.cos(t * 2) * 20;
        const y = Math.sin(t * 3) * (height / 3) + 15 + Math.sin(i) * 3;
        
        const ringGeometry = new THREE.TorusGeometry(2, 0.3, 8, 16);
        const ringMaterial = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            roughness: 0.1,
            metalness: 1,
            emissive: 0xaa6600
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.set(x, y, z);
        ring.rotation.x = Math.PI / 2;
        trackGroup.add(ring);
    }
    
    // Add start/finish line
    const startLineGeometry = new THREE.PlaneGeometry(trackWidth * 2, 3);
    const startLineMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.5,
        metalness: 0.5
    });
    const startLine = new THREE.Mesh(startLineGeometry, startLineMaterial);
    startLine.position.set(radius, 10.1, 0);
    startLine.rotation.x = -Math.PI / 2;
    trackGroup.add(startLine);
    
    // Add checkered pattern to start line
    const checkeredCanvas = document.createElement('canvas');
    checkeredCanvas.width = 256;
    checkeredCanvas.height = 64;
    const checkCtx = checkeredCanvas.getContext('2d');
    const squareSize = 8;
    for (let y = 0; y < 64; y += squareSize) {
        for (let x = 0; x < 256; x += squareSize) {
            checkCtx.fillStyle = ((x / squareSize + y / squareSize) % 2 === 0) ? '#000000' : '#ffffff';
            checkCtx.fillRect(x, y, squareSize, squareSize);
        }
    }
    const checkeredTexture = new THREE.CanvasTexture(checkeredCanvas);
    startLine.material.map = checkeredTexture;
    startLine.material.needsUpdate = true;
    
    return { group: trackGroup, curve: trackCurve };
}

const { group: trackGroup, curve: trackCurve } = createRainbowRoad();
scene.add(trackGroup);

// Kart Model
function createKart() {
    const kartGroup = new THREE.Group();
    
    // Main body
    const bodyGeometry = new THREE.BoxGeometry(2, 1, 3);
    const bodyMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xff0000,
        roughness: 0.3,
        metalness: 0.7
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    kartGroup.add(body);
    
    // Cockpit
    const cockpitGeometry = new THREE.BoxGeometry(1.5, 0.8, 1.5);
    const cockpitMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x333333,
        roughness: 0.1,
        metalness: 0.9
    });
    const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
    cockpit.position.set(0, 1.8, 0.5);
    cockpit.castShadow = true;
    kartGroup.add(cockpit);
    
    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
    const wheelMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x111111,
        roughness: 0.8,
        metalness: 0.2
    });
    
    const positions = [
        [-1.2, 0.5, 1],
        [1.2, 0.5, 1],
        [-1.2, 0.5, -1],
        [1.2, 0.5, -1]
    ];
    
    positions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.position.set(...pos);
        wheel.rotation.z = Math.PI / 2;
        wheel.castShadow = true;
        kartGroup.add(wheel);
    });
    
    // Spoiler
    const spoilerGeometry = new THREE.BoxGeometry(2.5, 0.2, 0.5);
    const spoilerMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xff0000,
        roughness: 0.3,
        metalness: 0.7
    });
    const spoiler = new THREE.Mesh(spoilerGeometry, spoilerMaterial);
    spoiler.position.set(0, 2.2, -1.2);
    spoiler.castShadow = true;
    kartGroup.add(spoiler);
    
    // Spoiler supports
    const supportGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8);
    const support1 = new THREE.Mesh(supportGeometry, spoilerMaterial);
    support1.position.set(-0.8, 1.8, -1.2);
    support1.castShadow = true;
    kartGroup.add(support1);
    
    const support2 = new THREE.Mesh(supportGeometry, spoilerMaterial);
    support2.position.set(0.8, 1.8, -1.2);
    support2.castShadow = true;
    kartGroup.add(support2);
    
    // Engine/exhaust
    const exhaustGeometry = new THREE.CylinderGeometry(0.3, 0.4, 0.5, 8);
    const exhaustMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x666666,
        roughness: 0.4,
        metalness: 0.8,
        emissive: 0xff4400,
        emissiveIntensity: 0.5
    });
    const exhaust = new THREE.Mesh(exhaustGeometry, exhaustMaterial);
    exhaust.position.set(0, 1.2, -1.6);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.castShadow = true;
    kartGroup.add(exhaust);
    
    // Flame effect (particle-like)
    const flameGeometry = new THREE.ConeGeometry(0.2, 0.8, 8);
    const flameMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xff6600,
        transparent: true,
        opacity: 0.8
    });
    const flame = new THREE.Mesh(flameGeometry, flameMaterial);
    flame.position.set(0, 1.2, -2.2);
    flame.rotation.x = Math.PI / 2;
    kartGroup.add(flame);
    
    // Store flame for animation
    kartGroup.userData.flame = flame;
    
    return kartGroup;
}

const playerKart = createKart();
scene.add(playerKart);

// AI Karts
const aiKarts = [];
const aiColors = [0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
const aiNames = ['Luigi', 'Toad', 'Yoshi', 'Peach', 'Daisy'];

for (let i = 0; i < 5; i++) {
    const aiKart = createKart();
    aiKart.children[0].material.color.setHex(aiColors[i]);
    aiKart.children[6].material.color.setHex(aiColors[i]); // Spoiler
    aiKart.children[7].material.color.setHex(aiColors[i]); // Support 1
    aiKart.children[8].material.color.setHex(aiColors[i]); // Support 2
    
    // Position AI karts at start
    const startPoint = trackCurve.getPointAt(0);
    aiKart.position.copy(startPoint);
    aiKart.position.x += (i + 1) * 3;
    aiKart.position.y += 1;
    
    aiKart.userData = {
        name: aiNames[i],
        speed: 0,
        trackPosition: 0,
        offset: (i + 1) * 0.01
    };
    
    scene.add(aiKart);
    aiKarts.push(aiKart);
}

// Set player start position
const startPoint = trackCurve.getPointAt(0);
playerKart.position.copy(startPoint);
playerKart.position.y = 1;

// Input handling
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    
    if (e.code === 'Space') {
        gameState.drift = true;
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    
    if (e.code === 'Space') {
        gameState.drift = false;
        gameState.driftAngle = 0;
    }
});

// Update UI
function updateUI() {
    document.getElementById('speed-value').textContent = Math.floor(gameState.speed);
    document.getElementById('lap-text').textContent = `LAP ${gameState.lap}/${gameState.totalLaps}`;
    
    let positionText = gameState.position;
    if (gameState.position === 1) positionText += 'st';
    else if (gameState.position === 2) positionText += 'nd';
    else if (gameState.position === 3) positionText += 'rd';
    else positionText += 'th';
    
    document.getElementById('position-text').textContent = positionText;
    
    // Random item rotation
    const items = ['🍄', '⭐', '🍌', '🔴', '💨', '⚡'];
    if (gameState.itemBoxActive && Math.random() > 0.95) {
        gameState.currentItem = items[Math.floor(Math.random() * items.length)];
        document.getElementById('item-icon').textContent = gameState.currentItem;
    }
}

// Show start banner
function showStartBanner() {
    const banner = document.getElementById('start-banner');
    const text = document.getElementById('start-text');
    
    banner.classList.add('visible');
    
    setTimeout(() => { text.textContent = 'SET...'; }, 1000);
    setTimeout(() => { text.textContent = 'GO!'; }, 2000);
    setTimeout(() => { 
        banner.classList.remove('visible');
        gameState.started = true;
    }, 2500);
}

setTimeout(showStartBanner, 1000);

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    const delta = 0.016; // ~60fps
    
    // Player kart controls
    if (gameState.started && !gameState.finished) {
        if (keys['KeyW'] || keys['ArrowUp']) {
            gameState.speed += gameState.acceleration;
        } else if (keys['KeyS'] || keys['ArrowDown']) {
            gameState.speed -= gameState.braking;
        } else {
            gameState.speed *= gameState.friction;
        }
        
        // Steering
        if (keys['KeyA'] || keys['ArrowLeft']) {
            gameState.steeringAngle += 0.03;
        } else if (keys['KeyD'] || keys['ArrowRight']) {
            gameState.steeringAngle -= 0.03;
        } else {
            gameState.steeringAngle *= 0.9;
        }
        
        // Drift mechanics
        if (gameState.drift && Math.abs(gameState.steeringAngle) > 0.1) {
            gameState.driftAngle += gameState.steeringAngle * 0.02;
            gameState.speed *= 0.995; // Slight speed loss while drifting
        } else {
            gameState.driftAngle *= 0.95;
        }
        
        // Clamp values
        gameState.speed = Math.max(0, Math.min(gameState.speed, gameState.maxSpeed));
        gameState.steeringAngle = Math.max(-0.5, Math.min(gameState.steeringAngle, 0.5));
    }
    
    // Move player kart along track
    if (gameState.started && !gameState.finished) {
        const moveSpeed = gameState.speed * 0.0001;
        gameState.trackProgress += moveSpeed;
        
        if (gameState.trackProgress >= 1) {
            gameState.trackProgress = 0;
            gameState.lap++;
            
            if (gameState.lap > gameState.totalLaps) {
                gameState.finished = true;
                document.getElementById('start-text').textContent = 'FINISHED!';
                document.getElementById('start-banner').classList.add('visible');
            }
        }
        
        // Get position on track
        const point = trackCurve.getPointAt(gameState.trackProgress);
        const nextPoint = trackCurve.getPointAt((gameState.trackProgress + 0.01) % 1);
        
        // Calculate direction
        const direction = new THREE.Vector3().subVectors(nextPoint, point).normalize();
        
        // Apply steering (perpendicular to track direction)
        const right = new THREE.Vector3(-direction.z, 0, direction.x).normalize();
        point.add(right.multiplyScalar(gameState.steeringAngle * 5));
        
        // Apply drift
        if (gameState.driftAngle !== 0) {
            point.add(right.multiplyScalar(gameState.driftAngle * 10));
        }
        
        playerKart.position.copy(point);
        playerKart.position.y += 1;
        
        // Rotate kart to face direction
        playerKart.lookAt(nextPoint);
        
        // Add tilt when steering
        playerKart.rotation.z = -gameState.steeringAngle * 0.5;
        
        // Animate flame
        if (gameState.speed > 50) {
            playerKart.userData.flame.scale.setScalar(1 + Math.random() * 0.5);
            playerKart.userData.flame.material.opacity = 0.6 + Math.random() * 0.4;
        } else {
            playerKart.userData.flame.scale.setScalar(0.5);
            playerKart.userData.flame.material.opacity = 0.3;
        }
    }
    
    // Update AI karts
    aiKarts.forEach((aiKart, index) => {
        if (gameState.started && !gameState.finished) {
            aiKart.userData.trackPosition += 0.0005 + aiKart.userData.offset;
            
            if (aiKart.userData.trackPosition >= 1) {
                aiKart.userData.trackPosition = 0;
            }
            
            const aiPoint = trackCurve.getPointAt(aiKart.userData.trackPosition);
            const aiNextPoint = trackCurve.getPointAt((aiKart.userData.trackPosition + 0.01) % 1);
            
            aiKart.position.copy(aiPoint);
            aiKart.position.y = 1 + index * 0.5;
            aiKart.position.x += (index + 1) * 2;
            aiKart.lookAt(aiNextPoint);
        }
    });
    
    // Calculate position
    let playerRank = 1;
    aiKarts.forEach(aiKart => {
        if (aiKart.userData.trackPosition > gameState.trackProgress) {
            playerRank++;
        }
    });
    gameState.position = playerRank;
    
    // Update camera to follow player
    const cameraOffset = new THREE.Vector3(0, 5, -10);
    cameraOffset.applyMatrix4(playerKart.matrixWorld);
    camera.position.lerp(cameraOffset, 0.1);
    camera.lookAt(playerKart.position);
    
    // Animate point lights
    pointLights.forEach((light, i) => {
        light.position.y = 10 + Math.sin(Date.now() * 0.001 + i) * 5;
    });
    
    // Update UI
    updateUI();
    
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start animation
animate();

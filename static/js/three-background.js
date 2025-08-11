/**
 * Three.js 3D Background Animation
 * This script creates beautiful 3D animations for the background of the Decopp AI Studio application
 * with flowing waves, particles, and interactive elements that match the app's theme colors
 */

let scene, camera, renderer;
let particles, particleSystem;
let waveGeometry, waveMaterial, waveMesh;
let animationId;
let mouseX = 0, mouseY = 0;
let windowHalfX = window.innerWidth / 2;
let windowHalfY = window.innerHeight / 2;
const particleCount = 1500;
const particleDistance = 100;

// Initialize the 3D scene
function init3DBackground() {
    // Create scene, camera and renderer
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    // Configure renderer
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0); // Transparent background
    
    // Add renderer to DOM
    const container = document.getElementById('particles-container');
    if (container) {
        // Clear any existing content
        container.innerHTML = '';
        container.appendChild(renderer.domElement);
    } else {
        console.error('Particles container not found');
        return;
    }
    
    // Position camera
    camera.position.z = 30;
    
    // Create particle system
    createParticles();
    
    // Create flowing wave
    createWave();
    
    // Add lights
    addLights();
    
    // Add event listeners
    window.addEventListener('resize', onWindowResize);
    document.addEventListener('mousemove', onMouseMove);
    
    // Start animation loop
    animate();
    
    console.log('3D background initialized');
}

// Create particle system
function createParticles() {
    // Create particle geometry
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    
    // Define colors from the app's theme
    const color1 = new THREE.Color(0x8a2be2); // Purple
    const color2 = new THREE.Color(0x00d4ff); // Cyan
    
    // Create particles with random positions and colors
    for (let i = 0; i < particleCount; i++) {
        // Position
        const x = (Math.random() - 0.5) * particleDistance;
        const y = (Math.random() - 0.5) * particleDistance;
        const z = (Math.random() - 0.5) * particleDistance;
        
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        
        // Color - gradient between two theme colors
        const mixRatio = Math.random();
        const particleColor = new THREE.Color().lerpColors(color1, color2, mixRatio);
        
        colors[i * 3] = particleColor.r;
        colors[i * 3 + 1] = particleColor.g;
        colors[i * 3 + 2] = particleColor.b;
        
        // Size - varied for depth effect
        sizes[i] = Math.random() * 2;
    }
    
    // Add attributes to geometry
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    // Create particle material with custom shader
    const particleMaterial = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0.0 },
            pixelRatio: { value: window.devicePixelRatio }
        },
        vertexShader: `
            uniform float time;
            uniform float pixelRatio;
            attribute float size;
            attribute vec3 color;
            varying vec3 vColor;
            
            void main() {
                vColor = color;
                vec3 pos = position;
                
                // Add subtle movement
                pos.x += sin(time * 0.3 + pos.z * 0.5) * 0.3;
                pos.y += cos(time * 0.2 + pos.x * 0.5) * 0.3;
                
                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                gl_PointSize = size * pixelRatio * (300.0 / -mvPosition.z);
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            varying vec3 vColor;
            
            void main() {
                // Create a circular particle
                float r = distance(gl_PointCoord, vec2(0.5, 0.5));
                if (r > 0.5) discard;
                
                // Soft edge
                float alpha = 1.0 - smoothstep(0.3, 0.5, r);
                
                gl_FragColor = vec4(vColor, alpha);
            }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    
    // Create particle system
    particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleSystem);
}

// Create flowing wave effect
function createWave() {
    // Create wave geometry
    waveGeometry = new THREE.PlaneGeometry(100, 100, 50, 50);
    
    // Create wave material with custom shader
    waveMaterial = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0.0 },
            color1: { value: new THREE.Color(0x8a2be2) },
            color2: { value: new THREE.Color(0x00d4ff) },
            mousePosition: { value: new THREE.Vector2(0, 0) }
        },
        vertexShader: `
            uniform float time;
            uniform vec2 mousePosition;
            varying vec2 vUv;
            varying float vElevation;
            
            void main() {
                vUv = uv;
                
                // Calculate wave effect
                float elevation = sin(position.x * 0.05 + time * 0.5) * 
                                 sin(position.y * 0.05 + time * 0.5) * 2.0;
                
                // Add mouse interaction
                float distanceToMouse = length(position.xy - mousePosition * 50.0);
                float mouseEffect = max(0.0, 5.0 - distanceToMouse);
                elevation += mouseEffect;
                
                vElevation = elevation;
                
                // Apply elevation to z-coordinate
                vec3 newPosition = position;
                newPosition.z += elevation;
                
                gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 color1;
            uniform vec3 color2;
            uniform float time;
            varying vec2 vUv;
            varying float vElevation;
            
            void main() {
                // Create gradient based on elevation and time
                float mixRatio = (vElevation + 2.0) / 4.0;
                mixRatio = clamp(mixRatio, 0.0, 1.0);
                
                // Add time-based color shift
                mixRatio = mixRatio * 0.8 + 0.2 * sin(time * 0.2 + vUv.x * 10.0);
                
                // Mix colors
                vec3 color = mix(color1, color2, mixRatio);
                
                // Add transparency based on elevation
                float alpha = 0.1 + 0.1 * sin(vUv.x * 10.0 + time) + 0.1 * sin(vUv.y * 10.0 + time);
                
                gl_FragColor = vec4(color, alpha * 0.3);
            }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        wireframe: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    
    // Create wave mesh
    waveMesh = new THREE.Mesh(waveGeometry, waveMaterial);
    waveMesh.rotation.x = -Math.PI / 2; // Rotate to horizontal
    waveMesh.position.y = -20; // Position below the scene
    scene.add(waveMesh);
}

// Add lights to the scene
function addLights() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);
    
    // Point lights with theme colors
    const purpleLight = new THREE.PointLight(0x8a2be2, 1, 100);
    purpleLight.position.set(50, 30, 20);
    scene.add(purpleLight);
    
    const cyanLight = new THREE.PointLight(0x00d4ff, 1, 100);
    cyanLight.position.set(-50, -30, 20);
    scene.add(cyanLight);
}

// Handle window resize
function onWindowResize() {
    windowHalfX = window.innerWidth / 2;
    windowHalfY = window.innerHeight / 2;
    
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // Update particle material uniform
    if (particleSystem && particleSystem.material.uniforms) {
        particleSystem.material.uniforms.pixelRatio.value = window.devicePixelRatio;
    }
}

// Handle mouse movement
function onMouseMove(event) {
    // Calculate mouse position in normalized device coordinates
    // (-1 to +1) for both components
    mouseX = (event.clientX - windowHalfX) / windowHalfX;
    mouseY = -(event.clientY - windowHalfY) / windowHalfY;
    
    // Update wave material uniform
    if (waveMaterial && waveMaterial.uniforms) {
        waveMaterial.uniforms.mousePosition.value.set(mouseX, mouseY);
    }
}

// Animation loop
function animate() {
    animationId = requestAnimationFrame(animate);
    
    const time = Date.now() * 0.001; // Convert to seconds
    
    // Update particle system
    if (particleSystem) {
        // Rotate particle system
        particleSystem.rotation.x += 0.0003;
        particleSystem.rotation.y += 0.0005;
        
        // Subtle movement based on mouse position
        particleSystem.rotation.x += mouseY * 0.0002;
        particleSystem.rotation.y += mouseX * 0.0002;
        
        // Update time uniform for shader animation
        if (particleSystem.material.uniforms) {
            particleSystem.material.uniforms.time.value = time;
        }
    }
    
    // Update wave animation
    if (waveMaterial && waveMaterial.uniforms) {
        waveMaterial.uniforms.time.value = time;
    }
    
    // Move camera slightly based on mouse
    camera.position.x += (mouseX * 5 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 5 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);
    
    // Render scene
    renderer.render(scene, camera);
}

// Clean up resources
function dispose3DBackground() {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    window.removeEventListener('resize', onWindowResize);
    document.removeEventListener('mousemove', onMouseMove);
    
    if (particleSystem) {
        scene.remove(particleSystem);
        particleSystem.geometry.dispose();
        particleSystem.material.dispose();
    }
    
    if (waveMesh) {
        scene.remove(waveMesh);
        waveGeometry.dispose();
        waveMaterial.dispose();
    }
    
    if (renderer) {
        renderer.dispose();
    }
    
    scene = null;
    camera = null;
    renderer = null;
    particleSystem = null;
    waveMesh = null;
    waveGeometry = null;
    waveMaterial = null;
    
    console.log('3D background disposed');
}

// Initialize when the DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if Three.js is loaded
    if (typeof THREE === 'undefined') {
        console.error('Three.js is not loaded. Please include the Three.js library.');
        return;
    }
    
    // Initialize 3D background
    init3DBackground();
});
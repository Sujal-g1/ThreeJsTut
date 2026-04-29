import './style.css'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- RGB Shift Shader (from three.js examples) ---
const RGBShiftShader = {
    uniforms: {
        "tDiffuse": { value: null },
        "amount":   { value: 0.0015 },
        "angle":    { value: 0.0 }
    },
    vertexShader: `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }
    `,
    fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float amount;
        uniform float angle;
        varying vec2 vUv;

        void main() {
            vec2 offset = amount * vec2( cos(angle), sin(angle));
            vec4 cr = texture2D(tDiffuse, vUv + offset);
            vec4 cga = texture2D(tDiffuse, vUv);
            vec4 cb = texture2D(tDiffuse, vUv - offset);
            gl_FragColor = vec4(cr.r, cga.g, cb.b, cga.a);
        }
    `
};

// --- Scene setup ---
const scene = new THREE.Scene();

// Blue gradient sky (via HemisphereLight plus large transparent sphere)
const skyColor = new THREE.Color(0x7ecbff);    // light blue for upper
const groundColor = new THREE.Color(0x355fa8); // deeper blue for lower
const hemiLight = new THREE.HemisphereLight(skyColor, groundColor, 1.6); // bright and blue
scene.add(hemiLight);

// Glossy, semi-transparent inner sky-dome for subtle shine
const skyGeo = new THREE.SphereGeometry(40, 40, 32);
const skyMat = new THREE.MeshPhongMaterial({
    color: 0x71bbff,
    shininess: 150,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.13,
    reflectivity: 1
});
const skySphere = new THREE.Mesh(skyGeo, skyMat);
scene.add(skySphere);

// Add a directional light for glossy highlights
const blueKeyLight = new THREE.DirectionalLight(0x7ac8ff, 0.55);
blueKeyLight.position.set(-2, 4, 5);
scene.add(blueKeyLight);

// --- Camera setup ---
const camera = new THREE.PerspectiveCamera(75 , innerWidth / innerHeight, 0.1 , 1000)
camera.position.z = 2.5;

// --- Renderer setup ---
const canvas = document.querySelector('canvas')
const renderer = new THREE.WebGLRenderer({ 
  canvas: canvas , antialias: true, alpha:true 
})
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
renderer.setSize(window.innerWidth, window.innerHeight)

// --- Postprocessing ---
const composer = new EffectComposer(renderer)
const renderPass = new RenderPass(scene, camera)
composer.addPass(renderPass)
const rgbShiftPass = new ShaderPass(RGBShiftShader)
rgbShiftPass.enabled = true;
composer.addPass(rgbShiftPass);

// --- Controls ---
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.dampingFactor = 0.15
controls.enablePan = false
controls.enableZoom = false
controls.autoRotate = false
controls.rotateSpeed = 0.9
controls.minPolarAngle = Math.PI/6;
controls.maxPolarAngle = Math.PI - Math.PI/6;
controls.target.set(0, 0, 0);

composer.render()

// --- Environment Map for Reflection ---
// Load a glossy blue-ish environment HDR for strong reflections
const rgbeLoader = new RGBELoader();
let blueReflectionEnv = null;
rgbeLoader.load(
  // This is a bright blue sky HDR, or you could use a local asset if required for more control.
  'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/studio_small_03_2k.hdr', // A clean light blue studio env, more reflective than sky
  function (texture) {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    blueReflectionEnv = texture;
    scene.environment = blueReflectionEnv;
    // Do NOT set scene.background; preserve blue sky
    // If model is loaded later, this ensures it grabs the envMap at setup
  }
);

// --- GLTF Model (with glossy blue reflection and increased reflectivity) ---
let model = null;
const loader = new GLTFLoader();
loader.load(
  '/DamagedHelmet.gltf',
  function (gltf) {
    model = gltf.scene;
    model.position.set(0, 0, 0);

    // Add blue glossy/reflective material effect
    model.traverse((child) => {
      if (child.isMesh) {
        // Add reflection
        child.material.envMap = blueReflectionEnv; // may be null, will be updated after env loads
        child.material.envMapIntensity = 1.65;     // strong reflection
        if ('metalness' in child.material) child.material.metalness = 0.95;
        if ('roughness' in child.material) child.material.roughness = 0.08; // very glossy
        if ('color' in child.material && !child.material.color.equals(new THREE.Color("white"))) {
          // Add soft blue highlight to diffuse color
          child.material.color.lerp(new THREE.Color(0x8ad5ff), 0.25);
        }
        child.material.needsUpdate = true;
      }
    });

    // If HDR environment comes in later, update again for perfect sync
    if (blueReflectionEnv) {
      model.traverse((child) => {
        if (child.isMesh) {
          child.material.envMap = blueReflectionEnv;
          child.material.needsUpdate = true;
        }
      });
    }

    scene.add(model);

    controls.target.set(0, 0, 0);
    controls.update();
  },
  undefined,
  function (error) {
    console.error('An error happened loading GLTF:', error);
  }
);

// If HDR environment map loads *after* model, update meshes for max reflection
function updateModelEnvMap() {
    if (model && blueReflectionEnv) {
        model.traverse((child) => {
            if (child.isMesh) {
                child.material.envMap = blueReflectionEnv;
                child.material.envMapIntensity = 1.65;
                child.material.needsUpdate = true;
            }
        });
    }
}
rgbeLoader.load(
    'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/studio_small_03_2k.hdr',
    (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        blueReflectionEnv = texture;
        scene.environment = blueReflectionEnv;
        updateModelEnvMap();
    }
);

// --- Enhanced Orbiting (mouse drag emulation) ---
let isPointerDown = false;
let lastPointerX = 0;
let lastPointerY = 0;

canvas.addEventListener('pointerdown', (e) => {
  isPointerDown = true;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointerup', (e) => {
  isPointerDown = false;
  canvas.releasePointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (isPointerDown) {
    const deltaX = (e.clientX - lastPointerX) / window.innerWidth;
    const deltaY = (e.clientY - lastPointerY) / window.innerHeight;

    controls.rotateLeft(deltaX * Math.PI);
    controls.rotateUp(deltaY * Math.PI);

    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    controls.update();
  }
});

// --- Responsive Resize ---
window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight)
    composer.setSize(window.innerWidth, window.innerHeight)
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    controls.update();
});

// --- Animate loop ---
function animate(time) {
    window.requestAnimationFrame(animate)
    controls.update();
    composer.render();
}

animate()
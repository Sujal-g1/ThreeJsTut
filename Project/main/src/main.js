 import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// Import RGBELoader for HDRI lighting
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

// scene
const scene = new THREE.Scene()
  
// camera
const camera = new THREE.PerspectiveCamera( 75 , innerWidth /innerHeight , 0.1 , 1000)
camera.position.z = 5;

// add in the scene 
const canvas = document.querySelector('canvas')
const renderer = new THREE.WebGLRenderer({ canvas: canvas , antialias: true})

renderer.setPixelRatio( Math.min( window.devicePixelRatio , 1.5))
renderer.setSize( window.innerWidth , window.innerHeight)

// Renderer (first draw to clear buffer, GLTF loading is async)
renderer.render( scene , camera)

// Add HDRI Lighting
const rgbeLoader = new RGBELoader();
// Example HDRI from Poly Haven; you can change to another HDR file if preferred
rgbeLoader.load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/golden_gate_hills_1k.hdr', function (texture) {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = texture;
    scene.background = texture;
  }
);

// Responsive resize
window.addEventListener("resize", () => {
    renderer.setSize( window.innerWidth , window.innerHeight)
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix() 
})
  
// Orbit Controls
const controls = new OrbitControls( camera, renderer.domElement );
controls.enableDamping = true  
// controls.autoRotate = true 

// --- Remove cube, add GLTF model ---
const loader = new GLTFLoader();

// Path to DamagedHelmet.gltf should be correct relative to final build/public folder.
// If using Vite or similar, public assets are usually in /public
loader.load(
  '/DamagedHelmet.gltf',
  function ( gltf ) {
    // gltf.scene is the root of the loaded 3D model
    gltf.scene.position.set(0, 0, 0);
    scene.add( gltf.scene );
  },
  undefined,
  function ( error ) {
    console.error( 'An error happened loading GLTF:', error );
  }
);

// Animate loop
function animate(  time) {
    window.requestAnimationFrame(animate) 
    controls.update();  // orbit
    renderer.render( scene, camera );
}
  
animate()
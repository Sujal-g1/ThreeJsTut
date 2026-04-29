import './style.css'

// adding 3d model

import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );

const geometry = new THREE.BoxGeometry( 1, 1, 1 );
const material = new THREE.MeshStandardMaterial( { color: "red" , roughness: 3, metalness: 1 });

const cube = new THREE.Mesh( geometry, material );
// scene.add( cube );
camera.position.z = 5;

const canvas = document.querySelector("canvas")
const renderer = new THREE.WebGLRenderer( { canvas : canvas });
renderer.setSize( window.innerWidth, window.innerHeight );

// --- Add Orbit Controls ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // smooth motion
// controls.autoRotate = true; // uncomment to enable autorotation

// adding HDRI Lighting
const rgbeLoader = new RGBELoader();
rgbeLoader.load( 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/golden_gate_hills_1k.hdr' , function(texture){
    texture.mapping =  THREE.EquirectangularReflectionMapping;
    scene.environment = texture;
    scene.background =  texture;
})

// adding 3d model

const loader = new GLTFLoader();
loader.load('./wooden_box.glb', function ( gltf ) {
    scene.add( gltf.scene );
  });

// resize responsive -------------------------
window.addEventListener("resize", () => {
  renderer.setSize( window.innerWidth , window.innerHeight)
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix() // if not then ele will squeeze or shrink
  // if we change any value of camera then we have to change projection matrix
})

// Animate
function animate( time ) {
  window.requestAnimationFrame(animate) 

  controls.update();

  cube.rotation.x = time / 2000;
  cube.rotation.y = time / 1000;  

  renderer.render( scene, camera );
}

animate()
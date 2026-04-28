import './style.css'

// lil-gui , can make panel for chhedchhaad

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as lil from 'lil-gui' 
// import { roughness } from 'three/tsl';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );

 
/// ================= Using TEXTURE  ================

let loader = new THREE.TextureLoader();

let color = loader.load("./text/color.jpg")
let rough = loader.load("./text/roughness.jpg")
let normalopen = loader.load("./text/normalOpen.jpg")


const geometry = new THREE.BoxGeometry( 3, 1.8, 2 );
// const material = new THREE.MeshStandardMaterial( { color: "red" , roughness: 3, metalness:1, } );

// to set color name it map
const material = new THREE.MeshStandardMaterial( { map: color , roughnessMap: rough, normalMap: normalopen });

const cube = new THREE.Mesh( geometry, material );
scene.add( cube ); 

camera.position.z = 5;


const canvas = document.querySelector("canvas")
const renderer = new THREE.WebGLRenderer( { canvas : canvas });
renderer.setSize( window.innerWidth, window.innerHeight );



// adding a directional light with high intensity
const highIntensityLight = new THREE.DirectionalLight( 0xffffff , 2)
highIntensityLight.position.set(10, 20, 15)
scene.add( highIntensityLight )


// adding studio lights -------------------------

// create a directional light to simulate sunlight
const directionalLight = new THREE.DirectionalLight(0xffffff , 1);
directionalLight.position.set( 5, 10 , 7.5)
scene.add( directionalLight)

// this above alone giving a nice darker shade effect

// create an ambient light to provide a base level of illumination
const ambientLight = new THREE.AmbientLight( 0xffffff , 0.5)
scene.add( ambientLight )

// create a point light to simulate a light bulb
// const pointLight = new THREE.PointLight( 0xffffff, 1, 100)
// pointLight.position.set( 0, 5, 0)
// scene.add(pointLight)


// adding all the light helpers to show from where light is coming---------

// creating a helper for the ambient light
// const directionalLightHelper = new THREE.DirectionalLightHelper( directionalLight , 5)
// scene.add(directionalLightHelper )  

// const ambientLightHelper = new THREE.AmbientLightHelper( ambientLight , 5)
// scene.add( ambientLightHelper)

// create a helper for the point light
// const pointLightHelper  = new  THREE.PointLightHelper( pointLight , 5)
// scene.add( pointLightHelper)
 


// adding lil-gui panel

// creating a GUI panel for material and mesh settings
const gui = new lil.GUI()

// Material settings
const materialFolder = gui.addFolder('Material')
materialFolder.add(material , 'roughness', 0, 1).name('Roughness')
materialFolder.add(material , 'metalness', 0, 1).name('Metalness')
materialFolder.addColor(material , 'color').name('Color')
materialFolder.open()

// Mesh Settings
const meshFolder = gui.addFolder('Mesh')
meshFolder.add(cube.scale , 'x', 0.1 , 5).name('Scale X')
meshFolder.add(cube.scale , 'y', 0.1 , 5).name('Scale Y')
meshFolder.add(cube.scale , 'z', 0.1 , 5).name('Scale Z')

meshFolder.add(cube.position , 'x', -10 , 10).name('Position X')
meshFolder.add(cube.position , 'y', -10 , 10).name('Position Y')
meshFolder.add(cube.position , 'z', -10 , 10).name('Position Z')
meshFolder.open()




// resize responsive -------------------------
window.addEventListener("resize", () => {
  renderer.setSize( window.innerWidth , window.innerHeight)
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix() // if not then ele will squeeze or shrink
  // if we change any value of camera then we have to change projection matrix
})


// -------------------- Orbit Controls
const controls = new OrbitControls( camera, renderer.domElement );
controls.enableDamping = true  // smooth movement


function animate(  time) {
  window.requestAnimationFrame(animate) 
  
  cube.rotation.x = time / 2000;
  cube.rotation.y = time / 1000;  

  controls.update();  // orbit

  renderer.render( scene, camera );
}


animate()
 
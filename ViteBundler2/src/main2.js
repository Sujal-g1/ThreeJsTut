import './style.css'


// sphere geometry


import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );


const geometry = new THREE.SphereGeometry( 1, 10, 10  );
// const geometry = new THREE.SphereGeometry( 1, 5, 10 ,1,1,2 );

// radius- The sphere radius
// Default is 1.

// widthSegments- The number of horizontal segments. Minimum value is 3.
// Default is 32.

// heightSegments-The number of vertical segments. Minimum value is 2.
// Default is 16.

// phiStart- the horizontal starting angle in radians.
// Default is 0.

// phiLength- The horizontal sweep angle size.
// Default is Math.PI*2.

// thetaStart- The vertical starting angle in radians.
// Default is 0.

// thetaLength- The vertical sweep angle size.
// Default is Math.PI.

const material = new THREE.MeshBasicMaterial( { color: 0x00ff00 , wireframe:true} );
// wireframe:true -> hollow 
const cube = new THREE.Mesh( geometry, material );
scene.add( cube );

camera.position.z = 5;


const canvas = document.querySelector("canvas")
const renderer = new THREE.WebGLRenderer( { canvas : canvas });
renderer.setSize( window.innerWidth, window.innerHeight );





// resize responsive ---------------
window.addEventListener("resize", () => {
    renderer.setSize( window.innerWidth , window.innerHeight)
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix() 
  })

const controls = new OrbitControls( camera, renderer.domElement );
controls.enableDamping = true  


function animate(  time) {
  window.requestAnimationFrame(animate) 
  
  cube.rotation.x = time / 2000;
  cube.rotation.y = time / 1000;  
  controls.update();


  renderer.render( scene, camera );
}


animate()
 
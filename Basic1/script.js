
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera( 75 , window.innerWidth / window.innerHeight , 0.1 , 1000)

// 75 → Field of View (FOV)
// Measured in degrees
// Controls how wide the camera can see (like your eyes)
// Smaller value → zoomed in
// Larger value → wide-angle (more scene visible, but more distortion)

// window.innerWidth / window.innerHeight → Aspect Ratio

// 0.1 → Near Clipping Plane
// The closest distance from the camera that will be rendered
// Anything closer than this will NOT be visible

// 100 → Far Clipping Plane
// The farthest distance the camera can see
// Objects beyond this distance are not rendered

camera.position.z = 5  
// now camera moves backward to show the scene
// higher the no. far we are

scene.add(camera) // camera added to scene

const box = new THREE.BoxGeometry( 1, 1, 1) // x y z
const material = new THREE.MeshBasicMaterial( { color: "green" } );

// MeshBasicMaterial defines how the object looks
// color: "red" → sets the cube color

let mesh = new THREE.Mesh( box , material); // box and material added

// mesh.position.y = -2
// in web when y is -ve , it goes down 
// and goes up when +ve , goes up

// mesh.position.x = 1

// mesh.position.z = 1
// Negative z → goes away from camera
// Positive z → comes toward camera

// mesh.rotation.x = 3
// mesh.rotation.y = 2
// mesh.rotation.z = 5

// mesh.rotation.x = Math.PI / 4;
// mesh.rotation.y = Math.PI / 4 ;

// THREE.degToRad() -> convert deg to radians

// means rotate on that axis
// Rotation values are in radians, not degrees

// Rotates around X-axis (left ↔ right axis)
// Effect: cube tilts forward/backward

// Rotates around Y-axis (up ↕ down axis)
// Effect: cube spins left/right (like turning your head)

// Rotates around Z-axis (depth axis)
// Effect: cube spins like a wheel (clockwise/anticlockwise)


// mesh.scale.x = 2
 

scene.add( mesh )

 

const canvas = document.querySelector("#draw")
let renderer = new THREE.WebGLRenderer( { canvas : canvas , antialias:true} ); 
renderer.setSize(  window.innerWidth , window.innerHeight)
renderer.render( scene , camera)
   


// ----------------------- now Animation part -----------------------

let clock = new THREE.Clock();
function animate(){
    window.requestAnimationFrame( animate );
    // computer's capacity to run animation in 1 sec
    renderer.render( scene , camera)
    mesh.rotation.y = clock.getElapsedTime()*5
    // Total time (in seconds) since the clock started
    // at 1 sec → rotation = 1 rad
     
    // mesh.rotation.x += 0.01
    // mesh.rotation.z += 0.01

}

animate()
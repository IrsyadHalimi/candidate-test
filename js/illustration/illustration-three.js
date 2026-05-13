import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function createPoint(position) {
    const geometry = new THREE.BoxGeometry(0.05, 0.05, 0.05);
    const material = new THREE.MeshBasicMaterial({
        color: 0xffffff
    });
    const point = new THREE.Mesh(geometry, material);
    point.position.copy(position);
    scene.add(point);
}

function createTextSprite(message) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 128;
    // transparent background
    context.fillStyle = 'rgba(0,0,0,0)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    // text style
    context.font = 'Bold 40px Arial';
    context.fillStyle = 'white';
    context.textAlign = 'center';
    context.fillText(
        message,
        canvas.width / 2,
        canvas.height / 2
    );
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(1, 0.5, 1);
    return sprite;
}

function createDimensionLine(start, end, text) {
    const points = [start, end];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: 0xffffff
    });
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    // Create text label
    const mid = new THREE.Vector3(
        (start.x + end.x) / 2,
        (start.y + end.y) / 2,
        (start.z + end.z) / 2
    );
    const sprite = createTextSprite(text);
    sprite.position.copy(mid);
    scene.add(sprite);
    createPoint(start);
    createPoint(end);
}

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

// Camera
const camera = new THREE.PerspectiveCamera( 45, window.innerWidth / window.innerHeight, 0.1, 1000 );
camera.position.set( 4, 3, 6 );

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.setPixelRatio( window.devicePixelRatio );
renderer.shadowMap.enabled = true;
document.body.appendChild( renderer.domElement );

// Controls
const controls = new OrbitControls( camera, renderer.domElement );
controls.enableDamping = true;
controls.target.set( 0, 0.5, 0 );

// Axis Helper
const axesHelper = new THREE.AxesHelper( 5 );
scene.add( axesHelper );

// Ambient Light
const ambientLight = new THREE.AmbientLight( 0xffffff, 1.5);
scene.add( ambientLight );

// Directional Light
const directionalLight = new THREE.DirectionalLight( 0xffffff, 2 );
directionalLight.position.set( 5, 10, 7 );
directionalLight.castShadow = true;

scene.add( directionalLight );

// Texture
const textureLoader = new THREE.TextureLoader();
const woodTexture = textureLoader.load( '../model/wood/wood.fbm/Color_A02.jpg' );

woodTexture.wrapS = THREE.RepeatWrapping;
woodTexture.wrapT = THREE.RepeatWrapping;
woodTexture.repeat.set( 4, 4 );

// Load FBX Model
const loader = new FBXLoader();
loader.load( '../model/wood/wood.fbx', 
    function (fbx) {
        fbx.scale.set( 1.5, 1.5, 1.5 );
        fbx.position.set(1.5, 1.5, 1.5);
        fbx.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                child.material = new THREE.MeshStandardMaterial({ map: woodTexture });
            }
        });
        scene.add(fbx);

        // Object Size 
        const box = new THREE.Box3().setFromObject(fbx);
        const size = new THREE.Vector3();
        box.getSize(size);
        
        const center = new THREE.Vector3();
        box.getCenter(center);

        console.log('Width:', size.x);
        console.log('Height:', size.y);
        console.log('Depth:', size.z);

        // Length Dimension Line
        createDimensionLine(
            new THREE.Vector3(
                box.min.x,
                box.min.y,
                box.max.z + 0.2
            ),

            new THREE.Vector3(
                box.max.x,
                box.min.y,
                box.max.z + 0.2
            ),

            size.x.toFixed(2) + 'm'
        );

        // Height Dimension Line
        createDimensionLine(
            new THREE.Vector3(
                box.max.x + 0.2,
                box.min.y,
                box.max.z
            ),

            new THREE.Vector3(
                box.max.x + 0.2,
                box.max.y,
                box.max.z
            ),

            size.y.toFixed(2) + 'm'
        );

        // Depth Dimension Line
        createDimensionLine(
            new THREE.Vector3(
                box.min.x - 0.2,
                box.min.y,
                box.min.z
            ),

            new THREE.Vector3(
                box.min.x - 0.2,
                box.min.y,
                box.max.z
            ),

            size.z.toFixed(2) + 'm'
        );
    },
    function (xhr) {
        console.log( ( xhr.loaded / xhr.total * 100 ) + '% loaded' );
    },
    function (error) {
        console.error( 'FBX Loader Error:', error );
    }
);

// Resize
window.addEventListener( 'resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize( window.innerWidth, window.innerHeight );
});

// Animation Loop
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render( scene, camera );
}

animate();
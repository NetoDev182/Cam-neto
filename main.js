import * as THREE from 'three';

let scene, camera, renderer, cube;
const video = document.getElementById('webcam');

async function init() {
    // 1. SETUP THREE.JS
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // 2. CRIAÇÃO DO PORTAL (Um cubo "infinito")
    // Usamos texturas internas para parecer um quarto dentro do portal
    const geo = new THREE.BoxGeometry(10, 10, 10);
    const mats = [
        new THREE.MeshBasicMaterial({ color: 0xff0055, side: THREE.BackSide, wireframe: true }),
        new THREE.MeshBasicMaterial({ color: 0x00ffcc, side: THREE.BackSide, wireframe: true }),
        new THREE.MeshBasicMaterial({ color: 0x0055ff, side: THREE.BackSide, wireframe: true }),
        new THREE.MeshBasicMaterial({ color: 0xffff00, side: THREE.BackSide, wireframe: true }),
        new THREE.MeshBasicMaterial({ color: 0xff00ff, side: THREE.BackSide, wireframe: true }),
        new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide, wireframe: true }),
    ];
    cube = new THREE.Mesh(geo, mats);
    scene.add(cube);

    // Luzes internas
    const light = new THREE.PointLight(0xffffff, 100);
    scene.add(light);

    // 3. ACESSO À CÂMERA
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "environment" } // Força a câmera traseira
        });
        video.srcObject = stream;
        video.play();
    }

    animate();
}

// 4. CONTROLE PELO GIROSCÓPIO
function onDeviceMove(e) {
    // Convertendo graus do giroscópio para radianos
    // Alpha = bússola, Beta = frente/trás, Gamma = esquerda/direita
    const alpha = e.alpha ? THREE.MathUtils.degToRad(e.alpha) : 0;
    const beta = e.beta ? THREE.MathUtils.degToRad(e.beta) : 0;
    const gamma = e.gamma ? THREE.MathUtils.degToRad(e.gamma) : 0;

    // Criamos um Euler customizado para bater com a orientação do celular
    // O padrão de eixos no mobile é diferente do Three.js
    const euler = new THREE.Euler(beta, alpha, -gamma, 'YXZ');
    camera.quaternion.setFromEuler(euler);
}

// Botão de início (Necessário para pedir permissão no iOS)
document.getElementById('start-ar').addEventListener('click', async () => {
    document.getElementById('start-ar').style.display = 'none';
    
    // Solicitar permissão de movimento (iOS 13+)
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const response = await DeviceOrientationEvent.requestPermission();
        if (response === 'granted') {
            window.addEventListener('deviceorientation', onDeviceMove);
        }
    } else {
        window.addEventListener('deviceorientation', onDeviceMove);
    }
    
    init();
});

function animate() {
    requestAnimationFrame(animate);
    // Faz o cubo pulsar levemente
    cube.scale.setScalar(1 + Math.sin(Date.now() * 0.002) * 0.05);
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});



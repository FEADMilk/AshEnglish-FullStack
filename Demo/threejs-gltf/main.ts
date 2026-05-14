import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

//创建场景
const scene = new THREE.Scene();

//添加环境光
const light = new THREE.DirectionalLight(0xffffff, 100);
light.position.set(100, 100, 100);
scene.add(light);

//加载模型
const loader = new GLTFLoader();
loader.load("./car/scene.gltf", (gltf) => {
  console.log(gltf);
  const childs = gltf.scene.children[0].children[0].children;
  console.log(childs);
  for (const child of childs) {
    console.log(child.name);
    if (child instanceof THREE.Mesh) {
      // child.material.color.set(0x00ff00);
    }
  }
  scene.add(gltf.scene);
});

//创建相机
const camera = new THREE.PerspectiveCamera(
  30,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(0, 0, 20);
scene.add(camera);

//创建渲染器
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
renderer.render(scene, camera);

//创建轨道控制器

const controls = new OrbitControls(camera, renderer.domElement);

const animate = () => {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
};
animate();

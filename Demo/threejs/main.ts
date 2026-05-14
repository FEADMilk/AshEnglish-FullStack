import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// 创建场景
const scene = new THREE.Scene();

// 创建环境光：分为平行光、点光源、聚光灯和环境光；要配合不受环境光影响的材质使用
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// 创建几何体
const geometry = new THREE.BoxGeometry();

// 创建材质：分为基础材质、标准材质、物理材质、着色材质等；要配合环境光使用的材质有：标准材质、物理材质、着色材质；不受环境光影响的材质有：基础材质
/*
    MeshBasicMaterial是一种基本的材质类型，不受光照影响，适用于需要保持颜色不变的对象。
    在这个示例中，我们将立方体的颜色设置为绿色（0x00ff00）。
*/
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });

// 创建网格
const cube = new THREE.Mesh(geometry, material);

// 将网格添加到场景中
scene.add(cube);

// 创建相机
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.z = 5;

// 创建渲染器
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
renderer.render(scene, camera);

// 创建轨道控制器
const controls = new OrbitControls(camera, renderer.domElement);

/**
 * 动画循环函数
 * 使用requestAnimationFrame实现流畅的动画效果
 * 每帧更新立方体的旋转角度并重新渲染场景
 */
function animate() {
  // 递归调用animate函数，创建动画循环
  requestAnimationFrame(animate);

  // 更新轨道控制器
  controls.update();

  // 旋转立方体
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;

  // 渲染场景和相机
  renderer.render(scene, camera);
}
animate();

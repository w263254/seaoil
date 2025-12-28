<!-- src/components/OffshorePlatform.vue -->
<template>
  <!-- 这个组件不需要渲染任何可见的 DOM 元素 -->
  <div style="display: none;"></div>
</template>

<script>
import { inject, onMounted, onBeforeUnmount, ref } from 'vue';
import * as THREE from 'three';

import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'


export default {
  name: "OffshorePlatform",
  setup() {
    // 注入父组件提供的 scene 对象
    const scene = inject('scene');
    const setLoading = inject('setLoading'); // 注入加载状态设置方法
    const modelLoaded = ref(false);
    const cameraIconLoaded = ref(false);

    let model = null; // 用于存储加载的模型对象
    let cylinder;
    let cameraIcon;
    let blinkInterval; // 用于存储闪烁动画的interval ID

    // 创建圆柱体
    const createCylinder = () => {
      if (!scene) {
        console.error("未能注入到场景对象");
        return;
      }
      const geometry = new THREE.CylinderGeometry(10, 10, 50, 32);
      const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
      cylinder = new THREE.Mesh(geometry, material);
      cylinder.position.set(0, 0, 0); // 将圆柱体放置在水面之上

      // 添加标识符
      cylinder.name = 'cylinder';

      //scene.add(cylinder);

      // 圆柱体创建完成，关闭加载指示器
      if (setLoading) {
        setLoading(false);
      }
    };
    // 使用 GLTFLoader 加载模型
    const loadModel = () => {
      if (!scene) {
        console.error("未能注入到场景对象");
        return;
      }

      const gltfLoader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();

      // 配置 DRACO 解码器路径（放置解码器的路径，例如 public 文件夹）
      dracoLoader.setDecoderPath('/draco/'); // 确保将 draco 解码器放在 public/draco/
      gltfLoader.setDRACOLoader(dracoLoader);

      // 加载 GLTF 模型
      gltfLoader.load(
        '/models/HZ-327-J2.gltf', // 模型文件路径，存放于 public/models/ 文件夹下
        (gltf) => {
          model = gltf.scene;
          model.name = 'OffshorePlatformModel';
          model.position.set(130, 60, -115); // 根据需要调整模型位置
          scene.add(model);
          //model.scale.set(.3, 0.3, 0.3); 

          console.log('GLTF 模型加载成功');
          if (setLoading) {
            setLoading(false); // 加载完成后关闭指示器
          }
          modelLoaded.value = true;
        },
        (xhr) => {
          console.log(`模型加载进度: ${(xhr.loaded / xhr.total) * 100}%`);
        },
        (error) => {
          console.error('GLTF 模型加载失败:', error);
        }
      );
    };

    // 高亮闪烁效果函数
    const highlightBlink = () => {
      if (!cameraIcon) return;
      
      let isHighlighted = false;
      blinkInterval = setInterval(() => {
        if (cameraIcon) {
          isHighlighted = !isHighlighted;
          cameraIcon.traverse((child) => {
            if (child.isMesh) {
              child.material.emissive.set(isHighlighted ? 0xff0000 : 0x000000); // 红色高亮
            }
          });
        }
      }, 500); // 每500毫秒切换一次高亮
    };

    // 修改加载摄像头模型的函数
    const loadCameraIcon = () => {
      const gltfLoader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('/draco/');
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        '/models/camera/scene.gltf',
        (gltf) => {
          cameraIcon = gltf.scene;
          cameraIcon.name = 'CameraIcon';
          cameraIcon.traverse((child) => {
            if (child.isMesh) {
              child.name = 'CameraIcon';
              child.material.emissive = new THREE.Color(0x000000); // 初始化无高亮
            }
          });
          
          cameraIcon.scale.set(1, 1, 1);
          cameraIcon.position.set(50, 100, 25);
          cameraIcon.rotation.y = Math.PI / 4;
          
          scene.add(cameraIcon);
          console.log('Camera icon loaded successfully');
          
          // 开始高亮闪烁效果
          highlightBlink();
          cameraIconLoaded.value = true;
        },
        (xhr) => {
          console.log(`Camera icon loading: ${(xhr.loaded / xhr.total) * 100}%`);
        },
        (error) => {
          console.error('Error loading camera icon:', error);
        }
      );
    };

    // 修改清理函数
    const removeObjects = () => {
      if (blinkInterval) {
        clearInterval(blinkInterval);
        blinkInterval = null;
      }

      if (cylinder) {
        scene.remove(cylinder);
        cylinder.geometry.dispose();
        cylinder.material.dispose();
        cylinder = null;
      }
      if (model) {
        scene.remove(model);
        model.traverse((child) => {
          if (child.isMesh) {
            child.geometry.dispose();
            child.material.dispose();
          }
        });
        model = null;
      }
      if (cameraIcon) {
        scene.remove(cameraIcon);
        cameraIcon.traverse((child) => {
          if (child.isMesh) {
            child.geometry.dispose();
            child.material.dispose();
          }
        });
        cameraIcon = null;
      }
    };

    // 生命周期钩子：组件挂载时添加圆柱体
    onMounted(() => {
      createCylinder();
      loadModel();
      loadCameraIcon();  // 加载摄像头模型
    });

    // 生命周期钩子：组件卸载前移除圆柱体
    onBeforeUnmount(() => {
      removeObjects();
    });

    return {
      modelLoaded,
      cameraIconLoaded
    };
  }
};
</script>

<style scoped>
/* 无需样式 */
</style>

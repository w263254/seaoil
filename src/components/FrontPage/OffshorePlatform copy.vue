<!-- src/components/OffshorePlatform.vue -->
<template>
  <!-- 这个组件不需要渲染任何可见的 DOM 元素 -->
  <div style="display: none;"></div>
</template>

<script>
import { inject, onMounted, onBeforeUnmount } from 'vue';
import * as THREE from 'three';

import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'


export default {
  name: "OffshorePlatform",
  setup() {
    // 注入父组件提供的 scene 对象
    const scene = inject('scene');
    const setLoading = inject('setLoading'); // 注入加载状态设置方法

    let model = null; // 用于存储加载的模型对象
    let cylinder;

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
      cylinder.name = 'OffshorePlatform';

      scene.add(cylinder);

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
        '/models/HZ.gltf', // 模型文件路径，存放于 public/models/ 文件夹下
        (gltf) => {
          model = gltf.scene;
          model.name = 'OffshorePlatformModel';
          model.position.set(130, 60, -115); // 根据需要调整模型位置
          scene.add(model);

          console.log('GLTF 模型加载成功');
          if (setLoading) {
            setLoading(false); // 加载完成后关闭指示器
          }
        },
        (xhr) => {
          console.log(`模型加载进度: ${(xhr.loaded / xhr.total) * 100}%`);
        },
        (error) => {
          console.error('GLTF 模型加载失败:', error);
        }
      );
    };

    // 移除圆柱体
    const removeCylinder = () => {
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

    };

    // 生命周期钩子：组件挂载时添加圆柱体
    onMounted(() => {
      createCylinder();
      loadModel();
    });

    // 生命周期钩子：组件卸载前移除圆柱体
    onBeforeUnmount(() => {
      removeCylinder();
    });

    return {};
  }
};
</script>

<style scoped>
/* 无需样式 */
</style>

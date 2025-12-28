<!-- src/components/CameraModel.vue -->
<template>
  <div style="display: none;"></div>
</template>

<script>
import { inject, onMounted, onBeforeUnmount, shallowRef, watch } from 'vue';
import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export default {
  name: "CameraModel",
  props: {
    position: {
      type: Object,
      default: () => ({ x: 0, y: 0, z: 0 })
    },
    rotation: {
      type: Object,
      default: () => ({ x: 0, y: 0, z: 0 })
    },
    scale: {
      type: Object,
      default: () => ({ x: 1, y: 1, z: 1 })
    },
    name: {
      type: String,
      default: 'CameraIcon'
    },
    enableBlink: {
      type: Boolean,
      default: false
    },
    blinkColor: {
      type: String,
      default: '#ff0000'
    },
    blinkInterval: {
      type: Number,
      default: 500
    }
  },
  setup(props) {
    const scene = inject('scene');
    const cameraModel = shallowRef(null);
    let blinkInterval = null;

    const loadCameraModel = () => {
      if (!scene) {
        console.error("未能注入到场景对象");
        return;
      }

      const gltfLoader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('/draco/');
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        '/models/camera/scene.gltf',
        (gltf) => {
          const model = gltf.scene.clone();
          model.name = props.name;
          
          // 设置位置
          model.position.set(
            props.position.x,
            props.position.y,
            props.position.z
          );
          
          // 设置旋转
          model.rotation.set(
            props.rotation.x,
            props.rotation.y,
            props.rotation.z
          );
          
          // 设置缩放
          model.scale.set(
            props.scale.x,
            props.scale.y,
            props.scale.z
          );

          // 设置材质属性
          model.traverse((child) => {
            if (child.isMesh) {
              child.name = props.name;
              child.material = child.material.clone();
              child.material.emissive = new THREE.Color(0x000000);
              child.material.needsUpdate = true;
            }
          });
          
          // 确保模型可以更新
          model.updateMatrix();
          model.updateMatrixWorld();
          
          scene.add(model);
          cameraModel.value = model;
          //console.log(`Camera model ${props.name} loaded successfully`);

          // 如果启用了闪烁效果
          if (props.enableBlink) {
            startBlink();
          }
        }
      );
    };

    const startBlink = () => {
      if (!cameraModel.value) return;
      
      // 如果已经有闪烁效果在运行，先停止它
      stopBlink();
      
      // 将十六进制颜色字符串转换为 Three.js Color 对象
      const blinkColor = new THREE.Color(props.blinkColor);
      
      let isHighlighted = false;
      blinkInterval = setInterval(() => {
        if (cameraModel.value) {
          isHighlighted = !isHighlighted;
          cameraModel.value.traverse((child) => {
            if (child.isMesh) {
              child.material.emissive.set(isHighlighted ? blinkColor : 0x000000);
              child.material.needsUpdate = true;
            }
          });
        }
      }, props.blinkInterval);
    };

    const stopBlink = () => {
      if (blinkInterval) {
        clearInterval(blinkInterval);
        blinkInterval = null;
      }
      // 重置材质发光
      if (cameraModel.value) {
        cameraModel.value.traverse((child) => {
          if (child.isMesh) {
            child.material.emissive.set(0x000000);
            child.material.needsUpdate = true;
          }
        });
      }
    };

    // 监听 enableBlink 的变化
    watch(() => props.enableBlink, (newValue) => {
      console.log(`Camera ${props.name} blink status changed to:`, newValue);
      if (newValue) {
        startBlink();
      } else {
        stopBlink();
      }
    });

    const removeCamera = () => {
      stopBlink();
      if (cameraModel.value) {
        scene.remove(cameraModel.value);
        cameraModel.value.traverse((child) => {
          if (child.isMesh) {
            child.geometry.dispose();
            child.material.dispose();
          }
        });
        cameraModel.value = null;
      }
    };

    onMounted(() => {
      loadCameraModel();
    });

    onBeforeUnmount(() => {
      removeCamera();
    });

    return {};
  }
};
</script>

<style scoped>
/* 无需样式 */
</style> 
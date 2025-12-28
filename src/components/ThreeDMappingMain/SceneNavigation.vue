<!-- 场景漫游组件 -->
<template>
  <div class="scene-navigation-container">
    <!-- 视角选择控制面板 -->
    <div class="perspective-control">
      <span class="perspective-title">视角选择：</span>
      <el-radio-group v-model="perspectiveType" @change="handlePerspectiveChange" size="small">
        <el-radio-button :label="1" @click="handleReSelectLayer">第一视角</el-radio-button>
        <el-radio-button :label="3">第三视角</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 层级选择下拉框 -->
    <div v-show="showLayerSelection" class="layer-selection">
      <el-radio-group v-model="selectedLayer" @change="handleLayerChange">
        <div class="layer-row">
          <el-radio label="upper">上层</el-radio>
          <el-radio label="intermediate">中层</el-radio>
          <el-radio label="lower">下层</el-radio>
        </div>
        <div class="layer-row">
          <el-radio label="middle1">夹层1</el-radio>
          <el-radio label="middle2">夹层2</el-radio>
        </div>
      </el-radio-group>
    </div>

    <!-- 操作提示面板 -->
    <div v-show="firstPersonMode" class="operation-tips">
      <h3>第一视角操作说明</h3>
      <ul>
        <li v-for="(tip, index) in operationTips" :key="index">{{ tip }}</li>
      </ul>
    </div>

    <!-- 模式切换提示 -->
    <div v-show="showModeTip" class="mode-tip">
      {{ modeTipMessage }}
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import * as THREE from 'three';
import { ElRadioGroup, ElRadioButton, ElRadio } from 'element-plus';
import 'element-plus/dist/index.css';

export default {
  name: 'SceneNavigation',
  components: {
    ElRadioGroup,
    ElRadioButton,
    ElRadio,
  },
  props: {
    camera: {
      type: Object,
      required: true
    },
    controls: {
      type: Object,
      required: true
    },
    renderer: {
      type: Object,
      required: true
    }
  },
  emits: ['perspective-change', 'update-camera', 'update-controls'],
  setup(props, { emit }) {
    console.log('SceneNavigation setup 开始执行');
    
    // 视角和层级控制
    const perspectiveType = ref(3);
    const selectedLayer = ref('upper'); // 默认选中上层
    const showLayerSelection = ref(false);

    // 第一视角漫游相关变量
    const firstPersonMode = ref(false);
    const canMove = ref(false); // 是否可以移动的标志
    const moveSpeed = 0.5; // 前进后退速度
    const strafeSpeed = 0.2; // 左右移动速度
    const currentHeight = ref(0); // 当前高度
    const moveDirection = ref({
      forward: false,
      backward: false,
      left: false,
      right: false
    });
    const cameraRotation = ref(0); // 相机水平旋转角度（弧度）
    const mouseSensitivity = 0.002; // 鼠标灵敏度
    const isRotationMode = ref(false); // 是否处于旋转模式
    const showModeTip = ref(false); // 是否显示模式提示
    const modeTipMessage = ref(''); // 模式提示消息
    const isMouseDown = ref(false); // 是否按住鼠标左键

    // 更新第一视角移动
    const updateFirstPersonMovement = () => {
      if (!firstPersonMode.value || !canMove.value) return;

      // 获取相机的前向向量和右向量
      const forward = new THREE.Vector3(0, 0, -1);
      const right = new THREE.Vector3(1, 0, 0);
      forward.applyQuaternion(props.camera.quaternion);
      right.applyQuaternion(props.camera.quaternion);

      const moveVector = new THREE.Vector3();
      
      if (moveDirection.value.forward) {
        moveVector.add(forward.multiplyScalar(moveSpeed));
      }
      if (moveDirection.value.backward) {
        moveVector.add(forward.multiplyScalar(-moveSpeed));
      }
      if (moveDirection.value.left) {
        moveVector.add(right.multiplyScalar(-strafeSpeed));
      }
      if (moveDirection.value.right) {
        moveVector.add(right.multiplyScalar(strafeSpeed));
      }

      // 计算新的相机位置
      const newPosition = {
        x: props.camera.position.x + moveVector.x,
        y: currentHeight.value,
        z: props.camera.position.z + moveVector.z
      };

      // 发出更新事件
      emit('update-camera', {
        position: newPosition,
        rotation: cameraRotation.value
      });

      // 更新相机朝向
      updateCameraOrientation();
    };

    // 根据 layer 值移动相机
    function moveCameraToLayer(layer) {
      console.log('移动相机到层级:', layer);
      let height = 0;
      let x = -20;  // 默认x坐标
      let z = 20;   // 默认z坐标
      
      switch (layer) {
        case 'upper':
          height = 43.5;
          x = -20;
          z = 20;
          break;
        case 'middle1':
          height = 38.5;
          x = -20;
          z = 20;
          break;
        case 'middle2':
          height = 35.5;
          x = -20;
          z = 20;
          break;
        case 'intermediate':
          height = 34.5;
          x = -20;
          z = 20;
          break;
        case 'lower':
          height = 28;
          x = -20;
          z = 20;
          break;
      }
      currentHeight.value = height;
      
      // 发出更新事件
      emit('update-camera', {
        position: { x, y: height, z },
        rotation: 0
      });

      cameraRotation.value = 0; // 重置旋转角度
      updateCameraOrientation();
      
      // 允许移动
      canMove.value = true;
    }

    // 更新相机朝向
    function updateCameraOrientation() {
      // 创建四元数
      const quaternion = new THREE.Quaternion();
      // 设置相机旋转
      quaternion.setFromEuler(new THREE.Euler(0, cameraRotation.value, 0));
      
      // 计算前向向量
      const forward = new THREE.Vector3(0, 0, -1);
      forward.applyQuaternion(quaternion);
      
      // 计算目标点
      const targetPosition = new THREE.Vector3(
        props.camera.position.x + forward.x * 20,
        currentHeight.value,
        props.camera.position.z + forward.z * 20
      );

      // 发出更新事件
      emit('update-camera', {
        position: props.camera.position,
        rotation: cameraRotation.value,
        target: targetPosition
      });
    }

    // 处理鼠标按下事件
    const handleMouseDown = (event) => {
      if (!firstPersonMode.value || isRotationMode.value) return;
      if (event.button === 0) { // 左键
        isMouseDown.value = true;
      }
    };

    // 处理鼠标松开事件
    const handleMouseUp = (event) => {
      if (!firstPersonMode.value || isRotationMode.value) return;
      if (event.button === 0) { // 左键
        isMouseDown.value = false;
      }
    };

    // 处理鼠标移动事件
    const handleMouseMove = (event) => {
      if (!firstPersonMode.value) return;

      if (isRotationMode.value) {
        // 旋转模式下的鼠标移动处理
        const deltaX = event.movementX || 0;
        cameraRotation.value -= deltaX * mouseSensitivity;
        updateCameraOrientation();
      } else if (isMouseDown.value) {
        // 非旋转模式下，按住左键时的鼠标移动处理
        const deltaX = event.movementX || 0;
        cameraRotation.value -= deltaX * mouseSensitivity;
        updateCameraOrientation();
      }
    };

    // 显示模式提示
    const showModeTipMessage = (isEntering) => {
      modeTipMessage.value = isEntering ? '已进入视角旋转模式' : '已退出视角旋转模式';
      showModeTip.value = true;
      setTimeout(() => {
        showModeTip.value = false;
      }, 1500); // 1.5秒后自动隐藏
    };

    // 处理键盘按下事件
    const handleKeyDown = (event) => {
      if (!firstPersonMode.value) return;

      switch (event.key.toLowerCase()) {
        case 'w':
          moveDirection.value.forward = true;
          break;
        case 's':
          moveDirection.value.backward = true;
          break;
        case 'a':
          moveDirection.value.left = true;
          break;
        case 'd':
          moveDirection.value.right = true;
          break;
        case 'e':
          // 切换旋转模式
          isRotationMode.value = !isRotationMode.value;
          if (isRotationMode.value) {
            // 进入旋转模式时，请求锁定鼠标
            if (props.renderer && props.renderer.domElement) {
              props.renderer.domElement.requestPointerLock();
            }
            // 显示进入模式提示
            showModeTipMessage(true);
          } else {
            // 退出旋转模式时，退出鼠标锁定
            document.exitPointerLock();
            // 显示退出模式提示
            showModeTipMessage(false);
          }
          break;
      }
    };

    // 处理键盘松开事件
    const handleKeyUp = (event) => {
      if (!firstPersonMode.value) return;

      switch (event.key.toLowerCase()) {
        case 'w':
          moveDirection.value.forward = false;
          break;
        case 's':
          moveDirection.value.backward = false;
          break;
        case 'a':
          moveDirection.value.left = false;
          break;
        case 'd':
          moveDirection.value.right = false;
          break;
      }
    };

    // 处理视角切换
    const handlePerspectiveChange = (val) => {
      console.log('视角切换处理:', val);
      perspectiveType.value = val; // 更新本地状态
      
      if (val === 1) {
        // 切换到第一视角
        firstPersonMode.value = true;
        canMove.value = false;
        isRotationMode.value = false;
        // 发出更新事件
        emit('update-controls', { enabled: false });
        // 添加鼠标事件监听
        if (props.renderer && props.renderer.domElement) {
          props.renderer.domElement.addEventListener('mousemove', handleMouseMove);
        }
        // 显示层级选择面板
        showLayerSelection.value = true;
      } else {
        // 切换到第三视角
        firstPersonMode.value = false;
        canMove.value = false;
        isRotationMode.value = false;
        // 如果处于旋转模式，退出鼠标锁定
        if (document.pointerLockElement === props.renderer?.domElement) {
          document.exitPointerLock();
        }
        // 发出更新事件
        emit('update-controls', { enabled: true });
        // 移除鼠标事件监听
        if (props.renderer && props.renderer.domElement) {
          props.renderer.domElement.removeEventListener('mousemove', handleMouseMove);
        }
        // 隐藏层级选择面板
        showLayerSelection.value = false;
        // 恢复到第三视角预设
        emit('update-camera', {
          position: { x: -82.8, y: 60.0, z: 86.1 },
          target: { x: 3.87, y: 40.13, z: -21.07 }
        });
      }
      emit('perspective-change', val);
    };

    // 处理层级变更
    function handleLayerChange(layer) {
      console.log('层级变更:', layer);
      selectedLayer.value = layer; // 更新本地状态
      moveCameraToLayer(layer);
      // 选择完层级后隐藏层级选择面板
      showLayerSelection.value = false;
    }

    // 添加重新选择层级的方法
    const handleReSelectLayer = () => {
      if (firstPersonMode.value) {
        showLayerSelection.value = true;
      }
    };

    // 更新操作提示面板
    const operationTips = [
      'WASD 键：W 前进, S 后退, A 向左, D 向右',
      'E 键：切换视角旋转模式 (鼠标将被锁定/解锁)',
      'ESC 键：关闭视频窗口',
      '如需重新选择层级，请点击"第一视角"按钮'
    ];

    // 添加动画循环
    let animationFrameId = null;
    const animate = () => {
      if (firstPersonMode.value) {
        updateFirstPersonMovement();
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    // 组件挂载时添加事件监听和启动动画循环
    onMounted(() => {
      console.log('SceneNavigation 组件已挂载');
      console.log('组件状态:', {
        camera: !!props.camera,
        controls: !!props.controls,
        renderer: !!props.renderer
      });
      // 确保 renderer 存在
      if (props.renderer && props.renderer.domElement) {
        props.renderer.domElement.addEventListener('mousedown', handleMouseDown);
        props.renderer.domElement.addEventListener('mouseup', handleMouseUp);
      }
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      
      // 启动动画循环
      animate();
    });

    // 组件卸载时移除事件监听和停止动画循环
    onBeforeUnmount(() => {
      // 确保 renderer 存在
      if (props.renderer && props.renderer.domElement) {
        props.renderer.domElement.removeEventListener('mousedown', handleMouseDown);
        props.renderer.domElement.removeEventListener('mouseup', handleMouseUp);
      }
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      
      // 停止动画循环
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    });

    return {
      perspectiveType,
      selectedLayer,
      showLayerSelection,
      firstPersonMode,
      operationTips,
      showModeTip,
      modeTipMessage,
      handlePerspectiveChange,
      handleLayerChange,
      handleReSelectLayer,
      updateFirstPersonMovement
    };
  }
};
</script>

<style scoped>
.scene-navigation-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* 视角选择控制面板样式 */
.perspective-control {
  position: absolute;
  top: 60px;
  right: 20px;
  z-index: 100;
  display: flex;
  align-items: center;
  gap: 12px;
  pointer-events: auto;
}

/* 标题通用样式 */
.perspective-title {
  display: inline-block;
  width: 80px;
  text-align: right;
  color: #fff;
  font-size: 14px;
  margin: 0;
  padding: 0;
}

/* 视角选择按钮样式 */
.perspective-control :deep(.el-radio-button__inner) {
  width: 89px;
  text-align: center;
}

/* 层级选择样式 */
.layer-selection {
  position: absolute;
  top: 100px;
  right: 20px;
  z-index: 9999;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 12px;
  border-radius: 4px;
  pointer-events: auto;
}

.layer-selection :deep(.el-radio-group) {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.layer-row {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.layer-selection :deep(.el-radio) {
  margin-right: 0;
  color: #fff;
}

.layer-selection :deep(.el-radio__input.is-checked .el-radio__inner) {
  background-color: #409EFF;
  border-color: #409EFF;
}

.layer-selection :deep(.el-radio__input.is-checked + .el-radio__label) {
  color: #409EFF;
}

/* 操作提示面板样式 */
.operation-tips {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background-color: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 15px;
  border-radius: 8px;
  z-index: 1000;
  min-width: 200px;
  pointer-events: auto;
}

.operation-tips h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #409EFF;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  padding-bottom: 8px;
}

.operation-tips ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.operation-tips li {
  margin: 8px 0;
  font-size: 14px;
  line-height: 1.4;
}

.operation-tips li:before {
  content: "•";
  color: #409EFF;
  margin-right: 8px;
}

/* 模式切换提示样式 */
.mode-tip {
  position: absolute;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  z-index: 1000;
  pointer-events: none;
  animation: fadeInOut 1.5s ease-in-out;
}

@keyframes fadeInOut {
  0% {
    opacity: 0;
    transform: translate(-50%, 20px);
  }
  20% {
    opacity: 1;
    transform: translate(-50%, 0);
  }
  80% {
    opacity: 1;
    transform: translate(-50%, 0);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -20px);
  }
}
</style> 
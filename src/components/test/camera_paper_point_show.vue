<template>
  <div class="viewer">
    <el-select v-model="selectedDrawing" placeholder="选择图纸" style="width: 200px" @change="loadCoordinates">
      <el-option label="lower_deck" value="lower_deck" />
      <el-option label="middle_deck" value="middle_deck" />
    </el-select>

    <div class="map-wrapper" ref="mapRef">
      <img :src="`/tuzhi/${imageMap[selectedDrawing]}`" class="map-img" ref="mapImg" />

      <div
        v-for="cam in cameras"
        :key="cam.id"
        class="camera-marker"
        :class="getMarkerClass(cam)"
        :style="getMarkerStyle(cam)"
        @click="selectCamera(cam)"
      >
        <el-icon size="18"><location-filled /></el-icon>
      </div>

      <!-- 算法选择弹出面板 -->
      <div v-if="activeCamera" class="algo-panel" :style="getPopupStyle(activeCamera)">
        <div class="algo-title">选择算法：</div>
        <el-checkbox-group v-model="selectedAlgorithms">
          <el-checkbox
            v-for="algo in getAlgorithmsByCamera(activeCamera)"
            :key="algo"
            :label="algo"
          >
            {{ algo }}
          </el-checkbox>
        </el-checkbox-group>
        <div style="text-align:right; margin-top: 6px;">
          <el-button size="small" type="primary" @click="confirmSelection">保存</el-button>
          <el-button size="small" type="text" @click="closeSelector">关闭</el-button>
        </div>
      </div>
    </div>
  </div>
</template>





<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { ElSelect, ElOption, ElIcon, ElButton, ElCheckbox, ElCheckboxGroup } from 'element-plus'
import { LocationFilled } from '@element-plus/icons-vue'

const selectedDrawing = ref('')
const selectedCameraId = ref(null)
const cameras = ref([])
const activeCamera = ref(null)
const selectedAlgorithms = ref([]) // 多选算法绑定

const mapImg = ref(null)

const imageMap = {
  'lower_deck': '下甲板.jpg',
  'middle_deck': '中甲板及夹层.jpg'
}

// 定义算法类型
const algorithmMap = {
  default: ['火焰识别', '烟雾识别', '渗水识别'],
  redInfra: ['泄露识别（红外）'],
  visibleLeak: ['泄露识别（可见光）']
}

const getAlgorithmsByCamera = (cam) => {
  const no = cam.cameraNo
  if (no === '36' || no === '44') return algorithmMap.redInfra
  if (no === '33' || no === '35') return algorithmMap.visibleLeak
  return algorithmMap.default
}

const loadCoordinates = async () => {
  if (!selectedDrawing.value) return
  try {
    const res = await axios.get(`/api/seacamera/drawing_points?drawing=${encodeURIComponent(selectedDrawing.value)}`)
    cameras.value = res.data
  } catch (err) {
    console.error('加载坐标失败:', err)
  }
}

const getMarkerStyle = (cam) => ({
  position: 'absolute',
  left: `${cam.xpercent}%`,
  top: `${cam.ypercent}%`,
  transform: 'translate(-50%, -50%)'
})

const getPopupStyle = (cam) => ({
  position: 'absolute',
  left: `${cam.xpercent}%`,
  top: `${cam.ypercent}%`,
  transform: 'translate(-50%, -50%) translateY(-70px)',
  background: '#fff',
  padding: '10px',
  border: '1px solid #ccc',
  borderRadius: '6px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  zIndex: 999
})

const getMarkerClass = (cam) => {
  if (selectedCameraId.value === cam.id) return 'selected-marker'
  return cam.isInstalled ? 'installed-marker' : 'uninstalled-marker'
}

const selectCamera = (cam) => {
  selectedCameraId.value = cam.id
  activeCamera.value = cam
  selectedAlgorithms.value = [] // 清空或加载之前的算法配置
}

const closeSelector = () => {
  activeCamera.value = null
}

const confirmSelection = () => {
  console.log(`✅ 摄像头 ${activeCamera.value.cameraNo} 选择算法:`, selectedAlgorithms.value)
  // TODO: 提交 selectedAlgorithms 到后端
  closeSelector()
}



</script>

<style scoped>
.viewer {
  padding: 16px;
}

.map-wrapper {
  position: relative;
  width: 100%;
  max-width: 1000px;
  margin-top: 16px;
}

.map-img {
  width: 100%;
  display: block;
}

.camera-marker {
  position: absolute;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}

.installed-marker {
  color: #2ecc71;
}

.uninstalled-marker {
  color: #e74c3c;
}

.selected-marker {
  color: #f1c40f;
  transform: translate(-50%, -50%) scale(1.3);
  z-index: 10;
}

.algo-panel {
  position: absolute;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 10px;
  min-width: 180px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.algo-title {
  font-weight: bold;
  margin-bottom: 6px;
}

</style>

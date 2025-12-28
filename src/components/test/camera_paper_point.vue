<template>
    <div class="map-wrapper" ref="mapRef">
      <!-- 图纸背景图 -->
      <img ref="mapImg" src="/tuzhi/LOWER DECK.png" class="map-img" @click="handleClick" />
  
      <!-- 摄像头标记 -->
      <div
        v-for="cam in cameras"
        :key="cam.id"
        class="camera-marker"
        :style="getMarkerStyle(cam)"
        @click="confirmDelete(cam)"
        >
        {{ cam.no }}<br />
        <!-- ({{ (cam.x * 100).toFixed(1) }}%, {{ (cam.y * 100).toFixed(1) }}%) -->
    </div>

    </div>
  </template>
  
  <script setup>
  import { ref } from 'vue'
  
  // 摄像头数据（相对坐标）
  const cameras = ref([
    // { id: 1, no: '012', x: 0.65, y: 0.4 },
    // { id: 2, no: '034', x: 0.22, y: 0.51 }
  ])
  
  let nextId = 3
  const mapImg = ref(null)
  const mapRef = ref(null)
  
  const handleClick = (event) => {
    const rect = mapImg.value.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height

    const cameraNo = prompt('请输入摄像头编号（如：017）')
    if (cameraNo) {
        cameras.value.push({ id: nextId++, no: cameraNo, x, y })

        // ✅ 打印所有摄像头坐标
        console.log('当前摄像头坐标列表：')
        cameras.value.forEach(cam => {
        console.log(`编号: ${cam.no} - 相对坐标: x=${(cam.x * 100).toFixed(2)}%, y=${(cam.y * 100).toFixed(2)}%`)
        })
    }
    }

  
  const getMarkerStyle = (cam) => {
    return {
      position: 'absolute',
      left: `${cam.x * 100}%`,
      top: `${cam.y * 100}%`,
      transform: 'translate(-50%, -50%)'  // 居中显示
    }
  }
  const confirmDelete = (cam) => {
    const confirmed = window.confirm(`是否删除摄像头 ${cam.no}？`)
    if (confirmed) {
        cameras.value = cameras.value.filter(c => c.id !== cam.id)
        console.log(`✅ 已删除摄像头 ${cam.no}`)
    }
  }

  </script>
  
  <style scoped>
  .map-wrapper {
    position: relative;
    width: 100%;
    max-width: 1000px;
    margin: 0 auto;
  }
  
  .map-img {
    width: 100%;
    display: block;
    user-select: none;
  }
  
  .camera-marker {
    background: rgba(0, 123, 255, 0.8);
    color: white;
    padding: 4px 6px;
    font-size: 12px;
    border-radius: 4px;
    position: absolute;
    white-space: nowrap;
    cursor: pointer;
    text-align: center;
  }
  </style>
  
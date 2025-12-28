<template>
  <div v-if="visible" class="video-popup">
    <div class="video-content">
      <button class="close-button" @click="$emit('close')">×</button>
      <video 
        class="video-player" 
        :src="videoSrc" 
        controls 
        autoplay
        playsinline
      ></video>
    </div>
  </div>
</template>

<script>
import { ref, watch } from 'vue';

export default {
  name: 'CameraVideoPopup',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    videoSrc: {
      type: String,
      required: true
    }
  },
  setup(props) {
    const currentTime = ref('');

    const formatTime = () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      
      return `${year}.${month}.${day} ${hours}:${minutes}:${seconds}`;
    };

    watch(() => props.visible, (newVal) => {
      if (newVal) {
        currentTime.value = formatTime();
      }
    });

    return {
      currentTime
    };
  }
}
</script>

<style scoped>
.video-popup {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.video-content {
  position: relative;
  width: 80%;
  max-width: 800px;
}

.close-button {
  position: absolute;
  top: -40px;
  right: 0;
  background: none;
  border: none;
  color: white;
  font-size: 32px;
  cursor: pointer;
  padding: 5px 10px;
  z-index: 1001;
}

.close-button:hover {
  color: #ff4444;
}

.video-player {
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
}

.alarm-info {
  margin-top: 0;
  padding: 0 15px;
}

.alarm-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.alarm-row:last-child {
  margin-bottom: 0;
}

.alarm-item {
  flex: 1;
  display: flex;
  align-items: center;
}

.label {
  color: #00CDFF;
  font-size: 12px;
}

.colon {
  color: #00CDFF;
  font-size: 12px;
}

.value {
  color: #FEB64E;
  font-size: 12px;
}

/* 紧急程度的不同状态颜色 */
.severity {
  font-size: 12px;
}

.severity.light {
  color: #52C41A;  /* 轻度-绿色 */
}

.severity.medium {
  color: #FAAD14;  /* 中度-黄色 */
}

.severity.severe {
  color: #FF4D4F;  /* 重度-红色 */
}
</style> 
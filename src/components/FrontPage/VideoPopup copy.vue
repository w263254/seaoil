<!-- src/components/VideoPopup.vue -->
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
export default {
  name: 'VideoPopup',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    videoSrc: {
      type: String,
      required: true
    }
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
</style>

<template>
  <div class="video-container">
    <canvas ref="videoCanvas" class="video-player"></canvas>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from 'vue';

export default {
  name: 'HardwareVideo',
  setup() {
    const videoCanvas = ref(null);
    let player = null;

    onMounted(() => {
      if (videoCanvas.value) {
        player = new window.JSMpeg.Player('ws://10.147.17.22:8084/pwd/KJG', {
          canvas: videoCanvas.value,
          autoplay: true,
          audio: false,
          loop: false
        });
      }
    });

    onBeforeUnmount(() => {
      if (player) {
        player.destroy();
        player = null;
      }
    });

    return {
      videoCanvas
    };
  }
}
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

#app {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.video-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #000;
  overflow: hidden;
}

.video-player {
  width: 100%;
  height: 100%;
  object-fit: cover;
  min-width: 100%;
  min-height: 100%;
}
</style> 
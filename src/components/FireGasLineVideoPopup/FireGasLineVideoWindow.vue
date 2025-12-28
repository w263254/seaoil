<template>
  <div class="video-window" :class="{ maximized: isMaximized }">
    <div class="window-header">
      <span class="window-title">{{ title }}</span>
      <div class="window-controls">
        <el-button
          v-if="!isMaximized"
          link
          @click="$emit('maximize')"
        >
          <FullScreen />
        </el-button>
        <el-button
          link
          @click="$emit('close')"
        >
          <Close />
        </el-button>
      </div>
    </div>
    <div class="video-container">
      <Jessibuca
        ref="jessibucaRef"
        :videoUrl="src"
        :hasAudio="false"
        style="width:100%; height:100%;"
      />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { FullScreen, Close } from '@element-plus/icons-vue';
import Jessibuca from '../jessibuca/jessibuca.vue';

export default defineComponent({
  name: 'FireGasLineVideoWindow',
  components: { 
    FullScreen, 
    Close,
    Jessibuca
  },
  props: {
    title:       { type: String, required: true },
    src:         { type: String, required: true },
    isMaximized: { type: Boolean, default: false }
  },
  emits: ['close', 'maximize'],
  setup(props, { emit }) {
    const jessibucaRef = ref(null);

    // 监听视频源变化
    watch(() => props.src, (newSrc, oldSrc) => {
      if (newSrc !== oldSrc && newSrc) {
        // Jessibuca 组件内部会通过 watch(videoUrl) 自动处理源变化
        console.log('FireGasLineVideoWindow: 视频源变化', newSrc);
      }
    });

    // 组件挂载时无需额外初始化，Jessibuca 会自动处理
    onMounted(() => {
      console.log('FireGasLineVideoWindow: 组件挂载，视频源:', props.src);
    });

    // 组件卸载时 Jessibuca 会自动清理资源
    onBeforeUnmount(() => {
      console.log('FireGasLineVideoWindow: 组件卸载');
    });

    return { 
      jessibucaRef,
      emit 
    };
  }
});
</script>

<style scoped>
.video-window {
  display: flex;
  flex-direction: column;
  background: #111;
  border-radius: 4px;
  overflow: hidden;
}
.window-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px;
  background: #222;
  color: #fff;
}
.window-controls ::v-deep .el-button {
  padding: 2px;
}
.video-container {
  flex: 1;
  background: #000;
}
.video-window.maximized {
  position: fixed;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  width: 80vw;
  height: 60vh;
  z-index: 1200;
}
</style>

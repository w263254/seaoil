<template>
  <Teleport to="body" :disabled="!isFullscreen">
    <div class="video-window" :class="{ 'maximized': isMaximized, 'fullscreen': isFullscreen }">
      <div class="window-header" :style="headerStyle">
        <span class="window-title">{{ title }}</span>
        <div class="window-controls">
          <template v-if="!isMaximized">
            <el-button class="screenshot-btn" link @click="handleScreenshot">
              <el-icon><Camera /></el-icon>
            </el-button>
            <el-button class="maximize-btn" link @click="handleMaximize">
              <el-icon><FullScreen /></el-icon>
            </el-button>
            <el-button class="close-btn" link @click="$emit('close')">
              <el-icon><Close /></el-icon>
            </el-button>
          </template>
          <template v-else>
            <el-button class="screenshot-btn" link @click="handleScreenshot">
              <el-icon><Camera /></el-icon>
            </el-button>
            <el-button class="restore-btn" link @click="handleRestore">
              <el-icon><Close /></el-icon>
            </el-button>
          </template>
        </div>
      </div>
      <div class="video-container" ref="videoContainer" :style="containerStyle">
        <Jessibuca
          ref="jessibucaRef"
          :videoUrl="src"
          :hasAudio="true"
          style="width: 100%; height: 100%;"
        />
      </div>
    </div>
  </Teleport>
</template>

<script>
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { FullScreen, Close, Camera } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import Jessibuca from '../jessibuca/jessibuca.vue'

export default defineComponent({
  name: 'VideoWindow',
  components: {
    FullScreen,
    Close,
    Camera,
    Jessibuca
  },
  props: {
    title: {
      type: String,
      required: true
    },
    src: {
      type: String,
      required: true
    },
    isMaximized: {
      type: Boolean,
      default: false
    },
    headerHeight: {
      type: [String, Number],
      default: '28px'
    },
    headerFontSize: {
      type: [String, Number],
      default: '15px'
    },
    containerHeight: {
      type: [String, Number],
      default: 'auto'
    },
    containerWidth: {
      type: [String, Number],
      default: 'auto'
    },
    windowCount: {
      type: Number,
      default: 1
    }
  },
  emits: ['close', 'maximize', 'restore', 'closeAll'],
  setup(props, { emit }) {
    const videoContainer = ref(null)
    const jessibucaRef = ref(null)
    const isFullscreen = ref(false)
    const isDestroyed = ref(false)

    const headerStyle = computed(() => ({
      height: typeof props.headerHeight === 'number' ? `${props.headerHeight}px` : props.headerHeight,
      fontSize: typeof props.headerFontSize === 'number' ? `${props.headerFontSize}px` : props.headerFontSize
    }))

    const containerStyle = computed(() => {
      const baseStyle = {
        height: typeof props.containerHeight === 'number' ? `${props.containerHeight}px` : props.containerHeight,
        width: typeof props.containerWidth === 'number' ? `${props.containerWidth}px` : props.containerWidth
      };

      if (isFullscreen.value) {
        baseStyle.height = '100vh';
        baseStyle.width = '100vw';
      }

      return baseStyle;
    })

    // 监听视频源变化
    watch(() => props.src, (newSrc, oldSrc) => {
      if (isDestroyed.value) return
      if (newSrc !== oldSrc && newSrc) {
        console.log('VideoWindow: 视频源变化', newSrc);
        // Jessibuca 组件内部会通过 watch(videoUrl) 自动处理源变化
      }
    })

    const enterFullscreen = () => {
      try {
        isFullscreen.value = true
        document.body.classList.add('video-fullscreen-mode')
        document.body.style.overflow = 'hidden'
      } catch (err) {
        console.warn('进入全屏模式失败:', err)
        isFullscreen.value = false
      }
    }

    const exitFullscreen = () => {
      try {
        isFullscreen.value = false
        document.body.classList.remove('video-fullscreen-mode')
        document.body.style.overflow = ''
      } catch (err) {
        console.warn('退出全屏模式失败:', err)
      }
    }

    watch(
      () => props.isMaximized,
      (val) => {
        try {
          if (val) {
            enterFullscreen()
          } else {
            exitFullscreen()
          }
        } catch (err) {
          console.warn('切换全屏状态失败:', err)
          isFullscreen.value = false
        }
      },
      { immediate: true }
    )

    const handleKeyDown = (event) => {
      try {
        if (event.key === 'Escape') {
          if (isFullscreen.value) {
            exitFullscreen()
            emit('restore')
          } else {
            emit('closeAll')
          }
        }
      } catch (err) {
        console.warn('处理键盘事件失败:', err)
      }
    }

    onMounted(() => {
      try {
        console.log('VideoWindow: 组件挂载，视频源:', props.src);
        window.addEventListener('keydown', handleKeyDown)
      } catch (err) {
        console.warn('组件挂载失败:', err)
      }
    })

    onBeforeUnmount(() => {
      isDestroyed.value = true
      window.removeEventListener('keydown', handleKeyDown)
      exitFullscreen()
    })

    const handleMaximize = () => {
      emit('maximize')
    }

    const handleRestore = () => {
      emit('restore')
    }

    const handleScreenshot = () => {
      if (!jessibucaRef.value || isDestroyed.value) return
      
      try {
        // 调用 Jessibuca 组件的截图方法
        if (jessibucaRef.value.screenshot) {
          jessibucaRef.value.screenshot()
          ElMessage.success('截图已保存')
        } else {
          ElMessage.warning('截图功能暂不可用')
        }
      } catch (err) {
        console.error('截图失败:', err)
        ElMessage.error('截图失败')
      }
    }

    return {
      videoContainer,
      jessibucaRef,
      handleMaximize,
      handleRestore,
      handleScreenshot,
      headerStyle,
      containerStyle,
      isFullscreen
    }
  }
})
</script>

<style>
/* 全局样式 */
body.video-fullscreen-mode .layout-control,
body.video-fullscreen-mode .scene-navigation,
body.video-fullscreen-mode .video-grid-layout,
body.video-fullscreen-mode #container,
body.video-fullscreen-mode .custom-tooltip,
body.video-fullscreen-mode .loading-overlay,
body.video-fullscreen-mode .video-grid,
body.video-fullscreen-mode .video-grid-item {
  display: none !important;
}

/* 保证全屏窗口在最上层 */
body.video-fullscreen-mode .video-window.fullscreen {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  z-index: 99999 !important;
  background: #000 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

body.video-fullscreen-mode .video-window.fullscreen .video-container {
  height: 100vh !important;
  width: 100vw !important;
}

body.video-fullscreen-mode .video-window.fullscreen .jessibuca {
  object-fit: contain !important;
  max-height: 100vh !important;
  max-width: 100vw !important;
}

/* 确保全屏模式下的背景 */
body.video-fullscreen-mode {
  background: #000 !important;
  overflow: hidden !important;
}

/* 确保全屏窗口的标题栏可见 */
body.video-fullscreen-mode .video-window.fullscreen .window-header {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  z-index: 100000 !important;
  background: rgba(0, 0, 0, 0.7) !important;
  backdrop-filter: blur(5px) !important;
}
</style>

<style scoped>
.video-window {
  width: 100%;
  height: 100%;
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
  transition: all 0.3s ease;
}

.video-window.maximized {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
  border-radius: 0;
  box-shadow: none;
  background: #000;
}

.video-window.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  border-radius: 0;
  background: #000;
}

.window-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 8px;
  background: #1a1a1a;
  border-bottom: 1px solid #333;
  transition: all 0.3s ease;
}

.video-window.fullscreen .window-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1001;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(5px);
}

.window-controls {
  display: flex;
  gap: 4px;
}

.window-title {
  color: #fff;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.screenshot-btn,
.maximize-btn,
.restore-btn,
.close-btn {
  padding: 2px 4px;
  margin-left: 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
  height: 20px;
  width: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.screenshot-btn:hover,
.maximize-btn:hover,
.restore-btn:hover,
.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

.close-btn:hover {
  background: #f56c6c;
}

.video-container {
  flex: 1;
  position: relative;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

/* 添加全屏按钮的悬停动画 */
.maximize-btn .el-icon {
  transition: transform 0.3s ease;
}

.maximize-btn:hover .el-icon {
  transform: scale(1.2);
}

/* 添加截图按钮的悬停动画 */
.screenshot-btn .el-icon {
  transition: transform 0.3s ease;
}

.screenshot-btn:hover .el-icon {
  transform: scale(1.2);
}
</style>

<template>
  <div v-if="videos.length > 0" class="video-grid-layout" :class="{ 'single-mode': layoutType === 1 }">
    <template v-if="maximizedIndex !== -1">
      <VideoWindow
        :title="videos[maximizedIndex].title"
        :src="videos[maximizedIndex].src"
        :isMaximized="true"
        @restore="handleRestore"
        @close="removeVideo(maximizedIndex)"
        @closeAll="clearVideos"
      />
      <div class="maximize-overlay" @click="handleRestore"></div>
    </template>
    <template v-else>
      <div v-if="layoutType === 1" class="single-container">
        <VideoWindow
          :title="videos[0].title"
          :src="videos[0].src"
          :isMaximized="maximizedIndex === 0"
          @close="removeVideo(0)"
          @closeAll="clearVideos"
          @maximize="handleMaximize(0)"
        />
      </div>
      <div v-else class="grid-container" :data-layout="layoutType">
        <template v-for="(video, index) in videos" :key="index">
          <VideoWindow
            :title="video.title"
            :src="video.src"
            @close="removeVideo(index)"
            @closeAll="clearVideos"
            class="multi-video-window"
            @maximize="handleMaximize(index)"
            :headerHeight="24"
            :headerFontSize="12"
            :containerHeight="'calc(100% - 24px)'"
            :containerWidth="'100%'"
          />
        </template>
      </div>
    </template>
  </div>
</template>

<script>
import { defineComponent, ref, watch, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import VideoWindow from './VideoWindow.vue';

export default defineComponent({
  name: 'VideoGridLayout',
  components: {
    VideoWindow
  },
  props: {
    layoutType: {
      type: Number,
      default: 1,
      validator: (value) => [1, 4, 6].includes(value)
    }
  },
  setup(props) {
    const videos = ref([]);
    const maximizedIndex = ref(-1);

    // 监听 layoutType 变化
    watch(() => props.layoutType, (newType) => {
      try {
        if (newType === 1) {
          // 切换到单视图时，清空所有视频
          videos.value = [];
          maximizedIndex.value = -1;
        }
      } catch (err) {
        console.warn('切换布局类型失败:', err);
      }
    });

    const addVideo = (videoInfo) => {
      try {
        if (props.layoutType === 1) {
          // 单视图模式下，直接替换当前视频
          videos.value = [videoInfo];
          maximizedIndex.value = -1; // 确保初始状态不是最大化
          return true;
        }

        if (videos.value.length >= props.layoutType) {
          ElMessage.warning(`最多只能显示${props.layoutType}个视频窗口`);
          return false;
        }

        videos.value.push(videoInfo);
        return true;
      } catch (err) {
        console.warn('添加视频失败:', err);
        return false;
      }
    };

    const removeVideo = (index) => {
      try {
        if (index < 0 || index >= videos.value.length) return;
        
        // 如果正在最大化，先退出最大化状态
        if (maximizedIndex.value === index) {
          maximizedIndex.value = -1;
        }
        
        // 使用 nextTick 延迟删除，确保子组件有时间完成清理
        nextTick(() => {
          try {
            videos.value.splice(index, 1);
            if (maximizedIndex.value > index) {
              maximizedIndex.value--;
            }
          } catch (err) {
            console.warn('删除视频失败:', err);
          }
        });
      } catch (err) {
        console.warn('移除视频失败:', err);
      }
    };

    const handleMaximize = (index) => {
      try {
        if (index < 0 || index >= videos.value.length) return;
        maximizedIndex.value = index;
      } catch (err) {
        console.warn('最大化视频失败:', err);
      }
    };

    const handleRestore = () => {
      try {
        maximizedIndex.value = -1;
      } catch (err) {
        console.warn('恢复视频失败:', err);
      }
    };

    const clearVideos = () => {
      try {
        // 先退出最大化状态
        maximizedIndex.value = -1;
        // 延迟清空视频列表
        setTimeout(() => {
          try {
            videos.value = [];
          } catch (err) {
            console.warn('清空视频列表失败:', err);
          }
        }, 0);
      } catch (err) {
        console.warn('清空视频失败:', err);
      }
    };

    return {
      videos,
      maximizedIndex,
      addVideo,
      removeVideo,
      clearVideos,
      handleMaximize,
      handleRestore
    };
  }
});
</script>

<style scoped>
.video-grid-layout {
  position: fixed;
  z-index: 100;
}

.video-grid-layout.single-mode {
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
}

.single-container {
  width: 60%;
  max-width: 800px;
  aspect-ratio: 16/9;
  background: #000;
  border-radius: 4px;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
}

.grid-container {
  position: fixed;
  bottom: 20px;
  left: 20px;
  right: 20px;
  display: grid;
  gap: 10px;
  height: 25vh;
  min-height: 180px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  grid-template-rows: 1fr;  /* 单行布局 */
}

/* 4分屏布局 */
.grid-container[data-layout="4"] {
  grid-template-columns: repeat(4, 1fr);  /* 4列 */
}

/* 6分屏布局 */
.grid-container[data-layout="6"] {
  grid-template-columns: repeat(6, 1fr);  /* 6列 */
}

.grid-container :deep(.multi-video-window) {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  max-width: 360px;  /* 限制最大宽度 */
  margin: 0 auto;    /* 居中显示 */
}

.grid-container :deep(.multi-video-window .video-container) {
  height: calc(100% - 24px);
}

/* 响应式设计断点 */
@media screen and (max-width: 1920px) {
  .grid-container {
    min-height: 160px;
  }
  .grid-container :deep(.multi-video-window) {
    max-width: 320px;
  }
  .single-container {
    width: 65%;
    max-width: 700px;
  }
}

@media screen and (max-width: 1600px) {
  .grid-container {
    min-height: 140px;
    gap: 8px;
  }
  .grid-container :deep(.multi-video-window) {
    max-width: 280px;
  }
  .single-container {
    width: 70%;
    max-width: 600px;
  }
}

@media screen and (max-width: 1366px) {
  .grid-container {
    min-height: 120px;
    gap: 6px;
  }
  .grid-container :deep(.multi-video-window) {
    max-width: 240px;
  }
  .single-container {
    width: 75%;
    max-width: 500px;
  }
}

@media screen and (max-width: 1280px) {
  .grid-container {
    min-height: 110px;
    bottom: 15px;
    left: 15px;
    right: 15px;
  }
  .grid-container :deep(.multi-video-window) {
    max-width: 220px;
  }
}

@media screen and (max-width: 1024px) {
  .grid-container {
    min-height: 100px;
    bottom: 10px;
    left: 10px;
    right: 10px;
    gap: 5px;
  }
  .grid-container :deep(.multi-video-window) {
    max-width: 200px;
  }
  .single-container {
    width: 80%;
    max-width: 400px;
  }
}

.maximize-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style> 
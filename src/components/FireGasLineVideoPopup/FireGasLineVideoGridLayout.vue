<template>
  <!-- 火气联动弹窗，多窗口全屏显示 -->
  <div v-if="videos.length" class="firegas-popup">
    <!-- 添加告警提示 -->
    <el-alert
      v-if="alertInfo"
      type="error"
      :closable="false"
      show-icon
      class="alert-banner"
      :style="{ width: alertWidth }"
    >
      <template #icon>
        <Bell />
      </template>
      <template #default>
        <div class="alert-content">
          <span class="alert-title">{{ alertInfo }}</span>
          <el-button
            type="danger"
            size="small"
            class="clear-alarm-btn"
            @click="handleClearAlarm"
          >
            消除警报
          </el-button>
        </div>
      </template>
    </el-alert>
    <div class="grid-container">
      <div class="window-header">
        <span>火气联动告警监控</span>
        <el-button
          class="close-btn"
          type="primary"
          circle
          @click="clearVideos"
        >
          <el-icon><CloseBold /></el-icon>
        </el-button>
      </div>
      <div class="video-grid" :style="gridStyle">
        <VideoWindow
          v-for="video in videos"
          :key="video.src"
          :title="video.title"
          :src="video.src"
          @closeAll="clearVideos"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import VideoWindow from './FireGasLineVideoWindow.vue';
import { CloseBold, Bell } from '@element-plus/icons-vue';
import { ElMessageBox } from 'element-plus';

export default defineComponent({
  name: 'FireGasLineVideoGridLayout',
  components: { 
    VideoWindow,
    CloseBold,
    Bell
  },
  props: {
    alertWidth: {
      type: String,
      default: '600px'  // 默认宽度
    }
  },
  setup() {
    const videos = ref([]);
    const alertInfo = ref('');
    const audioRef = ref(null);

    // 处理消除警报
    const handleClearAlarm = () => {
      ElMessageBox.confirm(
        '确定要消除当前警报吗？',
        '警告',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass: 'fire-gas-confirm-box'  // 添加自定义类名
        }
      )
        .then(() => {
          // 用户点击确定，只清除告警信息
          alertInfo.value = '';
          stopAlarmSound();
        })
        .catch(() => {
          // 用户点击取消
          console.log('取消消除警报');
        });
    };

    // 播放警报声音
    const playAlarmSound = () => {
      if (!audioRef.value) {
        audioRef.value = new Audio('/sound/jingbao.mp3');
        audioRef.value.loop = true; // 循环播放
      }
      audioRef.value.play().catch(err => {
        console.error('播放警报声音失败:', err);
      });
    };

    // 停止警报声音
    const stopAlarmSound = () => {
      if (audioRef.value) {
        audioRef.value.pause();
        audioRef.value.currentTime = 0;
      }
    };

    // 监听 alertInfo 变化
    watch(alertInfo, (newVal) => {
      if (newVal) {
        playAlarmSound();
      } else {
        stopAlarmSound();
      }
    });

    // 外部调用：添加新窗口
    const addVideo = info => {
      //console.log('FireGasLineVideoGridLayout: 尝试添加视频', info);
      //console.log('当前视频列表:', videos.value);
      if (videos.value.some(v => v.title === info.title)) {
        //console.log('视频已存在，跳过添加');
        return;
      }
      //console.log('添加新视频');
      videos.value.push(info);
      // 设置告警信息
      if (videos.value.length === 1) {
        alertInfo.value = `${info.position} - 火气联动告警`;
      }
      //console.log('添加后的视频列表:', videos.value);
    };

    // 外部调用：清空所有
    const clearVideos = () => {
      videos.value = [];
      alertInfo.value = ''; // 清空告警信息
      stopAlarmSound(); // 停止警报声音
    };

    // 处理ESC键关闭
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && videos.value.length > 0) {
        clearVideos();
      }
    };

    // 组件卸载时清理
    onBeforeUnmount(() => {
      stopAlarmSound();
      window.removeEventListener('keydown', handleKeyDown);
    });

    // 动态计算行列数，铺满全屏
    const gridStyle = computed(() => {
      const n = videos.value.length;
      const cols = Math.ceil(Math.sqrt(n));
      const rows = Math.ceil(n / cols);
      return {
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        width: '100%',
        height: 'calc(100% - 40px)', // 减去标题的高度和margin
        gap: '10px'
      };
    });

    // 添加和移除键盘事件监听
    onMounted(() => {
      window.addEventListener('keydown', handleKeyDown);
    });

    return { 
      videos, 
      addVideo, 
      clearVideos, 
      gridStyle, 
      alertInfo,
      handleClearAlarm
    };
  }
});
</script>

<style scoped>
.firegas-popup {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  z-index: 2000;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

/* 告警提示样式 */
.alert-banner {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2001;
  border: none;
  border-radius: 4px;
  animation: alertBlink 1.5s infinite;
}

@keyframes alertBlink {
  0% {
    box-shadow: 0 0 5px rgba(255, 0, 0, 0.5);
  }
  50% {
    box-shadow: 0 0 20px rgba(255, 0, 0, 0.8);
  }
  100% {
    box-shadow: 0 0 5px rgba(255, 0, 0, 0.5);
  }
}

:deep(.el-alert) {
  background-image: url(../../../public/img/watertop.png);
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  border: none;
  animation: alertPulse 1.5s infinite;
  width: 100%;
  color: #fff;
  background-color: transparent !important;
}

@keyframes alertPulse {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
  100% {
    opacity: 1;
  }
}

:deep(.el-alert__title) {
  display: none;
}

:deep(.el-alert__icon) {
  color: #ff0000;
  font-size: 20px;
  animation: iconPulse 1.5s infinite;
  margin-right: 8px;
  flex-shrink: 0;
  filter: drop-shadow(0 0 5px rgba(255, 0, 0, 0.8));
}

@keyframes iconPulse {
  0% {
    transform: scale(1);
    filter: drop-shadow(0 0 5px rgba(255, 0, 0, 0.8));
  }
  50% {
    transform: scale(1.1);
    filter: drop-shadow(0 0 15px rgba(255, 0, 0, 1));
  }
  100% {
    transform: scale(1);
    filter: drop-shadow(0 0 5px rgba(255, 0, 0, 0.8));
  }
}

:deep(.el-alert__content) {
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  width: 100%;
  background-color: transparent !important;
}

.grid-container {
  width: 80%; 
  height: 80%;
  background-image: url(../../assets/img/bg4.png);
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  border-radius: 8px;
  overflow: hidden;
  padding: 20px;
  display: flex;
  flex-direction: column;
}

/* 标题背景样式 */
.window-header {
  background-image: url(../../assets/img/dialogTitle.png);
  background-size: 50% 100%;
  background-repeat: no-repeat;
  background-position: center;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
  position: relative;
}

/* 关闭按钮样式 */
.close-btn {
  position: absolute !important;
  right: 10px !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
  padding: 6px !important;
  background: rgba(255, 255, 255, 0.1) !important;
  border: none !important;
  color: #111111 !important;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2) !important;
  color: #409EFF !important;
}

:deep(.el-button) {
  --el-button-hover-bg-color: rgba(255, 255, 255, 0.2);
  --el-button-hover-border-color: transparent;
  --el-button-hover-text-color: #409EFF;
}

:deep(.el-icon) {
  font-size: 16px;
}

.alert-content {
  display: flex;
  align-items: center;
  gap: 100px;
  justify-content: space-between;
}

.alert-title {
  color: #e61616;
  font-size: 17px;
  font-weight: bold;
  animation: textGlow 1.5s infinite;
  white-space: nowrap;
  text-shadow: 0 0 10px rgba(255, 0, 0, 0.5);
}

/* 消除警报按钮样式 */
.clear-alarm-btn {
  background-color: rgba(255, 0, 0, 0.2);
  border: 1px solid rgba(255, 0, 0, 0.5);
  color: #ff0000;
  transition: all 0.3s ease;
  height: 24px;
  padding: 0 12px;
  line-height: 24px;
  font-size: 16px;
  white-space: nowrap;
  flex-shrink: 0;
  font-weight: bold;
  text-shadow: 0 0 5px rgba(255, 0, 0, 0.3);
}

.clear-alarm-btn:hover {
  background-color: rgba(255, 0, 0, 0.3);
  border-color: rgba(255, 0, 0, 0.8);
  transform: scale(1.05);
  box-shadow: 0 0 15px rgba(255, 0, 0, 0.5);
}

@keyframes textGlow {
  0% {
    text-shadow: 0 0 5px rgba(255, 0, 0, 0.5);
  }
  50% {
    text-shadow: 0 0 20px rgba(255, 0, 0, 0.8);
  }
  100% {
    text-shadow: 0 0 5px rgba(255, 0, 0, 0.5);
  }
}

:deep(.el-alert__message) {
  padding: 0;
  margin: 0;
  width: 100%;
  background-color: transparent !important;
}
</style>

<style>
/* 全局样式，只修改背景图片 */
.fire-gas-confirm-box {
  background-image: url(../../../public/img/tableBg.png) !important;
  background-size: 100% 100% !important;
  background-repeat: no-repeat !important;
  background-position: center !important;
  background-color: transparent !important;
}

/* 修改确认框标题颜色 */
.fire-gas-confirm-box .el-message-box__title {
  color: #fff !important;
}

/* 修改确认框内容颜色 */
.fire-gas-confirm-box .el-message-box__content {
  color: #fff !important;
}

/* 修改确认框按钮基础样式 */
.fire-gas-confirm-box .el-button {
  background-color: transparent !important;
  border: 1px solid #fff !important;
}

/* 确定按钮样式 */
.fire-gas-confirm-box .el-button--primary {
  color: #1E90FF !important;
  border-color: #1E90FF !important;
}

/* 取消按钮样式 */
.fire-gas-confirm-box .el-button--default {
  color: #F56C6C !important;
  border-color: #F56C6C !important;
}

/* 确定按钮悬停样式 */
.fire-gas-confirm-box .el-button--primary:hover {
  background-color: rgba(30, 144, 255, 0.1) !important;
  border-color: #1E90FF !important;
  color: #1E90FF !important;
}

/* 取消按钮悬停样式 */
.fire-gas-confirm-box .el-button--default:hover {
  background-color: rgba(245, 108, 108, 0.1) !important;
  border-color: #F56C6C !important;
  color: #F56C6C !important;
}

/* 确定按钮激活样式 */
.fire-gas-confirm-box .el-button--primary:active {
  background-color: rgba(30, 144, 255, 0.2) !important;
  border-color: #1E90FF !important;
  color: #1E90FF !important;
}

/* 取消按钮激活样式 */
.fire-gas-confirm-box .el-button--default:active {
  background-color: rgba(245, 108, 108, 0.2) !important;
  border-color: #F56C6C !important;
  color: #F56C6C !important;
}
</style>

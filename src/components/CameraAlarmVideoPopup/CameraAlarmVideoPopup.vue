<template>
  <div v-if="modelValue" class="video-popup">
    <div class="video-content" :class="{ 'fullscreen': isFullscreen }">
      <div class="modal-header">
        <div class="title-bg">
          告警视频
        </div>
      </div>
      <div class="window-controls">
        <button class="control-button screenshot-button" @click.prevent="handleScreenshot">
          <el-icon><Camera /></el-icon>
        </button>
        <button class="control-button fullscreen-button" @click.prevent="toggleFullscreen">
          <el-icon v-if="!isFullscreen"><FullScreen /></el-icon>
          <el-icon v-else><Close /></el-icon>
        </button>
        <button v-if="!isFullscreen" class="control-button close-button" @click.prevent="handleClose">×</button>
      </div>
      <Jessibuca
        ref="jessibucaRef"
        class="video-player"
        :videoUrl="videoSrc"
        :hasAudio="true"
      />
      <div class="alarm-info">
        <div class="alarm-row">
          <div class="alarm-item">
            <span class="label">报警点位</span>
            <span class="colon">：</span>
            <span class="value">{{ position }}</span>
          </div>
          <div class="alarm-item time-item">
            <span class="label">报警时间</span>
            <span class="colon">：</span>
            <span class="value">{{ formattedEventTime }}</span>
          </div>
        </div>
        <div class="alarm-row">
          <div class="alarm-item">
            <span class="label">报警类型</span>
            <span class="colon">：</span>
            <span class="value">{{ alarmType }}</span>
          </div>
          <div class="alarm-item time-item">
            <span class="label">紧急程度</span>
            <span class="colon">：</span>
            <span class="severity" :class="severity.toLowerCase()">{{ severity }}</span>
          </div>
        </div>


        <div class="alarm-quxiao-float">
          <el-button 
            
            size="small" 
            @click="handleClearAlarm"
            class="cancel-alarm-btn">
            
            取消告警
          </el-button>
            
        </div>

        
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch, onBeforeUnmount, nextTick, onMounted, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { FullScreen, Close, Camera } from '@element-plus/icons-vue';
import { useCameraStore } from '/@/store/modules/cameraStore';
import Jessibuca from '@/components/jessibuca/jessibuca.vue';

export default {
  name: 'CameraAlarmVideoPopup',
  components: {
    FullScreen,
    Close,
    Camera,
    Jessibuca
  },
  props: {
    cameraName: {
      type: String,
      required: true
    },
    modelValue: {
      type: Boolean,
      default: false
    },
    videoSrc: {
      type: String,
      required: true
    },
    position: {
      type: String,
      required: true
    },
    eventTime: {
      type: String,
      required: true
    },
    alarmType: {
      type: String,
      required: true
    },
    severity: {
      type: String,
      required: true,
      validator: (value) => ['low', 'medium', 'high'].includes(value)
    },
    cameraId: {
      type: Number,
      required: true
    }
  },
  emits: ['update:modelValue', 'close'],
  setup(props, { emit }) {
    const cameraStore = useCameraStore();
    const currentTime = ref('');
    const isFullscreen = ref(false);
    const jessibucaRef = ref(null);

    const formatTime = (inputTime) => {
      const date = inputTime ? new Date(inputTime) : new Date();
      if (isNaN(date.getTime())) return '无效时间';

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');

      return `${year}.${month}.${day} ${hours}:${minutes}:${seconds}`;
    };
    const formattedEventTime = computed(() => formatTime(props.eventTime));

    const alertInfo = ref('');
    const handleClearAlarm = () => {
      ElMessageBox.confirm(
        '确定要消除当前警报吗？',
        '警告',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass: 'fire-gas-confirm-box'
        }
      )
        .then(() => {
          alertInfo.value = '';
          cameraStore.updateCameraBlink(props.cameraId, false);
          cameraStore.clearAlarmMsg(props.cameraId);
          ElMessage.success('警报已消除');
        })
        .catch(() => {
          // 用户点击取消
        });
    };
    const toggleFullscreen = () => {
      isFullscreen.value = !isFullscreen.value;
      if (isFullscreen.value) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isFullscreen.value) {
        isFullscreen.value = false;
        document.body.style.overflow = '';
      }
    };

    watch(() => props.modelValue, async (newVal) => {
      if (newVal) {
        currentTime.value = formatTime();
        await nextTick();
        // Jessibuca 由其内部 watch(videoUrl) 自动播放
      } else {
        // 关闭时销毁 Jessibuca（由子组件 destroyed 钩子完成）
      }
    });

    watch(() => props.videoSrc, async () => {
      // Jessibuca 子组件内部会监听并自动重播
    });

    onMounted(() => {
      window.addEventListener('keydown', handleKeyDown);
    });

    onBeforeUnmount(() => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    });

    const handleClose = () => {
      emit('update:modelValue', false);

    };

    const handleScreenshot = () => {
      // 可扩展：调用 jessibuca 实例截图；现保留外层截图按钮占位
      ElMessage.info('请使用播放器工具栏进行截图');
    };

    return {
      currentTime,
      handleClose,
      isFullscreen,
      toggleFullscreen,
      handleScreenshot,
      formattedEventTime,
      handleClearAlarm,
      alertInfo,
      jessibucaRef
    };
  }
};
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
  background-image: url(../../assets/img/bg4.png);
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  border-radius: 8px;
  padding: 20px;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
}

.video-content.fullscreen {
  width: 100%;
  max-width: none;
  height: 100%;
  border-radius: 0;
  padding: 0;
}

.video-content.fullscreen .video-player {
  height: calc(100vh - 120px);
  margin: 0;
  border-radius: 0;
}

.video-content.fullscreen .alarm-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  margin: 0;
  border-radius: 0;
  background-color: rgba(0, 0, 0, 0.7);
}

.video-content.fullscreen .modal-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  margin: 0;
  padding: 10px;
  background-color: rgba(0, 0, 0, 0.7);
}

.modal-header {
  position: relative;
  margin-bottom: 20px;
  margin-top: -10px;
  flex-shrink: 0;
}

.title-bg {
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
}

.window-controls {
  position: absolute;
  top: 10px;
  right: 15px;
  display: flex;
  gap: 8px;
  z-index: 1001;
}

.control-button {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  width: 32px;
  height: 32px;
}

.control-button:hover {
  color: #ff4444;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

.screenshot-button .el-icon {
  font-size: 20px;
}

.fullscreen-button .el-icon {
  font-size: 20px;
}

.close-button {
  font-size: 24px;
  line-height: 1;
}

.video-player {
  margin-top: -20px;
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
  flex-shrink: 0;
}

.alarm-info {
  margin-top: 2px;
  padding: 15px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  flex-shrink: 0;
  position: relative;
}

.alarm-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.alarm-row:last-child {
  margin-bottom: 0;
}

.alarm-item {
  flex: 1;
  display: flex;
  align-items: center;
}

.time-item {
  margin-left: -90px;
}

.alarm-quxiao-float {
  position: absolute;
  top: 50%;
  right: 50px;
  transform: translateY(-50%);
  z-index: 10;
}
.cancel-alarm-btn {
  font-weight: bold;
  font-size: 14px;
  background-color: rgba(255, 0, 0, 0.2);
  border: 1px solid rgba(255, 0, 0, 0.6);
  color: #ff4d4f;
  padding: 4px 12px;
  height: 28px;
  transition: all 0.3s ease;
}

.cancel-alarm-btn:hover {
  background-color: rgba(255, 0, 0, 0.3);
  border-color: rgba(255, 0, 0, 0.8);
  color: #ff0000;
  box-shadow: 0 0 10px rgba(255, 0, 0, 0.5);
}

.label {
  color: #00CDFF;
  font-size: 14px;
}

.colon {
  color: #00CDFF;
  font-size: 14px;
  margin: 0 4px;
}

.value {
  color: #FEB64E;
  font-size: 14px;
}

.severity {
  font-size: 14px;
}

.severity.low {
  color: #52C41A;
}

.severity.medium {
  color: #FAAD14;
}

.severity.high {
  color: #FF4D4F;
}
</style> 
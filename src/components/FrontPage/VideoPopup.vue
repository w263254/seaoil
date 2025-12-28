<!-- src/components/VideoPopup.vue -->
<template>
  <transition name="modal">
    <div v-show="visible" class="modal-overlay" @click.self="close">
      <div class="modal-content" :style="{
        backgroundImage: 'url(/img/bg4.png)'
      }">
        <div class="modal-header">
          <div class="title-bg" :style="{
            backgroundImage: 'url(/img/dialogTitle.png)'
          }">
            <span class="title">实时监控</span>
          </div>
          <button class="close-button" @click="close">&times;</button>
        </div>
        <div class="video-container">
          <div class="black-screen">黑幕显示</div>
        </div>
        <div class="alarm-info">
          <div class="alarm-row">
            <div class="alarm-item">
              <span class="label">报警点位</span>
              <span class="colon">：</span>
              <span class="value">外输泵</span>
            </div>
            <div class="alarm-item">
              <span class="label">报警时间</span>
              <span class="colon">：</span>
              <span class="value">{{ currentTime }}</span>
            </div>
          </div>
          <div class="alarm-row">
            <div class="alarm-item">
              <span class="label">报警类型</span>
              <span class="colon">：</span>
              <span class="value">跑冒滴漏</span>
            </div>
            <div class="alarm-item">
              <span class="label">紧急程度</span>
              <span class="colon">：</span>
              <span class="severity severe">重度</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
import { ref, watch } from 'vue';

export default {
  name: "VideoPopup",
  props: {
    visible: Boolean,
    videoSrc: String,
  },
  emits: ["close"],
  setup(props, { emit }) {
    const currentTime = ref('');

    const close = () => {
      emit("close");
    };

    // 可以添加紧急程度的计算属性
    const severityClass = (level) => {
      switch(level) {
        case '轻度': return 'light';
        case '中度': return 'medium';
        case '重度': return 'severe';
        default: return '';
      }
    };

    // 格式化时间的函数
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

    // 监听弹窗显示状态
    watch(() => props.visible, (newVal) => {
      if (newVal) {
        // 弹窗打开时更新时间
        currentTime.value = formatTime();
      }
    });

    return {
      close,
      severityClass,
      currentTime
    };
  },
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  position: relative;
  width: 60%;
  max-width: 600px;
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  padding: 8px 30px 12px;
}

.modal-header {
  position: relative;
  width: 100%;
  height: 35px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 0px;
}

.title-bg {
  width: 160px;
  height: 35px;
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: -5px;
}

.title {
  color: #ffffff;
  font-size: 14px;
  font-weight: bold;
  text-shadow: 0 0 5px rgba(42, 141, 183, 0.5);
}

.close-button {
  position: absolute;
  right: -15px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: #ffffff;
  font-size: 20px;
  cursor: pointer;
  padding: 0 5px;
  line-height: 1;
  transition: color 0.3s;
}

.close-button:hover {
  color: #ff4444;
}

.video-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 240px;
  overflow: hidden;
  margin-bottom: 8px;
  padding-top: 0;
}

.black-screen {
  width: 100%;
  height: 100%;
  background-color: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 18px;
  font-weight: bold;
  border-radius: 4px;
}

/* 动画样式 */
.modal-enter-active, 
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from, 
.modal-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

.modal-enter-to, 
.modal-leave-from {
  opacity: 1;
  transform: scale(1);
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

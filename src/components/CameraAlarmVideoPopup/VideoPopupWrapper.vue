<!-- src/components/CameraAlarmVideoPopup/VideoPopupWrapper.vue -->
<template>
  <Teleport to="body">
    <div v-if="modelValue" class="video-popup-wrapper">
      <CameraAlarmVideoPopup
        :modelValue="modelValue"
        @update:modelValue="handleModelValueUpdate"
        :videoSrc="videoSrc"
        :position="position"
        :eventTime="eventTime"
        :alarmType="alarmType"
        :severity="severity"
        :cameraId="cameraId"
        :cameraName="cameraName"
      />
    </div>
  </Teleport>
</template>

<script>
import { ref, watch } from 'vue';
import CameraAlarmVideoPopup from './CameraAlarmVideoPopup.vue';
  
import { stopCameraRtsp } from '@/utils/stopCameraRtsp'

export default {
  name: 'VideoPopupWrapper',
  components: {
    CameraAlarmVideoPopup,
  },
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    cameraName: {
      type: String,
      required: true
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
    const isClosing = ref(false);

    const handleModelValueUpdate = async (value) => {
      if (!value && !isClosing.value) {
        isClosing.value = true;
        // 延迟关闭，确保子组件有足够时间清理资源
        setTimeout(async () => {
          emit('update:modelValue', false);
          isClosing.value = false;

          const rtsp_url_post=process.env.VUE_APP_RTSP_URL_STOP_POST
          try {
            const resp = await stopCameraRtsp(rtsp_url_post, props.cameraName)
            console.log('请求停止 RTSP 地址成功:', resp)
          } catch (e) {
            console.error('请求停止 RTSP 地址失败:', e)
          }
        }, 300);
      } else if (value) {
        emit('update:modelValue', value);
      }
    };

    // 监听 modelValue 变化
    watch(() => props.modelValue, (newVal) => {
      if (!newVal) {
        isClosing.value = true;
      }
    });

    return {
      handleModelValueUpdate
    };
  }
};
</script>

<style scoped>
.video-popup-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
}
</style> 
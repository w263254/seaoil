<template>
  <div class="video-container">
      <video ref="videoElement" controls autoplay muted style="width: 100%;"></video>
      
      <!-- 覆盖层，用于显示状态信息 -->
      <div class="overlay-message">
        <!-- <div v-if="error" class="error message-box">{{ error }}</div> -->
        <div v-if="loading" class="loading message-box">正在加载视频流...</div>
        <div v-if="!wsUrl" class="empty-url message-box">视频未加载</div>
      </div>
    </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount,nextTick,watch ,defineExpose  } from 'vue';
import flvjs from 'flv.js';

export default {
  name: 'FlvPlayer',
  props: {
    wsUrl: {
      type: String,
      required: false,
      default: ''
    }
  },
  setup(props, { expose }) {
    const videoElement = ref(null);
    const flvPlayer = ref(null);
    const loading = ref(false);
    const error = ref(null);

    // 销毁播放器的完整方法
    const destroyPlayer = () => {
      if (flvPlayer.value) {
        try {
          // 1. 暂停播放
          flvPlayer.value.pause();
          
          // 2. 取消媒体元素附加
          flvPlayer.value.detachMediaElement();
          
          // 3. 卸载资源
          flvPlayer.value.unload();
          
          // 4. 销毁播放器实例
          flvPlayer.value.destroy();
          
          // 5. 重置引用
          flvPlayer.value = null;
          
          console.log('播放器已成功销毁');
        } catch (e) {
          console.error('销毁播放器时出错:', e);
        }
      }
      
      // 重置视频元素
      if (videoElement.value) {
        videoElement.value.src = '';
        videoElement.value.load();
      }
    };

    const initPlayer = async () => {
      // 如果wsUrl为空，不初始化播放器
      if (!props.wsUrl) {
        destroyPlayer();
        return;
      }
      loading.value = true;
      error.value = null;
      try {
        await nextTick();
        
        if (!videoElement.value) {
          throw new Error('视频元素未找到');
        }
    
        if (!flvjs.isSupported()) {
          throw new Error('您的浏览器不支持 FLV 播放');
        }
    
        // 销毁现有播放器
        if (flvPlayer.value) {
          flvPlayer.value.pause();
          flvPlayer.value.unload();
          flvPlayer.value.detachMediaElement();
          flvPlayer.value.destroy();
        }
    
        flvPlayer.value = flvjs.createPlayer({
          type: 'flv',
          isLive: true,
          url: props.wsUrl
        }, {
          enableStashBuffer: false
        });
    
        flvPlayer.value.attachMediaElement(videoElement.value);
        
        flvPlayer.value.on(flvjs.Events.ERROR, (errType, errDetail) => {
          // console.error('FLV player error:', errType, errDetail);
          error.value = `播放错误: ${errType} - ${errDetail}`;
          
          // 自动重试
          if (errType === 'RuntimeException' && errDetail.includes('flushStashedSamples')) {
            setTimeout(initPlayer, 2000);
          }
        });
    
        flvPlayer.value.on(flvjs.Events.METADATA_ARRIVED, () => {
          // console.log('Metadata arrived');
        });
    
        flvPlayer.value.on(flvjs.Events.STATISTICS_INFO, (info) => {
          // console.log('Statistics info:', info);
        });
    
        flvPlayer.value.load();
        
        try {
          await videoElement.value.play();
          error.value = null;
        } catch (e) {
          error.value = '自动播放被阻止，请手动点击播放按钮';
        }
      } catch (err) {
        console.error('初始化错误:', err);
        error.value = err.message;
        setTimeout(initPlayer, 3000); // 3秒后重试
      } finally {
        loading.value = false;
      }
    };

// 监听wsUrl变化
    watch(() => props.wsUrl, (newUrl) => {
      if(newUrl==='' || newUrl===null){
        destroyPlayer();
      }else{
        initPlayer();
      }
    });
    onMounted(() => {
      initPlayer();
    });

    onBeforeUnmount(() => {
      destroyPlayer();
    });
    // 暴露销毁方法给父组件
    defineExpose({
      destroyPlayer
    });
    

    return {
      videoElement,
      loading,
      error
    };
  },
  expose({
        destroyPlayer
      }){}
};
</script>

<style scoped>
.error {
  color: red;
  padding: 10px;
  background-color: #ffeeee;
  border: 1px solid #ffcccc;
}

.loading {
  color: #666;
  padding: 10px;
}
.video-container {
  position: relative;
  width: 100%;
  height: 0;
  padding-bottom: 56.25%; /* 16:9 宽高比 */
}

.video-container video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #000; /* 视频加载前的背景色 */
}

.overlay-message {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  pointer-events: none; /* 防止阻挡视频控件 */
}



.error {
  color: #ff6b6b;
}

.loading {
  color: #ffffff;
}

.empty-url {
  color: #aaaaaa;
}
</style>

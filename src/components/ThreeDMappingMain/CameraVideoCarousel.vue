<template>
  <div class="camera-video-carousel" 
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave">
    <!-- 轮播容器 -->
    <div class="carousel-container">
      <a-carousel
        ref="carouselRef"
        effect="fade"
        :dots="true"
        @beforeChange="handleBeforeChange"
      >
        <div v-for="video in videos" :key="video.id" class="video-slide">
          <div class="video-header">
            <span class="video-title">{{ video.title }}</span>
            <span class="video-status online">● 在线</span>
          </div>
          <div class="video-player-container">
            <Jessibuca
              :ref="el => setPlayerRef(el, video.id)"
              :videoUrl="video.src"
              :hasAudio="false"
              style="width:100%; height:100%;"
            />
          </div>
        </div>
      </a-carousel>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue';
import { LeftOutlined, RightOutlined, PlayCircleOutlined, PauseOutlined } from '@ant-design/icons-vue';
import Jessibuca from '../jessibuca/jessibuca.vue';
import { Carousel } from 'ant-design-vue';

export default {
  name: 'CameraVideoCarousel',
  components: {
    /*LeftOutlined,
    RightOutlined,*/
    PlayCircleOutlined,
    PauseOutlined,
    Jessibuca,
    'a-carousel': Carousel,
  },
  props: {
    videos: {
      type: Array,
      required: true,
      default: () => []
    }
  },
  setup(props) {
    const carouselRef = ref(null);
    const playerRefs = ref({});
    const currentSlide = ref(0);
    const isPlaying = ref(true);
    const autoplayTimer = ref(null);
    const isPausedOnHover = ref(false);
    
    // 设置播放器引用
    const setPlayerRef = (el, videoId) => {
      if (el) {
        playerRefs.value[videoId] = el;
      }
    };
    
    // 切换到上一个视频
    const prev = () => {
      carouselRef.value.prev();
    };
    
    // 切换到下一个视频
    const next = () => {
      carouselRef.value.next();
    };
    
     // 切换自动播放
    const toggleAutoplay = () => {
      isPlaying.value = !isPlaying.value;
      if (isPlaying.value) {
        startAutoplay();
      } else {
        stopAutoplay();
      }
    };
    
    // 开始自动播放
    const startAutoplay = () => {
      stopAutoplay();
      autoplayTimer.value = setInterval(() => {
        next();
      }, 5000);
    };
    
    // 停止自动播放
    const stopAutoplay = () => {
      if (autoplayTimer.value) {
        clearInterval(autoplayTimer.value);
        autoplayTimer.value = null;
      }
    };
    
    // 鼠标进入时暂停自动播放
    const handleMouseEnter = () => {
      if (isPlaying.value) {
        isPausedOnHover.value = true;
        stopAutoplay();
      }
    };
    
    // 鼠标离开时恢复自动播放
    const handleMouseLeave = () => {
      if (isPlaying.value && isPausedOnHover.value) {
        isPausedOnHover.value = false;
        startAutoplay();
      }
    };
    
    
    
    // 跳转到指定幻灯片
    const goToSlide = (index) => {
      carouselRef.value.goTo(index, false);
    };
    
    // 处理幻灯片切换前的事件
    const handleBeforeChange = (from, to) => {
      currentSlide.value = to;
    };
    
    // 组件挂载时启动自动播放
    onMounted(() => {
      startAutoplay();
    });
    
    // 组件卸载时清理定时器
    onUnmounted(() => {
      stopAutoplay();
    });
    
    return {
      carouselRef,
      playerRefs,
      currentSlide,
      isPlaying,
      setPlayerRef,
      prev,
      next,
      toggleAutoplay,
      goToSlide,
      handleBeforeChange,
      handleMouseEnter,
      handleMouseLeave
    };
  }
};
</script>

<style scoped>
.industrial-video-carousel {
  background: rgba(0, 20, 40, 0.85);
  border: 1px solid #00c0ff;
  border-radius: 8px;
  box-shadow: 0 0 20px rgba(0, 192, 255, 0.3);
  overflow: hidden;
  font-family: 'Microsoft YaHei', Arial, sans-serif;
}

.carousel-container {
  height: calc(100% - 40px);
}

.video-slide {
  height: 100%;
  position: relative;
}

.video-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: linear-gradient(to right, #0a2e5a, #092244);
  border-bottom: 1px solid #00c0ff;
}

.video-title {
  color: #fff;
  font-size: 14px;
  font-weight: bold;
}

.video-status {
  font-size: 12px;
  font-weight: bold;
}

.video-status.online {
  color: #00ff00;
}

.video-player-container {
  height: calc(100% - 36px);
  background: #000;
}

.carousel-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #092244;
  height: 40px;
}

.control-buttons {
  display: flex;
  gap: 8px;
}

.control-btn {
  background: #0a2e5a;
  border: 1px solid #00c0ff;
  color: #00c0ff;
  border-radius: 4px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.control-btn:hover {
  background: #00c0ff;
  color: #092244;
}

.video-indicators {
  display: flex;
  gap: 6px;
}

.indicator {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #0a2e5a;
  border: 1px solid #00c0ff;
  color: #00c0ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.indicator.active {
  background: #00c0ff;
  color: #092244;
  font-weight: bold;
}

/* 轮播箭头样式 */
:deep(.ant-carousel .slick-prev),
:deep(.ant-carousel .slick-next) {
  width: 24px;
  height: 24px;
  color: #00c0ff;
  font-size: 24px;
  z-index: 10;
}

:deep(.ant-carousel .slick-prev) {
  left: 10px;
}

:deep(.ant-carousel .slick-next) {
  right: 10px;
}

:deep(.ant-carousel .slick-dots) {
  bottom: 10px;
}

:deep(.ant-carousel .slick-dots li button) {
  background: #00c0ff;
  opacity: 0.5;
  width: 10px;
  height: 10px;
}

:deep(.ant-carousel .slick-dots li.slick-active button) {
  background: #00c0ff;
  opacity: 1;
  width: 12px;
  height: 12px;
}
</style>
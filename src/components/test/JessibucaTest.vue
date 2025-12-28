<template>
  <div class="jessibuca-test">
         <div class="test-header">
       <h2>Jessibuca 播放器测试页面</h2>
       <div class="test-controls">
         <el-button @click="testLocalVideo" type="primary">测试本地视频</el-button>
         <el-button @click="testStreamVideo" type="success">测试流媒体</el-button>
         <el-button @click="testFlvVideo" type="warning">测试FLV流</el-button>
         <el-button @click="clearVideo" type="danger">清除视频</el-button>
       </div>
     </div>

     <div class="custom-stream">
       <h3>自定义流地址</h3>
       <div class="stream-input">
         <el-input
           v-model="customStreamUrl"
           placeholder="请输入流媒体地址 (如: ws://localhost:8080/stream 或 rtsp://...)"
           size="large"
           clearable
         >
           <template #append>
             <el-button @click="playCustomStream" type="primary" :disabled="!customStreamUrl">
               播放
             </el-button>
           </template>
         </el-input>
       </div>
       <div class="stream-examples">
         <p class="examples-title">常用流地址示例：</p>
         <div class="example-links">
           <el-tag 
             v-for="example in streamExamples" 
             :key="example.name"
             @click="useExample(example.url)"
             class="clickable-tag"
             type="info"
           >
             {{ example.name }}
           </el-tag>
         </div>
       </div>
     </div>

    <div class="test-info">
      <el-alert
        title="测试说明"
        type="info"
        :closable="false"
        show-icon
      >
        <p>1. 点击按钮测试不同类型的视频源</p>
        <p>2. 观察播放器性能和稳定性</p>
        <p>3. 检查控制台日志了解播放状态</p>
        <p>4. 测试全屏、截图等功能</p>
      </el-alert>
    </div>

    <div class="video-container">
      <div v-if="currentVideoUrl" class="video-wrapper">
        <h3>当前播放: {{ currentVideoName }}</h3>
        <Jessibuca
          ref="jessibucaRef"
          :videoUrl="currentVideoUrl"
          :hasAudio="true"
          style="width: 100%; height: 400px; border: 2px solid #409EFF; border-radius: 8px;"
        />
      </div>
      <div v-else class="no-video">
        <el-empty description="请选择要测试的视频源" />
      </div>
    </div>

    <div class="test-results">
      <h3>测试结果</h3>
      <el-card>
        <div class="result-item">
          <span class="label">当前状态:</span>
          <el-tag :type="playerStatus.type">{{ playerStatus.text }}</el-tag>
        </div>
        <div class="result-item">
          <span class="label">网络速度:</span>
          <span class="value">{{ networkSpeed }} kb/s</span>
        </div>
        <div class="result-item">
          <span class="label">播放性能:</span>
          <span class="value">{{ performance }}</span>
        </div>
        <div class="result-item">
          <span class="label">错误信息:</span>
          <span class="value error">{{ errorMessage || '无' }}</span>
        </div>
      </el-card>
    </div>

    <div class="test-options">
      <h3>播放器配置选项</h3>
      <el-form :model="playerOptions" label-width="120px">
        <el-form-item label="视频缓冲区">
          <el-slider
            v-model="playerOptions.videoBuffer"
            :min="0.1"
            :max="5"
            :step="0.1"
            show-input
            input-size="small"
          />
        </el-form-item>
        <el-form-item label="超时时间">
          <el-input-number
            v-model="playerOptions.timeout"
            :min="5"
            :max="30"
            size="small"
          />
        </el-form-item>
        <el-form-item label="心跳超时">
          <el-input-number
            v-model="playerOptions.heartTimeout"
            :min="3"
            :max="15"
            size="small"
          />
        </el-form-item>
        <el-form-item label="加载超时">
          <el-input-number
            v-model="playerOptions.loadingTimeout"
            :min="5"
            :max="30"
            size="small"
          />
        </el-form-item>
        <el-form-item label="FLV模式">
          <el-switch v-model="playerOptions.isFlv" />
        </el-form-item>
        <el-form-item label="自动重连">
          <el-switch v-model="playerOptions.heartTimeoutReplay" />
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { ElButton, ElAlert, ElEmpty, ElCard, ElTag, ElForm, ElFormItem, ElSlider, ElInputNumber, ElSwitch } from 'element-plus'
import Jessibuca from '../jessibuca/jessibuca.vue'

export default defineComponent({
  name: 'JessibucaTest',
  components: {
    ElButton,
    ElAlert,
    ElEmpty,
    ElCard,
    ElTag,
    ElForm,
    ElFormItem,
    ElSlider,
    ElInputNumber,
    ElSwitch,
    Jessibuca
  },
  setup() {
    const jessibucaRef = ref(null)
    const currentVideoUrl = ref('')
    const currentVideoName = ref('')
    const playerStatus = reactive({
      type: 'info',
      text: '未开始'
    })
    const networkSpeed = ref(0)
    const performance = ref('未知')
    const errorMessage = ref('')

         const customStreamUrl = ref('')
     
     const streamExamples = [
       { name: '本地WebSocket流', url: 'ws://localhost:8080/stream' },
       { name: '本地FLV流', url: 'ws://localhost:8080/flv' },
       { name: 'RTSP流', url: 'rtsp://192.168.1.100:554/stream' },
       { name: 'HTTP-FLV流', url: 'http://localhost:8080/live/stream.flv' },
       { name: 'HLS流', url: 'http://localhost:8080/live/stream.m3u8' }
     ]

     const playerOptions = reactive({
       videoBuffer: 1.0,
       timeout: 15,
       heartTimeout: 8,
       loadingTimeout: 15,
       isFlv: true,
       heartTimeoutReplay: true
     })

    // 测试视频源
    const testVideos = {
      local: {
        name: '本地测试视频',
        url: '/videos/test.mp4' // 假设有这个测试视频
      },
      stream: {
        name: '流媒体测试',
        url: 'ws://localhost:8080/stream' // 假设的WebSocket流
      },
      flv: {
        name: 'FLV流测试',
        url: 'ws://localhost:8080/flv' // 假设的FLV流
      }
    }

    const testLocalVideo = () => {
      currentVideoUrl.value = testVideos.local.url
      currentVideoName.value = testVideos.local.name
      playerStatus.text = '准备播放本地视频'
      playerStatus.type = 'primary'
      errorMessage.value = ''
    }

    const testStreamVideo = () => {
      currentVideoUrl.value = testVideos.stream.url
      currentVideoName.value = testVideos.stream.name
      playerStatus.text = '准备播放流媒体'
      playerStatus.type = 'success'
      errorMessage.value = ''
    }

    const testFlvVideo = () => {
      currentVideoUrl.value = testVideos.flv.url
      currentVideoName.value = testVideos.flv.name
      playerStatus.text = '准备播放FLV流'
      playerStatus.type = 'warning'
      errorMessage.value = ''
    }

         const clearVideo = () => {
       currentVideoUrl.value = ''
       currentVideoName.value = ''
       customStreamUrl.value = ''
       playerStatus.text = '已清除'
       playerStatus.type = 'info'
       errorMessage.value = ''
       networkSpeed.value = 0
       performance.value = '未知'
     }

     const playCustomStream = () => {
       if (!customStreamUrl.value.trim()) return
       
       currentVideoUrl.value = customStreamUrl.value.trim()
       currentVideoName.value = `自定义流: ${customStreamUrl.value}`
       playerStatus.text = '准备播放自定义流'
       playerStatus.type = 'success'
       errorMessage.value = ''
     }

     const useExample = (url) => {
       customStreamUrl.value = url
     }

    // 监听播放器状态变化
    const updatePlayerStatus = (status) => {
      playerStatus.text = status
      switch (status) {
        case '播放中':
          playerStatus.type = 'success'
          break
        case '暂停':
          playerStatus.type = 'warning'
          break
        case '错误':
          playerStatus.type = 'danger'
          break
        default:
          playerStatus.type = 'info'
      }
    }

    // 模拟网络速度更新
    const simulateNetworkSpeed = () => {
      if (currentVideoUrl.value && playerStatus.text === '播放中') {
        networkSpeed.value = Math.floor(Math.random() * 1000) + 100
      }
    }

    let speedInterval = null

    onMounted(() => {
      console.log('Jessibuca 测试页面已加载')
      // 启动网络速度模拟
      speedInterval = setInterval(simulateNetworkSpeed, 2000)
    })

    onBeforeUnmount(() => {
      if (speedInterval) {
        clearInterval(speedInterval)
      }
    })

    return {
      jessibucaRef,
      currentVideoUrl,
      currentVideoName,
      playerStatus,
      networkSpeed,
      performance,
      errorMessage,
      playerOptions,
             testLocalVideo,
       testStreamVideo,
       testFlvVideo,
       clearVideo,
       playCustomStream,
       useExample,
       customStreamUrl,
       streamExamples,
       updatePlayerStatus
    }
  }
})
</script>

<style scoped>
.jessibuca-test {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.test-header {
  text-align: center;
  margin-bottom: 30px;
}

.test-header h2 {
  color: #409EFF;
  margin-bottom: 20px;
}

.test-controls {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

 .custom-stream {
   margin-bottom: 30px;
   padding: 20px;
   background: #F0F9FF;
   border-radius: 8px;
   border: 1px solid #E0F2FE;
 }

 .custom-stream h3 {
   margin-bottom: 15px;
   color: #0C4A6E;
   font-size: 16px;
 }

 .stream-input {
   margin-bottom: 15px;
 }

 .stream-examples {
   margin-top: 15px;
 }

 .examples-title {
   margin-bottom: 10px;
   color: #64748B;
   font-size: 14px;
 }

 .example-links {
   display: flex;
   gap: 8px;
   flex-wrap: wrap;
 }

 .clickable-tag {
   cursor: pointer;
   transition: all 0.3s ease;
 }

 .clickable-tag:hover {
   transform: translateY(-2px);
   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
 }

 .test-info {
   margin-bottom: 30px;
 }

.video-container {
  margin-bottom: 30px;
}

.video-wrapper {
  text-align: center;
}

.video-wrapper h3 {
  margin-bottom: 15px;
  color: #606266;
}

.no-video {
  text-align: center;
  padding: 60px 0;
}

.test-results {
  margin-bottom: 30px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 8px 0;
  border-bottom: 1px solid #EBEEF5;
}

.result-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.label {
  font-weight: bold;
  color: #606266;
}

.value {
  color: #409EFF;
}

.value.error {
  color: #F56C6C;
}

.test-options {
  background: #F5F7FA;
  padding: 20px;
  border-radius: 8px;
}

.test-options h3 {
  margin-bottom: 20px;
  color: #303133;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .test-controls {
    flex-direction: column;
    align-items: center;
  }
  
  .test-controls .el-button {
    width: 200px;
  }
  
  .result-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
}
</style>

<template>
  <a-row style="padding: 1%;" :wrap="true" :gutter="16">
    <!-- 3D地图主页面 -->
    <!-- http://192.168.1.160:31400/ThreeDMappingMain -->
    <!-- http://192.168.1.110:30932/ThreeDMappingMain -->
    <!-- http://10.147.17.22:6932/ThreeDMappingMain -->
    <a-col :span="17">
    <div style="position: relative; width:100%; height:100%;">
      <!-- 悬浮的两个按钮 -->
      <div style="position: absolute;width: 57vw;margin-top: 1%;margin-left: 3%;">
        <div class="img2" @click="dingzhi()">
          <font style="font-size: medium;font-weight: 700;">定制路线巡检</font>
        </div>
        <div class="img2" @click="guding()" style="margin-left: 1%;">
          <font style="font-size: medium;font-weight: 700;">固定路线巡检</font>
        </div>
      </div>
      <!-- iframe保持在下面 -->
      <!-- <iframe
        src="http://192.168.254.128:30932/ThreeDMappingMain"
        width="100%"
        height="100%"
        frameborder="0"
      ></iframe> -->
      <iframe
        src="/SeaPage"
        width="100%"
        height="100%"
        frameborder="0"
      ></iframe>
    </div>

      </a-col>
      
      <a-col :span="7">
        <!-- 悬浮的两个按钮 -->
              <div class="img1" @click="dingzhi()">
                <font style="font-size: medium;font-weight: 700;margin-left: 5%;">巡检视频</font>
              </div>
          <!-- 视频轮播区域 -->
          <a-carousel autoplay class="clickClass">
            <!-- <div @click="guding()"><img  style="width: 100%; height: 34%;" src="../../../assets/videoImg/1.jpg"/></div>
            <div @click="guding()"><img  style="width: 100%; height: 34%;" src="../../../assets/videoImg/2.jpg"/></div>
            <div @click="guding()"><img  style="width: 100%; height: 34%;" src="../../../assets/videoImg/3.jpg"/></div>
            <div @click="guding()"><img  style="width: 100%; height: 34%;" src="../../../assets/videoImg/4.jpg"/></div>
            <div @click="guding()"><img  style="width: 100%; height: 34%;" src="../../../assets/videoImg/5.jpg"/></div>
            <div @click="guding()"><img  style="width: 100%; height: 34%;" src="../../../assets/videoImg/6.jpg"/></div>
            <div @click="guding()"><img  style="width: 100%; height: 34%;" src="../../../assets/videoImg/7.jpg"/></div> -->
              <!-- <FlvPlayer @click="guding()" :ws-url="videourl"/> -->
              <div >
                <jessibucaPlayer style="height:250px;width:27vw;" @click="guding()" :video-url="videourl" :error="videoError" :message="videoError" fluent autoplay live ></jessibucaPlayer>
              </div>
          </a-carousel>
          <!-- 任务执行标题 -->
          <div class="img1" >
            <font style="font-size: medium;font-weight: 700;margin-left: 5%;">任务记录</font>
          </div>
          <!-- 任务执行表格 -->
          <Table1 class="table1" style="min-height: 28%;"></Table1>
          <!-- 报警列表标题 -->
          <div class="img1">
            <font style="font-size: medium;font-weight: 700;margin-left: 5%;">报警列表</font>
          </div>
          <!-- 报警列表表格 -->
          <Table2 class="table1" style="min-height: 28%;"></Table2>
      </a-col>
  </a-row>
</template>

<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import Table1 from './echartsAndTable/table1.vue';
import Table2 from './echartsAndTable/table2.vue';
import InsPlan from './././././seaoil/videoIns/InsPlan.vue';
import { defHttp } from '/@/utils/http/axios';
import { useRouter } from 'vue-router';
import flvjs from 'flv.js'
import FlvPlayer from '@/views/seaoil/video/FlvPlayer.vue';
  import jessibucaPlayer from '@/components/common/jessibuca.vue'

const serviceHost = import.meta.env.VITE_3DService;
const wsServiceHost = import.meta.env.VITE_wsService;
const router = useRouter();
const videourl = ref('');
const ws = ref(null);
const connectionStatus = ref('未连接');


const wsUrl = ref('ws://localhost:8080/websocket/testuser?id=cameraNo'); // 修改为你的WebSocket地址 + // 源代码82行定义'+wsServiceHost+'
const reconnectInterval = 5000; // 重试间隔，单位：毫秒
let reconnectTimer = null;
let isConnecting = false;

// 跳转到定制路线巡检页面
function dingzhi() {
  router.push('/seaoil/videoIns/InsPlan');
}

// 跳转到固定路线巡检页面
function guding() {
  router.push('/seaoil/config/SeaoilInspectionList');
}

// 连接WebSocket的函数
  const connect = () => {
    // 防止重复连接
    if (isConnecting || (ws.value)) {
      return;
    }
    isConnecting = true;
    connectionStatus.value = '连接中...';
    // 关闭现有连接
    if (ws.value) {
      ws.value.close();
    }
    ws.value = new WebSocket('ws://localhost:8080/websocket/testuser?id=cameraNo'); // 源代码 'ws://192.168.137.68:6788?id=cameraNo'
    ws.value.onopen = () => {
      console.log('WebSocket连接成功');
      isConnecting = false;
      connectionStatus.value = '已连接';
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

  ws.value.onmessage = (event) => {
    // console.log('收到消息:', event.data);
    if(event.data!="连接成功"){
      const data = JSON.parse(event.data);
      const result = defHttp.get({
        url: '/seaoil/seaoilCamera/sendDevicePush',
        params: {
          "deviceNo": data.no
        }
      });
      videourl.value = '';
      videourl.value = data.url;
    }
  };

    ws.value.onclose = () => {
      console.log('WebSocket连接关闭，准备重连');
      isConnecting = false;
      connectionStatus.value = '已断开';
      
      if (!reconnectTimer) {
        reconnectTimer = setTimeout(() => {
          console.log('尝试重连...');
          connect();
        }, reconnectInterval);
      }
    };
  
    ws.value.onerror = (error) => {
      console.error('WebSocket错误:', error);
      isConnecting = false;
      connectionStatus.value = '连接错误';
    };
  };
// 组件挂载时初始化
onMounted(() => {
  connect();
});

// 组件卸载前清理
onBeforeUnmount(() => {  
  videourl.value = '';
});
</script>

<style scoped>
.img1 {
  width: 100%;
  height: 3vh;
  background-size: 100% 100%;
  background-image: url(../../../assets/customImages/outsideTitle.png);
  margin: 1% 0 1% 0;
}
.img2 {
  width: 17%;
  height: 3vh;
  text-align: center;
  float: left;
  background-size: 100% 100%;
  /* background-image: url(../../../assets/customImages/wellNum.png); */
  background-image: url(../../../assets/customImages/new.png); 
  margin: 0.5% 0 1% 0;
  transition: transform 0.1s ease, opacity 0.1s ease; /* 平滑过渡 */
  cursor: pointer; /* 鼠标变手型 */
}

.img2:active {
  transform: scale(0.95); /* 点击时缩小5% */
  opacity: 0.8; /* 变暗一些 */
}
.clickClass{
  transition: transform 0.1s ease, opacity 0.1s ease; /* 平滑过渡 */
  cursor: pointer; /* 鼠标变手型 */
}
.clickClass:active {
  transform: scale(0.95); /* 点击时缩小5% */
  opacity: 0.8; /* 变暗一些 */
}
.echarts1 {
  width: 100%;
  height: 26vh;
  padding: 2%;
  background-size: 100% 100%;
  background-image: url(../../../assets/customImages/leftbg.png);
}
.echarts2 {
  width: 100%;
  height: 26vh;
  padding: 2%;
  background-size: 100% 100%;
  background-image: url(../../../assets/customImages/bg7.png)
}
.table1 {
  width: 100%;
  height: 270;
  padding: 2%;
  background-size: 100% 100%;
  background-image: url(../../../assets/customImages/bg4.png)
}
</style>
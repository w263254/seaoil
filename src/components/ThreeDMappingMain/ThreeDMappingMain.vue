<!-- 3D映射主组件 -->
<template>
  <!-- 3D场景容器 -->
  <div ref="container" id="container"></div>
  
  <!-- 海上平台3D模型组件 -->
  <ThreeDMappingOffshorePlatform />
  
  <!-- 动态：v-for 渲染摄像头列表 -->
  <CameraModel
    v-for="camera in cameraList"
    :key="camera.id + '_' + camera.position.x + '_' + camera.position.y + '_' + camera.position.z"
    :position="camera.position"
    :rotation="camera.rotation"
    :scale="{ x: 0.2, y: 0.2, z: 0.2 }"
    :name="`CameraIcon${camera.id}`"
    :enableBlink="camera.enableBlink"
    :blinkColor="'#ff0000'"
    :blinkInterval="500"
    @model-mounted="() => console.log('渲染了摄像头:', camera)"
  />
  
  <!-- 视频网格布局组件 -->
  <VideoGridLayout ref="videoLayout" :layoutType="layoutType" />
  
  <!-- 加载遮罩层 -->
  <div v-if="loading" class="loading-overlay">
    <p>加载中...</p>
  </div>

  <!-- 布局控制面板 -->
  <div class="layout-control">
    <span class="layout-title">窗口数量：</span>
    <el-radio-group v-model="layoutType" size="small">
      <el-radio-button :label="1">单视图</el-radio-button>
      <el-radio-button :label="4">四分屏</el-radio-button>
      <el-radio-button :label="6">六分屏</el-radio-button>
    </el-radio-group>
  </div>

  <!-- 场景漫游组件 -->
  <SceneNavigation
    v-if="camera && controls && renderer"
    :camera="camera"
    :controls="controls"
    :renderer="renderer"
    @perspective-change="handlePerspectiveChange"
    @update-camera="handleCameraUpdate"
    @update-controls="handleControlsUpdate"
    class="scene-navigation"
  />


  <!-- 开发测试按钮 -->
  <div class="test-buttons">
    <a-button type="primary" @click="testFireGasLinkageMy()">测试火气联动事件</a-button>
  </div>
 
  <!-- 摄像头监控视频轮播组件 -->
  <CameraVideoCarousel 
    v-if="showVideoCarousel" 
    :videos="carouselVideos" 
    :style="{ position: 'absolute', bottom: '20px', right: '20px', width: '300px', height: '200px', zIndex: 1000 }"
  />
  <!-- Tooltip提示 -->
  <div
    v-if="tooltipVisible && hoveredCamera"
    class="custom-tooltip"
    :style="{
      left: tooltipPosition.x + 'px',
      top: tooltipPosition.y + 'px'
    }"
  >
    <div class="tooltip-content">
      {{ hoveredCamera.title }}
      <div class="tooltip-arrow"></div>
    </div>
  </div>

  <!-- 告警视频弹窗组件 -->
  <VideoPopupWrapper
    v-model="showAlarmVideoPopup"
    v-if="currentAlarmVideo"
    :key="Date.now()"
    :videoSrc="currentAlarmVideo.src"
    :position="currentAlarmVideo.position"
    :eventTime="currentAlarmVideo.eventTime"
    :alarmType="currentAlarmVideo.alarmType"
    :severity="currentAlarmVideo.severity"
    :cameraId="currentAlarmVideo.cameraId"
    :cameraName="currentAlarmVideo.cameraName"
    @close="handleClosePopup"
  />

  <!-- —— 新增：火气联动多窗口弹窗 —— -->
  <FireGasLineVideoGridLayout
    ref="fireGasLayout"
    :layoutType="layoutType"
  />
</template>

<script>
import { ref, onMounted, onUnmounted, onBeforeUnmount, provide, nextTick, computed } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { Water } from 'three/examples/jsm/objects/Water';
import Stats from 'three/examples/jsm/libs/stats.module';
import ThreeDMappingOffshorePlatform from './ThreeDMappingOffshorePlatform.vue';
import VideoGridLayout from './VideoGridLayout.vue';
import CameraModel from './CameraModel.vue';
import VideoPopupWrapper from '../CameraAlarmVideoPopup/VideoPopupWrapper.vue';
import FireGasLineVideoGridLayout from '../FireGasLineVideoPopup/FireGasLineVideoGridLayout.vue';
import SceneNavigation from './SceneNavigation.vue';

// 导入 Element Plus 组件
import { ElRadioGroup, ElRadioButton } from 'element-plus';
import 'element-plus/dist/index.css';
import axios from 'axios';

// 新增：摄像头视频轮播组件
import  CameraVideoCarousel  from './CameraVideoCarousel.vue'; 



//import useWebSocket from '@/utils/useWebSocket';
import { useSTOMPWebSocket } from '/@/utils/useSTOMPWebSocket';
import { useCameraStore } from '/@/store/modules/cameraStore';

import { requestCameraRtsp } from '/@/utils/requestCameraRtsp'

export default {
  name: "SeaPage",
  components: {
    ThreeDMappingOffshorePlatform,
    VideoGridLayout,
    CameraModel,
    VideoPopupWrapper,
    ElRadioGroup,
    ElRadioButton,
    FireGasLineVideoGridLayout,
    SceneNavigation,
    CameraVideoCarousel, // 添加组件到components中以避免未使用警告
  },
  setup() {
    const cameraStore = useCameraStore();
    const container = ref(null);
    const loading = ref(true);
    const videoLayout = ref(null);
    const layoutType = ref(1);
    const fireGasLayout = ref(null);
    const waterLoaded = ref(false);
    const tooltipVisible = ref(false);
    const tooltipPosition = ref({ x: 0, y: 0 });
    const hoveredCamera = ref(null);
    const showAlarmVideoPopup = ref(false);
    const currentAlarmVideo = ref(null);
    const showVideoCarousel = ref(true); // 控制轮播图显示
    const carouselVideos = ref([ // 轮播图视频数据
      {
        id: 1,
        title: '摄像头 1',
        src: '/videos/1.mp4'
      },
      {
        id: 2,
        title: '摄像头 2',
        src: '/videos/2.mp4'
      },
      {
        id: 3,
        title: '摄像头 3',
        src: '/videos/3.mp4'
      }
    ]);
    let ws = null;

    // 使用 computed 获取 cameras
    const cameraList = computed(() => cameraStore.getAllCameras);

    // Three.js相关变量
    let scene;
    const camera = ref(null);
    const renderer = ref(null);
    const controls = ref(null);
    let water, animationId;
    
    const stats = Stats();
    let lastPrintTime = 0;
    //let frames = 0;

    // 射线检测相关变量
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // 拉取后端摄像头接口数据
    const fetchCameraData = async () => {
      try {
        console.log('开始请求摄像头数据...');
        const baseURL = process.env.NODE_ENV === 'production' 
          ? process.env.VUE_APP_API_BASE_URL 
          : '';
        const res = await axios.get(`${baseURL}/api/seacamera/table`);
        //const res = await axios.get('/api/seacamera/table');
        console.log('摄像头数据响应:', res);
        console.log('摄像头数据类型:', typeof res.data);
        console.log('摄像头数据内容:', res.data);

        // 检查响应数据是否为数组
        if (!Array.isArray(res.data)) {
          console.error('API 返回的数据不是数组格式:', res.data);
          throw new Error('API 返回的数据格式错误，期望数组但得到: ' + typeof res.data);
        }
        
        const cameras = res.data.map(item => {
          let parsed = {};
          try {
            const pointStr = (item.point || '').trim().replace(/^'+|'+$/g, '');
            parsed = JSON.parse(pointStr);
          } catch (err) {
            console.warn('无法解析摄像头点位:', item.point);
          }
          return {
            id: item.id,
            name: item.device || '未知设备',
            ip: item.ipAddress || '',
            location: item.location || '',
            deck: item.deck || '',
            coverage: item.coverage || '',
            channelNumber: item.channelNumber || '',
            sipServerId: item.sipServerId || '',
            channelId: item.channelId || '',
            enableBlink: false,
            position: {
              x: Number(parsed.position?.x) || 0,
              y: Number(parsed.position?.y) || 0,
              z: Number(parsed.position?.z) || 0
            },
            rotation: {
              x: Number(parsed.rotation?.x) || 0,
              y: Number(parsed.rotation?.y) || 0,
              z: Number(parsed.rotation?.z) || 0
            }
          };
        });

        // 使用 store 的 action 设置相机列表
        cameraStore.setCameras(cameras);
        setLoading(false);

      } catch (err) {
        console.error('摄像头数据加载失败:', err);
      }
    };

    const FireGasLinkageData = async (controllerAddr) => {
      try {
        const res = await axios.get('/api/seacamera/firegas/query', {
          params: { 
            controllerAddr: controllerAddr 
          }
        });
        return res.data;
      } catch (err) {
        console.error('🔥 火气联动摄像头数据获取失败:', err);
        return [];
      }
    };

    // 创建场景并提供给子组件
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xaaccff);
    scene.fog = new THREE.FogExp2(0xaaccff, 0.0007);

    // 提供场景和"设置 loading"给子组件
    provide('scene', scene);
    const setLoading = (value) => {
      loading.value = value;
    };
    provide('setLoading', setLoading);

    // 初始化相机
    const initCamera = () => {
      const width = container.value.clientWidth;
      const height = container.value.clientHeight;
      camera.value = new THREE.PerspectiveCamera(45, width / height, 0.1, 10000);
      camera.value.position.set(-82.8, 60.0, 86.1);
      camera.value.rotation.x = THREE.MathUtils.degToRad(-10);
      camera.value.rotation.y = THREE.MathUtils.degToRad(-38);
      camera.value.rotation.z = THREE.MathUtils.degToRad(-6.5);
    };

    // 初始化渲染器
    const initRenderer = () => {
      renderer.value = new THREE.WebGLRenderer({ antialias: true });
      renderer.value.setSize(container.value.clientWidth, container.value.clientHeight);
      renderer.value.setPixelRatio(1);
      renderer.value.setClearColor(0x294f9a, 1.0);
      container.value.appendChild(renderer.value.domElement);
    };

    // 初始化水面效果
    const initWater = () => {
      const waterGeometry = new THREE.PlaneGeometry(3000, 3000);
      const waterNormals = new THREE.TextureLoader().load('/static/images/waternormals.jpg', (texture) => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      });

      water = new Water(waterGeometry, {
        textureWidth: 256,
        textureHeight: 256,
        waterNormals: waterNormals,
        sunDirection: new THREE.Vector3(1, 1, 0.5),
        sunColor: 0xffffff,
        waterColor: 0x294f9a,
        distortionScale: 2.0,
        fog: scene.fog !== undefined
      });

      water.rotation.x = -Math.PI / 2;
      scene.add(water);
      waterLoaded.value = true;
    };

    // 初始化控制器
    const initControl = () => {
      controls.value = new OrbitControls(camera.value, renderer.value.domElement);
      controls.value.enableDamping = true;
      controls.value.dampingFactor = 0.08;

      controls.value.addEventListener('start', () => {
        controls.value.dampingFactor = 0.15;
      });
      controls.value.addEventListener('end', () => {
        controls.value.dampingFactor = 0.05;
      });

      // 设置控制限制
      controls.value.maxPolarAngle = Math.PI / 1.8;
      controls.value.minDistance = 0.001;
      controls.value.maxDistance = 180;
      controls.value.target.set(3.87, 40.13, -21.07);
      controls.value.update();
    };

    // 初始化光源
    const initLights = () => {
      // 主方向光
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
      directionalLight.position.set(1, 1, 0.5).normalize();
      scene.add(directionalLight);

      // 背光
      const backLight = new THREE.DirectionalLight(0xffffff, 0.8);
      backLight.position.set(-1, 1, -0.5).normalize();
      scene.add(backLight);

      // 环境光
      const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
      scene.add(ambientLight);

      // 半球光
      const hemisphereLight = new THREE.HemisphereLight(0xffffbb, 0x080820, 1);
      scene.add(hemisphereLight);
    };

    // 窗口大小改变处理
    const onResize = () => {
      const width = container.value.clientWidth;
      const height = container.value.clientHeight;
      renderer.value.setSize(width, height);
      camera.value.aspect = width / height;
      camera.value.updateProjectionMatrix();
    };

    // 动画循环
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // 更新水面效果
      if (water && waterLoaded.value) {
        water.material.uniforms["time"].value += 1.0 / 60.0;
      }

      controls.value.update();
      renderer.value.render(scene, camera.value);

      // 性能统计
      stats.update();

      // FPS计算
      const now = performance.now();
      const delta = now - lastPrintTime;

      if (delta > 1000) {
        //const fps = (1000 / delta * frames).toFixed(2);
        //console.log('FPS:', fps);
        //frames = 0;
        lastPrintTime = now;
      } else {
        //frames++;
      }
    };

    // 场景点击事件处理
    const onClick = async (event) => {
      const rect = renderer.value.domElement.getBoundingClientRect();    
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera.value);
      const intersects = raycaster.intersectObjects(scene.children, true);
      
      if (intersects.length > 0) {
        for (let i = 0; i < intersects.length; i++) {
          const intersected = intersects[i].object;
          if (intersected.name.startsWith('CameraIcon')) {
            const match = intersected.name.match(/CameraIcon(\d+)/);
            if (match) {
              const cameraNumber = parseInt(match[1]);
              if (!isNaN(cameraNumber)) {
                const cameraData = cameraStore.getCameraById(cameraNumber);
                if (cameraData) {
                  console.log('摄像头闪烁状态:', cameraData.enableBlink);
                  if (cameraData.enableBlink) {  //报警弹窗显示
                    const msg = cameraStore.getAlarmMsg(cameraData.channelNumber) || {};
                    const rtsp_url_post=process.env.VUE_APP_RTSP_URL_POST
                    try {
                      const resp = await requestCameraRtsp(rtsp_url_post, msg.camera_name)
                      console.log('请求 RTSP 地址成功:', resp)
                    } catch (e) {
                      console.error('请求 RTSP 地址失败:', e)
                    }
                    const rtsp_url = process.env.VUE_APP_RTSP_URL + '/' + msg.camera_name + '.live.flv?originTypeStr=rtsp_push'
                    //post请求获取rtsp_url
                    const videoInfo = {
                      cameraName: msg.camera_name,
                      title: `摄像头 ${cameraNumber}`,
                      src: rtsp_url,
                      position: cameraData.name || '未知位置',
                      eventTime: msg.event_time || '未知时间',
                      alarmType: msg.event || '未知告警',
                      severity: msg.alarmLevel || 'low',
                      cameraId: cameraNumber
                    };
                    console.log('显示告警视频弹窗:', videoInfo);
                    showAlarmPopup(videoInfo);
                  } else {  //非报警弹窗显示
                    const rtsp_url=process.env.VUE_APP_RTSP_URL
                    const videoInfo = {
                      title: `${cameraData.name}`,
                      src: `${rtsp_url}/${cameraData.sipServerId}_${cameraData.channelId}.live.flv?originTypeStr=rtsp_push`,
                      position: cameraData.location || '未知位置',
                      alarmType: '跑冒滴漏',
                      severity: '重度'
                    };
                    videoLayout.value.addVideo(videoInfo);
                  }
                }
                break;
              }
            }
          }
        }
      }
    };
    
    const { connect, disconnect, send } = useSTOMPWebSocket({
      topic: '/topic/alarm/CameraAlarmFlashes',
      onMessage: msg => {
        //console.log('🚨 收到告警消息:', msg);
        if(msg.camerano) {
          // 使用 store 的 action 更新相机状态
          cameraStore.updateCameraBlinkByChannel(msg.camerano, msg.enableBlink);
          cameraStore.updateAlarmMsg(msg.camerano, msg);
        }
      }
    })
    onMounted(() => connect())
    onUnmounted(() => disconnect())

    /*const { connect: linkageConnect, disconnect: linkageDisconnect} = useSTOMPWebSocket({
      topic: '/topic/alarm/fire_gas_linkage_video',
      onMessage: async msg => {
        //根据controller_addr获取摄像头列表
        const response = await FireGasLinkageData(msg.controller_addr);
        //console.log('🔥 火气联动摄像头数据:55555', msg);
        //console.log('🔥 火气联动摄像头数据:55555', response);
        //根据摄像头编号列表获取摄像头列表
        const nos = response.cameraNos ? response.cameraNos.split(',').map(s=>s.trim()) : [];
        //console.log('🔥 火气联动摄像头编号列表55555:', nos);

        //根据摄像头编号列表获取摄像头列表
        for (const no of nos) {
          const cam = cameraList.value.find(c => String(c.channelNumber) === no);
          if (cam) {
            //const cameraData = cameraStore.getCameraById(cam.channelNumber);
            //console.log('找到匹配的摄像头55555:', cam);
            const rtsp_url=process.env.VUE_APP_RTSP_URL
            const info = {
              title: `${cam.name} (${cam.location})`,
              src: `${rtsp_url}/${cam.sipServerId}_${cam.channelId}.live.flv?originTypeStr=rtp_push`,
              position: cam.location,
              alarmType: '火气联动',
              severity: '中度'
            };  
            //console.log('火气联动摄像头数据55555:', info.src);
            fireGasLayout.value.addVideo(info); 
            //console.log('视频添加完成55555');
            
          } else {
            console.warn(`⚠️ 未找到编号为 ${no} 的摄像头`);
          }
        }
      }
    })
    onMounted(() => linkageConnect())
    onUnmounted(() => linkageDisconnect())
    // OPC 火气联动数据获取
    const FireGasLinkageDataOpc = async (fireAreaOpc) => {
      try {
        const res = await axios.get('/api/seacamera/firegas/query_opc', {
          params: { 
            fireAreaOpc: fireAreaOpc 
          }
        });
        return res.data;
      } catch (err) {
        console.error('🔥 OPC火气联动摄像头数据获取失败:', err);
        return { cameraNos: '' };
      }
    };

    // OPC 火气联动事件监听
    const { connect: linkageOpcConnect, disconnect: linkageOpcDisconnect } = useSTOMPWebSocket({
      topic: '/topic/alarm/fire_gas_linkage_video_opc',
      onMessage: async msg => {
        console.log('🔥 OPC火气联动摄像头数据:', msg);
        //根据fire_area_opc获取摄像头列表
        const response = await FireGasLinkageDataOpc(msg.fire_area_opc);
        console.log('🔥 OPC火气联动摄像头数据响应:', response);
        
        //根据摄像头编号列表获取摄像头列表
        const nos = response.cameraNos ? response.cameraNos.split(',').map(s=>s.trim()) : [];
        console.log('🔥 OPC火气联动摄像头编号列表:', nos);

        //根据摄像头编号列表获取摄像头列表
        for (const no of nos) {
          const cam = cameraList.value.find(c => String(c.channelNumber) === no);
          if (cam) {
            const rtsp_url=process.env.VUE_APP_RTSP_URL
            const info = {
              title: `${cam.name} (${cam.location})`,
              src: '/videos/1.mp4',     // `${rtsp_url}/${cam.sipServerId}_${cam.channelId}.live.flv?originTypeStr=rtp_push`,
              position: cam.location,
              alarmType: '火气联动(OPC)',
              severity: '中度'
            };  
            //console.log('🔥 OPC火气联动摄像头数据:', info.src);
            fireGasLayout.value.addVideo(info); 
            //console.log('🔥 OPC视频添加完成');
            
          } else {
            console.warn(`⚠️ 未找到编号为 ${no} 的摄像头`);
          }
        }
      }
    })


    onMounted(() => linkageOpcConnect())
    onUnmounted(() => linkageOpcDisconnect())*/
    // 修改后的 testFireGasLinkageMy 函数，支持多个测试视频
    const testFireGasLinkageMy = async () => {
      console.log('🔥 测试按钮被点击，开始执行testFireGasLinkageMy函数');
      
      // 检查fireGasLayout是否存在
      if (!fireGasLayout.value) {
        console.error('❌ fireGasLayout引用不存在');
        return;
      }
      
      // 检查cameraList是否有数据
      console.log('🔥 当前cameraList数据:', cameraList.value);
      console.log('🔥 cameraList长度:', cameraList.value.length);
      
      // 模拟获取摄像头数据
      const mockResponse = {
        cameraNos: '1,2,3'  // 假设摄像头编号为1,2,3
      };
      
      // 根据摄像头编号列表获取摄像头列表
      const nos = mockResponse.cameraNos ? mockResponse.cameraNos.split(',').map(s=>s.trim()) : [];
      console.log('🔥 测试火气联动摄像头编号列表:', nos);

      // 根据摄像头编号列表获取摄像头列表
      for (const no of nos) {
        const cam = cameraList.value.find(c => String(c.channelNumber) === no);
        if (cam) {
          const info = {
            title: `${cam.name} (${cam.location})`,
            src: '/videos/1.mp4',  // 使用本地测试视频
            position: cam.location,
            alarmType: '火气联动(测试)',
            severity: '中度'
          };
          console.log('🔥 测试火气联动摄像头数据:', info);
          fireGasLayout.value.addVideo(info);
          console.log('🔥 测试视频添加完成');
          
        } else {
          console.warn(`⚠️ 测试：未找到编号为 ${no} 的摄像头`);
        }
      }
      
      // 如果没有找到任何摄像头，直接添加一个测试视频
      if (cameraList.value.length === 0 || nos.length === 0) {
        console.log('🔥 没有找到匹配的摄像头，直接添加测试视频');
        const testInfo = {
          title: '测试摄像头',
          src: '/videos/1.mp4',  // 使用本地测试视频
          position: '测试位置',
          alarmType: '火气联动(测试)',
          severity: '中度'
        };
        console.log('🔥 直接添加测试视频数据:', testInfo);
        fireGasLayout.value.addVideo(testInfo);
        console.log('🔥 直接添加测试视频完成');
      }
    }


    // 组件挂载时初始化
    onMounted(() => {
      console.log('组件挂载，开始初始化...');
      initCamera();
      initRenderer();
      initControl();
      initLights();
      initWater();
      fetchCameraData();
      animate();

      window.addEventListener('resize', onResize);
      renderer.value.domElement.addEventListener('click', onClick);

      // 确保 SceneNavigation 组件可以正确渲染
      console.log('初始化完成，检查组件状态:', {
        camera: !!camera.value,
        controls: !!controls.value,
        renderer: !!renderer.value
      });
    });

    // 组件卸载时清理
    onBeforeUnmount(() => {
      if (ws) {
        ws.close();
      }
      //linkageWS.close();
      //alarmWS.close();
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', onResize);
      renderer.value.domElement.removeEventListener('click', onClick);
      controls.value.dispose();
      renderer.value.dispose();
    });

    const handleClosePopup = () => {
      console.log('ThreeDMappingMain: 关闭弹窗');
      currentAlarmVideo.value = null;
      showAlarmVideoPopup.value = false;
      
      console.log('弹窗状态:', {
        showAlarmVideoPopup: showAlarmVideoPopup.value,
        currentAlarmVideo: currentAlarmVideo.value
      });
    };

    const showAlarmPopup = (videoInfo) => {
      showAlarmVideoPopup.value = false;
      currentAlarmVideo.value = null;
      
      nextTick(() => {
        currentAlarmVideo.value = videoInfo;
        showAlarmVideoPopup.value = true;
      });
    };

    // 处理视角切换
    const handlePerspectiveChange = (val) => {
      console.log('视角切换:', val);
      if (val === 1) {
        // 切换到第一视角时，禁用轨道控制器
        controls.value.enabled = false;
      } else {
        // 切换到第三视角时，启用轨道控制器
        controls.value.enabled = true;
        // 恢复到第三视角预设
        camera.value.position.set(-82.8, 60.0, 86.1);
        controls.value.target.set(3.87, 40.13, -21.07);
        controls.value.update();
      }
    };

    // 处理相机更新
    const handleCameraUpdate = (data) => {
      if (data.position) {
        camera.value.position.set(data.position.x, data.position.y, data.position.z);
      }
      if (data.rotation !== undefined) {
        const quaternion = new THREE.Quaternion();
        quaternion.setFromEuler(new THREE.Euler(0, data.rotation, 0));
        camera.value.quaternion.copy(quaternion);
      }
      if (data.target) {
        controls.value.target.set(data.target.x, data.target.y, data.target.z);
        controls.value.update();
      }
    };

    // 处理控制器更新
    const handleControlsUpdate = (data) => {
      if (data.enabled !== undefined) {
        controls.value.enabled = data.enabled;
        if (data.enabled) {
          controls.value.update();
        }
      }
    };

    return {
      container,
      loading,
      layoutType,
      fireGasLayout,
      videoLayout,
      waterLoaded,
      tooltipVisible,
      tooltipPosition,
      hoveredCamera,
      cameraList,
      showAlarmVideoPopup,
      currentAlarmVideo,
      testFireGasLinkageMy,
      handleClosePopup,
      handlePerspectiveChange,
      handleCameraUpdate,
      handleControlsUpdate,
      camera,
      controls,
      renderer,
      connect,
      disconnect,
      send,
      showVideoCarousel, // 返回轮播图显示状态
      carouselVideos,   // 返回轮播图视频数据
    };
  }
};
</script>

<style scoped>
/* 主容器样式 */
#container {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

/* 场景漫游组件样式 */
.scene-navigation {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1000;
}
/* 测试按钮样式 */
.test-buttons {
  position: absolute;
  top: 50px;
  left: 10px;
  z-index: 1000;
  
}
.scene-navigation > * {
  pointer-events: auto;
}


/* 加载遮罩层样式 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 24px;
  z-index: 10;
}

/* 视频播放器样式 */
.video-player {
  width: 100%;
  height: auto;
  border-radius: 4px;
}

/* 面板标题样式 */
.panel-title {
  color: #fff;
  font-size: 16px;
  margin-bottom: 15px;
  padding-left: 10px;
  border-left: 3px solid #409EFF;
}

/* 状态指示点样式 */
.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  margin-right: 5px;
}

/* 在线状态样式 */
.status-dot.online {
  background-color: #67C23A;
  box-shadow: 0 0 4px #67C23A;
}

/* 离线状态样式 */
.status-dot.offline {
  background-color: #F56C6C;
  box-shadow: 0 0 4px #F56C6C;
}

/* 布局控制面板样式 */
.layout-control {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 100;
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 标题通用样式 */
.layout-title {
  display: inline-block;
  width: 80px;
  text-align: right;
  color: #fff;
  font-size: 14px;
  margin: 0;
  padding: 0;
}

.custom-tooltip {
  position: fixed;
  transform: translate(-50%, -110%);
  z-index: 999;
  pointer-events: none;
  animation: fadeIn 0.2s ease-out;
}

.tooltip-content {
  position: relative;
  background-color: rgba(0, 0, 0, 0.85);
  color: #fff;
  padding: 8px 14px;
  border-radius: 6px;
  font-size: 13px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  white-space: nowrap;
}

.tooltip-arrow {
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 6px solid rgba(0, 0, 0, 0.85);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, -120%);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -110%);
  }
}
</style>
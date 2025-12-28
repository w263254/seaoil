<template>
  <div>
    <a-col :md="14" :sm="24">
      <a-card :bordered="false"
        style="height: 83vh;overflow: auto;float:left;width:16vw;z-index: 2;background-color: #0f274f;margin: 2%;color: #ffffff;">
        <template #title>
          <div style="display: flex; align-items: center;">
            <div class="img2" @click="shouye()">
              <font style="font-size: medium;font-weight: 700;">系统概览</font>
            </div>
            <span style="margin-left: 20px;">单次巡检计划</span>
          </div>
        </template>
        <a-form :model="formState" class="custom-form" name="basic" :rowGap="2" display: inline-grid
          :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }" autocomplete="off" @finish="onFinish"
          @finishFailed="onFinishFailed">
          <a-form-item label="计划名称" name="patrolname">
            <a-input v-model:value="formData.patrolname" placeholder="请输入计划名称" allow-clear></a-input>
          </a-form-item>
          <a-form-item label="图纸" name="name">
            <!-- <j-dict-select-tag v-model:value="formData.name" placeholder="请选择巡检名称" @Change="changeName" dictCode="ins_patrol_project" /> -->
            <j-dict-select-tag v-model:value="formData.name" placeholder="请选择巡检名称" @Change="changeName" dictCode="seaoil_drawing,name,id" />
          </a-form-item>
          <!-- <a-form-item label="状态" name="state">
            <j-dict-select-tag v-model:value="formData.state" placeholder="请选择巡检状态" dictCode="ins_status" disabled/>
          </a-form-item> -->
          <a-form-item label="频次" name="choose">
            <a-input-number v-model:value="formData.frequency" :min="1" :max="24"/>
            <a-radio-group v-model:value="formData.executeIntervalType">
                <a-radio :value="0">
                  时
                </a-radio>
            </a-radio-group>
          </a-form-item>
          <a-form-item label="巡检时长" name="choose">
            <a-input-number v-model:value="formData.insTime" :min="1" :max="60" placeholder="请输入时间类型" />
            <a-radio-group v-model:value="formData.cycleType">
                <a-radio :value="0">
                  分
                </a-radio>
                <a-radio :value="1">
                  秒
                </a-radio>
            </a-radio-group>
          </a-form-item>
          <a-form-item label="巡检次数" name="choose">
            <a-input-number v-model:value="formData.num" :min="1" :max="10" />次
          </a-form-item>
          <a-form-item label="巡检区域" name="choose">
            <!-- <a-input v-model:value="formData.region" placeholder="请输入计划名称" allow-clear></a-input> -->
            <JDictSelectTag v-model:value="formData.region" placeholder="请选择巡检区域" dictCode="seaoil_platform,name,id"/>
          </a-form-item>
          <a-form-item label="巡检项目" name="choose">
            <!-- <a-radio-group v-model:value="formData.instype" dictCode="ins_project_type">
                <a-radio value="0">设备外观检查</a-radio>
                <a-radio value="1">运行状态检查</a-radio>
                <a-radio value="2">安全隐患排查</a-radio>
              </a-radio-group> -->
              <JDictSelectTag v-model:value="formData.instype"  placeholder="请输入巡检项目" dictCode="ins_project_type"/>
          </a-form-item>
          <a-form-item label="巡检内容" name="recordid" style="margin-bottom: 8px">
            <a-textarea v-model:value="formData.recordid" :rows="3" placeholder="请输入巡检内容" />
          </a-form-item>
          <a-form-item label="路线操作" name="eventDescribe" style="margin-bottom: 8px">
            <a-button type="primary" @click="hendleEdit" preIcon="ant-design:plus-outlined" >算法配置</a-button>
          </a-form-item>
          <a-form-item label="巡检操作" name="eventDescribe" style="margin-bottom: 8px">
            <a-button type="primary" @click="hendleAdd" style="margin-bottom: 8px">保存</a-button>
            <a-button type="primary" @click="startInspection(1)" style="margin-left: 8px">暂停</a-button>
          </a-form-item>
          <a-form-item :wrapper-col="{ span: 24 }">
            <div style="display: flex; justify-content: center; gap: 8px">
              <a-button type="primary" preIcon="ant-design:caret-right-filled" html-type="submit"
                @click="startInspection(0)">启动</a-button>
              <a-button type="primary" style="background-color: #3fd73f;" preIcon="ant-design:caret-right-filled" @click="startInspection(2)">恢复
              </a-button>
              <a-button type="primary" preIcon="ant-design:close-circle-filled" danger @click="startInspection(3)">停止
              </a-button>
            </div>
          </a-form-item>
        </a-form>
      </a-card>
    </a-col>
    <a-col :md="24" :sm="10" style="padding-top: 1.5%;">
      <a-row :gutter="[0,5]">
        <a-col>
          <a-card>
            <div>
              <div class="cell-player">
                  <div class="customVidel cell-player-4" id="borderId1">
                    <div class="videoCustomWH" id="videoIdf1">
                      <div class="videoCustomWH" style="height: 100%;" id="videoIds1">
                        <!-- <jessibucaPlayer
                          ref="jessibuca"
                          :video-url="videourl1"
                          :error="videoError"
                          :message="videoError"
                          fluent
                          autoplay
                          live
                        /> -->
                        <FlvPlayer id="player1" :ws-url="videourl1" :flvPlayer="flvPlayer1"/>
                        <!-- <jessibucaPlayer ref="videourl1" :key="video1" :video-url="videourl1" :error="videoError" :message="videoError" :muted="isMuted" fluent autoplay live ></jessibucaPlayer> -->
                        <!-- <jessibucaPlayer  ref="jessibucaPlayer1" :key="video11" video-url="ws://101.37.91.115:18085/rtp/34020000001320000118_34020000001320000118.live.flv?originTypeStr=rtp_push" :error="videoError" :message="videoError" fluent autoplay live ></jessibucaPlayer> -->
                        
                      </div>
                    </div>
                  </div>
                  <div class="customVidel cell-player-4" id="borderId2">
                    <div class="videoCustomWH" id="videoIdf2">
                        <FlvPlayer id="player2" :ws-url="videourl2" :flvPlayer="flvPlayer2"/>
                      <!-- <jessibucaPlayer ref="videourl2" :key="video2" :video-url="videourl2" :error="videoError2" :message="videoError2" :muted="isMuted" fluent autoplay live ></jessibucaPlayer> -->
                      <!-- <h265web
                        ref="jessibuca"
                        :controls="true"
                        :control-buttons="['play', 'time', 'volume', 'fullscreen']"
                          :config="{
                            showControl: true,  // 底层配置启用
                            operateArea: true   // 激活点击区域
                          }"
                        :visible.sync="showVideoDialog"
                        :video-url="videourl1"
                        :error="videoErro2"
                        :message="videoError2"
                        height="100px"
                        :has-audio="hasAudio"
                        fluent
                        autoplay
                        live
                      /> -->
                    </div>
                  </div>
                  <div class="customVidel cell-player-4" id="borderId3">
                    <div class="videoCustomWH" id="videoIdf3">
                      <img id="image" :src="imgSrc" style="width:33vw;height:38vh;"  width="33vw" height="38vh" @load="initCanvas"/>
                      <canvas id="canvas" style="position: absolute; left: 0;width:33vw;height:38vh;" width="33vw" height="38vh"/>
                    </div>
                  </div>
                  <div class="customVidel cell-player-4">
                    <div class="videoCustomWH" id="videoIdf4">
                      <div class="videoCustomWH" style="height: 100%;" id="videoIds4">
                        <FlvPlayer id="player4" :flvPlayer="flvPlayer4" :ws-url="videourl4"/>
                        <!-- <h265web
                          ref="jessibuca"
                          :visible.sync="showVideoDialog"
                          :video-url="videourl4"
                          :error="videoError4"
                          :message="videoError4"
                          :showButton="true"
                          height="100px"
                          :has-audio="hasAudio"
                          fluent
                          autoplay
                          live
                        /> -->
                        <!-- <jessibucaPlayer  ref="videourl4" :key="videourl4" :video-url="videourl4" :error="videoError4" :message="videoError4" fluent autoplay live ></jessibucaPlayer> -->
                        
                      </div>
                    </div>
                  </div>
              </div>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </a-col>
    
    <two-d-modal v-model:open="modalVisible" ref="twoDModal" @success="handleSuccess"></two-d-modal>
  </div>

</template>

<script>
  import { h,onMounted,reactive,ref,createApp,onBeforeUnmount ,nextTick } from 'vue';
  import Vue from '@vue/compat';
  import {    defHttp  } from '/@/utils/http/axios';
  import jessibucaPlayer from '@/components/common/jessibuca.vue'
  import h265web from '@/components/common/h265web.vue'
  import {    message  } from 'ant-design-vue';
  import flvjs from 'flv.js';
  import videoImg from '@/assets/customImages/jiaban.jpg';
  import img1 from "@/assets/customImages/decklower.jpg";
  import img2 from "@/assets/customImages/deckmid.jpg";
  import img3 from "@/assets/customImages/jiaban.jpg";
  import img11 from "@/assets/customImages/deckmidA.png";
  import img21 from "@/assets/customImages/decklowerB.png";
  import TwoDModal from './TwoDModal.vue';
  import FlvPlayer from '@/views/seaoil/video/FlvPlayer.vue';
  import { useRouter } from 'vue-router';

  const videoPlayer = ref(null);
  // const twoDModal = ref(null);
  const radius = 5;
  const blinkIntervalId = null;
  let flvPlayer = null;
  const clickPosition = ref({    x: 0,    y: 0  });
  let insNo = null;

  export default {
    components: {
      jessibucaPlayer,TwoDModal,FlvPlayer,useRouter,h265web
    },
    setup() {
      
    },
    data() {
      return {
        isMuted:true,
        router: null,
        cellCount: 4,
        videourl1:'',
        videourl2:'',
        videourl4:'',
        video1:'video1',
        video2:'video2',
        video4:'video4',
        modalVisible:false,
        ezPlayrList: [],
        imgName:"0",
        value: 1,
        countV: 0,
        imgSrc: "",
        clickVideo: 1,
        videoBottonDisabled: false,
        expandedKeys: ['0-0-0', '0-0-1'],
        autoExpandParent: true,
        isChecked1: true,
        isChecked2: false,
        isChecked2: false,
        selectA: '日常巡检计划A',
        checkedKeys: ['0-0-0'],
        selectedKeys: [],
        eventDescribe: `09:30\n涠洲11-4A区域设备外观检查完成`,
        Timer: null,
        CanvesTimer: null,
        dataList: [],
        treeData: [],
        nvrTreeData: [],
        ROBOT_STATE_RES: 30012,
        ANALYSIS_RESULT_RES: 30014,
        videoWindowConf: [2, 2],
        webSocket: null,
        imgDataList: [],
        urlList: {},
        dataSource4: [],
        columns4: [],
        ipagination4: {},
        visible: false,
        linevisible: false,
        formData: {
          id:"",
          no:"",
          patrolname:"",
          name:"",
          state:"",
          recordid:"",
          instype: "0",
          region: "",
          num: 1,
          frequency: 1,
          executeIntervalType:0,
          cycleType:0,
          insTime:1,
          imgurl: "",
          points : "",
          img: img1
        },
        formDataNo:"",
        pointX:null,
        pointY:null,
        timeoutIds :[],
        CanvesPoint:[],
        blinkIntervalId:null,
        modalVisible:false,
        selectedType:null,
        cameraNo:null,
        path:[],
        points:[],
        ctx:null,
        patrol:null,
        projectName:"",
        twoDModal: null,
        isVisible : true,
        records:[],
        deviceIp: ""
      };
    },
    created() {
      this.router = useRouter();
      this.ezPlayrList = new Array(0, 0, 0, 0)
      this.initForm();
    },
    mounted() {
      // 在组件销毁之前清除定时器
      onBeforeUnmount(() => {
        clearInterval(this.Timer);
      });
      // 可选：在页面刷新或关闭时也清理
      window.addEventListener('beforeunload', () => {
        clearInterval(this.Timer);
      });
    },
    beforeDestroy() {
      // 页面销毁时关闭ws。因为有可能ws连接接收数据尚未完成，用户就跳转了页面
      // 在需要主动关闭ws的地方都可以调用该方法
      this.onClose()
    },
    destroyed() {
      // 页面销毁时关闭ws。因为有可能ws连接接收数据尚未完成，用户就跳转了页面
      // 在需要主动关闭ws的地方都可以调用该方法
      this.onClose()
    },
    methods: {
      // 跳转到首页
      shouye() {
        this.router.push('/dashboard/analysis');
      },
      videoError(e){
        console.log("播放器错误：" + JSON.stringify(e));
      },
      videoError2(e){
        console.log("播放器错误：" + JSON.stringify(e));
      },
      videoError4(e){
        console.log("播放器错误：" + JSON.stringify(e));
      },
      
      // 初始化表单
      initForm(val){
        var pam = {column:"id",order:"asc",pageNo:1,pageSize:100};
        if(val != null){
          pam = {name:val.value,column:"id",order:"asc",pageNo:1,pageSize:100};
        }
        
        const result2 = defHttp.get({
          url: '/seaoil/seaoilPatrol/list',
          params: pam
        });
        result2.then(result3 => {
          this.formDataNo = result3.records[0].no;
          this.patrol = result3.records[0];
          this.formData.id = result3.records[0].id;
          this.formData.no = result3.records[0].no;
          this.formData.name = result3.records[0].name;
          this.formData.patrolname = result3.records[0].patrolname;
          this.formData.state = result3.records[0].state;
          this.formData.cycleType = result3.records[0].cycleType;
          this.formData.insTime = result3.records[0].insTime;
          // this.formData.recordid = result3.records[0].recordid;
          this.formData.instype = result3.records[0].instype;
          this.formData.region = result3.records[0].region;
          this.formData.frequency = result3.records[0].frequency;
          this.formData.points = result3.records[0].points;
          
          var idDom2 = document.getElementById("borderId3");
          var idDom3 = document.getElementById("videoIdf3");
          if (idDom3) {
            /* const recordlog1 = defHttp.get({
              url: '/seaoil/seaoilDrawing/queryById?id='+result3.records[0].name,
              params: null
            });
            recordlog1.then(item => {
              this.formData.imgurl = item.imgurl;
              this.imgSrc = item.imgurl;
            }) */
            if(this.formData.name==2){
              this.formData.imgurl = img2
              this.imgSrc = img2;
            }else if(this.formData.name==1){
              this.formData.imgurl = img1
              this.imgSrc = img1;
            }
            idDom3.classList.remove("videoCustomWH");
            // 设置图片源
            idDom2.style.backgroundSize = "cover";
          } else {
            console.error("元素未找到");
          }
          const recordlog = defHttp.get({
            url: '/seaoil/seaoilInsrecord/Alllist?id='+this.formData.id,
            params: null
          });
          recordlog.then(recods => {
            for(var i in recods){
              this.records.push(recods[i].inscontent);
            }
          this.formData.num = recods.length;
              this.formData.recordid = this.records.join('\n');
          })
          /* const localtions1 = defHttp.get({
            url: '/seaoil/seaoilDrawing/queryById?id='+this.formData.name,
            params: null
          });
          localtions1.then(item1 => {
            this.formData.points = item1.localtionsGroup;
          }) */
        });
        this.initCanvas();
        var that = this;
        setTimeout(function() {
          that.initWebSocket();
        }, 2000)
      },
      // 算法配置
      hendleEdit(){
        this.modalVisible = true;
        this.$refs.twoDModal.edit(this.formData);
      },
      // 保存任务
      hendleAdd(){
        const result = defHttp.post({
          url: '/seaoil/seaoilPatrol/addTask',
          params: this.formData
        });
      },
      // 图纸选择变化
      changeName(val){
        this.points = [];
        this.path = [];
        this.initForm(val);
        this.formData.name = val;
        if(this.formData.points =="" || this.points==null){
        }else{
          this.path = this.parsePoints(this.formData.points);
          this.points = this.parsePoints(this.formData.points);
          
          if(this.points==null){
            this.points = [];
          }
        }
      },
      // 字符串坐标转数组
      parsePoints (pointsStr) {
        if(pointsStr==null || pointsStr==''){
          return null;
        }else{
          return pointsStr.split(' -> ').map((pointStr) => {
            const [x, y, z, k ] = pointStr.split(',');
            return { x, y, z, k };
        });
        }
      },
     // 初始化 Canvas
     initCanvas () {
       this.img = document.getElementById("image");
       this.canvas = document.getElementById("canvas");
       if (this.img && this.canvas) {
         this.canvas.width = this.img.width;
         this.canvas.height = this.img.height;
         this.ctx = this.canvas.getContext('2d');
         // this.canvas.addEventListener('click', this.handleCanvasClick);
         // this.canvas.addEventListener('mousemove', this.handleCanvasMousemove);
         
         // 这里可以调用 redrawCanvas 来绘制点和线
         const ratio = Math.min(630 / 1000, 350 / 500);
         this.points = this.parsePoints(this.formData.points);
         if(this.points==null){
           this.points = [];
         }else{
           for(var i in this.points){
             this.points[i].x = this.points[i].x*ratio;
             this.points[i].y = this.points[i].y*ratio;
           }
         }
         this.redrawCanvas();
       } else {
         console.error("Image or canvas is not available");
       }
     },
      
      // 处理左键点击事件
      handleClick (event) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        // 保存点击位置
        clickPosition.value = {
          x,
          y,
        };
        // 显示提示框
        this.modalVisible = true;
      },
      
      // 处理右键点击事件
      handleRightClick () {
        if (this.points.length > 0) {
          this.points.pop(); // 删除最后一个点
          this.redrawCanvas();
          this.updatePath();
        }
      },
      // 算法确认
      handleModalCheckOk (x) {
        if (this.selectedType !== null) {
          // 添加点并绑定类型
          this.points.push({
            ...clickPosition.value,
            z: this.selectedType
          });
          this.redrawCanvas();
          this.updatePath();
        }
        this.modalVisible = false;
        this.selectedType = null;
        this.cameraNo = null;
      },
      // 处理提示框取消
      handleModalCheckCancel () {
        this.modalVisible = false;
        this.selectedType = null;
        this.cameraNo = null;
      },
      
      
      // 重新绘制 Canvas
      redrawCanvas () {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(image, 0, 0, this.canvas.width, this.canvas.height);
      
        // 绘制所有连线
        for (let i = 1; i < this.points.length; i++) {
          const prevPoint = this.points[i - 1];
          const currentPoint = this.points[i];
          this.drawLine(prevPoint.x, prevPoint.y, currentPoint.x, currentPoint.y);
        }
        // 绘制所有点
        this.points.forEach((point1) => {
          this.drawPoint(point1.x, point1.y, point1.z, point1.k);
        });
      },
      
      replayPath (savedPoints) {
        if(savedPoints==null){
          this.path = [];
        }else{
          this.points = savedPoints; // 更新 points 数据
          this.redrawCanvas(); // 重新绘制 Canvas
          this.updatePath(); // 更新路径显示
        }
      },
      
      // 更新路径
      updatePath () {
        this.path = [];
        for (let i = 1; i < this.points.length; i++) {
          const prevPoint = this.points[i - 1];
          const currentPoint = this.points[i];
          this.path.push(
            `${prevPoint.x},${prevPoint.y},${prevPoint.z} -> ${currentPoint.x},${currentPoint.y},${currentPoint.z}`);
        }
        this.formData.points = this.path;
      },
      // 绘制所有点
      draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let p of this.points) {
          if (p.show !== false) {
            this.drawPoint(p.x, p.y, p.z, p.k);
          }
        }
      },
      // 绘制点
      drawPoint(x, y, z, k) {
        var color = '';
        if(k=="t"){
          color = 'red';
        }else{
          color = 'gray';
        }
        this.ctx.beginPath();
        this.ctx.arc(x, y, 5, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.fill();
        this.ctx.closePath();
        
        this.ctx.font = '12px Arial';
        this.ctx.fillStyle = 'black';
        this.ctx.fillText(`${z}`, x + 10, y + 5);
      },
      // 绘制点的函数
      drawPoint1(x, y,k) {
        var color = '';
        if(k=="t"){
          color = 'red';
        }else if(k=="p"){
          color = 'black';
        }else{
          color = 'gray';
        }
        this.ctx.beginPath();
        this.ctx.arc(x, y, 5, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.fill();
        this.ctx.closePath();
      },
      
      // 清除点的函数
      clearPoint(x, y) {
          this.ctx.clearRect(x - 6, y - 6, 12, 12); // 清除一点的区域（稍大一点以避免残影）
      },
      startBlinking (clickX, clickY)  {
          if (this.CanvesTimer !== null) return;
          
          this.CanvesTimer = setInterval(() => {
              if (this.isVisible) {
                  this.clearPoint(clickX, clickY);
                  this.isVisible = false;
              } else {
                  this.drawPoint1(clickX, clickY, "t");
                  this.isVisible = true;
              }
          }, 500);
          
      },
      // 点击检测
      handleCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        
        for (const p of this.points) {
          if (this.isPointInCircle(clickX, clickY, p.x, p.y, 5)) {
            this.startBlinking(p.x, p.y);
            clearInterval(this.CanvesTimer);
            // this.startFlashing(p);
            break;
          }
        }
      },
      
      isPointInCircle(cx, cy, px, py, r) {
        return Math.hypot(px - cx, py - cy) <= r;
      },

      // 鼠标移入点击特效
      handleCanvasMousemove(e) {
        const rect = this.canvas.getBoundingClientRect();
          const mouseX = e.clientX - rect.left;
          const mouseY = e.clientY - rect.top;
          let isOverPoint = false;
          for (let point of this.points) {
            const dx = mouseX - point.x;
            const dy = mouseY - point.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance <= 5) {
              // 鼠标悬停在点上
              isOverPoint = true;
              break;
            }
          }
        
          // 更改鼠标样式
          if (isOverPoint) {
            this.canvas.style.cursor = 'pointer'; // 变为小手
          } else {
            this.canvas.style.cursor = 'default'; // 恢复默认
          }
      },
      
      // 绘制线
      drawLine (x1, y1, x2, y2) {
        // 绘制线
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.strokeStyle = 'blue';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        this.ctx.closePath();
      
        // 绘制箭头
        this.drawArrow(x1, y1, x2, y2);
      },
      
      // 绘制箭头
      drawArrow (x1, y1, x2, y2) {
        const arrowLength = 10; // 箭头长度
        const angle = Math.atan2(y2 - y1, x2 - x1); // 计算线的角度
      
        // 绘制箭头
        this.ctx.beginPath();
        this.ctx.moveTo(x2, y2);
        this.ctx.lineTo(
          x2 - arrowLength * Math.cos(angle - Math.PI / 6),
          y2 - arrowLength * Math.sin(angle - Math.PI / 6)
        );
        this.ctx.moveTo(x2, y2);
        this.ctx.lineTo(
          x2 - arrowLength * Math.cos(angle + Math.PI / 6),
          y2 - arrowLength * Math.sin(angle + Math.PI / 6)
        );
        this.ctx.strokeStyle = 'blue';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        this.ctx.closePath();
      },
      
      // 清除画布
      clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(image, 0, 0, this.canvas.width, this.canvas.height);
        this.points = [];
        this.path = [];
      },
      // 启动巡检
      startInspection(state){
        var jsonData = this.formData;
        jsonData.state = state;
        const result = defHttp.post({
          url: '/seaoil/seaoilPatrol/handle',
          params: jsonData,
        });
      },
      stopCanvesTimer(){
        clearInterval(this.CanvesTimer);
      },
    initWebSocket() {
      var wsUrl = 'ws://192.168.137.68:6788?id='+this.formData.id;
      const _this = this
      if (window.WebSocket) {
        //当前登陆的人
        let ws = new WebSocket(wsUrl) // 建立连接
        _this.ws = ws
        // 服务器连接成功
        ws.onopen = function() {
          //连接成功 点击设备时 发送设备id到服务端 服务端拿到设备id进行处理
          console.log('连接成功')
        }
        // 服务器连接关闭
        ws.onclose = function() {
          console.log('连接关闭')
          _this.reconnect()
        }
        // 服务器连接关闭
        ws.onclose1 = function() {
          ws.close();
          console.log('连接关闭')
        }
        // 服务器连接出错
        ws.onerror = function() {
          console.log('连接出错')
        }
        // 解析信息
        ws.onmessage = function(e) {
          // console.log(e)
          if(e.data!=="连接成功"){
            var robotdata = JSON.parse(e.data)
            _this.message(robotdata)
          }
          //console.log(robotdata)
        }
      }
    },
    message(e) {
      this.formData.state = 1;
      this.stopCanvesTimer();
      const data = JSON.parse(event.data);
      const ratio = Math.min(630 / 1000, 350 / 500);
      this.pointX = data.x*ratio
      this.pointY = data.y*ratio
      this.drawPoint1(this.pointX, this.pointY, "p");
      /* this.CanvesTimer = setInterval(() => {
        // 点闪烁
        if (this.isVisible) {
            this.clearPoint(this.pointX, this.pointY);
            this.isVisible = false;
        } else {
            this.drawPoint1(this.pointX, this.pointY, "t");
            this.isVisible = true;
        }
      },500) */
      this.countV = this.countV+1;
      if (this.countV === 3) {
        this.countV = 4;
      }else if(this.countV>4){
        this.countV = 1;
      }
      this.isVisible = false;
      const result = defHttp.get({
        url: '/seaoil/seaoilCamera/sendDevicePush',
        params: {
          "deviceNo": data.cameraNo
        }
      });
      if(this.countV==1){
        this.videourl1 = '';
        this.videourl1 = data.cameraUrl;
      }else if(this.countV==2){
        this.videourl2 = '';
        this.videourl2 = data.cameraUrl;
      }else{
        this.video4 = Date.now()+"";
        this.videourl4 = '';
        this.videourl4 = data.cameraUrl;
      }
        // this.drawPoint1(this.pointX, this.pointY, "t");
      // if(data.state===1){
      //   this.stopCanvesTimer();
      // }
    },
    onClose() {
      this.ws.onclose();
    },
    reconnect() {
      // lockReconnect加锁，防止onclose、onerror两次重连
      if (this.limitConnect > 0) {
        this.limitConnect--;
        this.timeConnect++;
        console.log("第" + this.timeConnect + "次重连");
        // 进行重连
        setTimeout(() => {
          this.initWebSocket()
        }, 5000);
    
      } else {
        console.log("TCP连接已超时");
      }
    }
    },
    beforeDestroy() {},
  };
</script>

<style scoped>
  .overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.7);
    /* 半透明背景 */
    z-index: 999;
    /* 确保覆盖在其他元素上 */
  }

  #components-affix-demo-target.scrollable-container {
    height: 85vh;
    overflow-y: scroll;
  }

  #components-affix-demo-target .background {
    padding-top: 0px;
    height: 61vh;
  }

  .setVideoBorder {
    background-color: black;
    height: 100%;
    color: white;
    text-align: center;
    border: 2px #9b9c9d solid;
    position: relative;
  }

  .video-head {
    position: absolute;
    top: 0;
    right: 0;
    width: auto;
    z-index: 999;
    display: none;
  }

  .customVidel:hover .video-head,
  .setVideoBorder:hover .video-head {
    display: block;
    /* 鼠标悬停时显示关闭按钮 */
  }

  .videoCustomWH {
    height: 100%;
    width: 100%;
    z-index: 1;
    background: #1a1a1a;
  }

  .cell-tool {
    height: 40px;
    line-height: 30px;
    padding: 0 7px;
  }

  .cell-player {
    cursor: pointer;
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    /* justify-content: space-between; */
    margin-left: 7px;
    margin-top: 3px;
  }

  .cell-player-4 {
    /* width: 49.78%; */
    /* height: 29.25vh !important; */
    width: 49.78%;
    height: 38.25vh !important;
    box-sizing: border-box;
  }

  .cell-player-1 {
    width: 99.51%;
    /* height: 58.5vh !important; */
    height: 76.5vh !important;
    box-sizing: border-box;
  }

  .cell-player-6-1 {
    width: 66.34%;
    /* height: 39vh  !important; */
    height: 51vh !important;
    box-sizing: border-box;
  }

  .cell-player-6-2 {
    width: 33.17%;
    /* height: 19.5vh !important; */
    height: 25.5vh !important;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
  }

  .cell-player-6-none {
    display: none;
  }

  .cell-player-6-2-cell {
    width: 100%;
    height: 25.5vh !important;
    box-sizing: border-box;
  }

  .cell-player-6 {
    width: 33.17%;
    height: 25.5vh !important;
    box-sizing: border-box;
  }

  .cell-player-9 {
    width: 33.17%;
    height: 25.5vh !important;
    box-sizing: border-box;
  }

  .cell-player-16 {
    width: 24.8775%;
    height: 14vh !important;
    box-sizing: border-box;
  }

  .cell {
    display: flex;
    flex-direction: column;
    height: 100vh;
  }

  .customVidel {
    background-color: black;
    height: 100%;
    border: 1px solid #5c5c5c;
    color: white;
    text-align: center;
    position: relative;
  }

  .tdStyle {
    padding: 0;
    margin: 0;
    line-height: 0;
    overflow: hidden;
  }

  .closeX {
    position: absolute;
    right: 5px;
    top: 5px;
    font-size: 17px;
    z-index: 2;
  }

  .moniterDisplay {
    background-color: #000000;
  }

  .videoId {
    background-color: #000000;
  }

  .imgStyle {
    height: 20vh;
    width: 18vw;
  }

  .ant-carousel>>>.slick-slide {
    text-align: center;
    height: 180px;
    width: 186px;
    line-height: 180px;
    background: #5e82c6;
    overflow: hidden;
  }

  .ant-carousel>>>.custom-slick-arrow {
    width: 25px;
    height: 25px;
    font-size: 25px;
    color: #000;
    /* background-color: rgba(31, 45, 61, 0.11); */
    opacity: 0.8;
  }

  .ant-carousel>>>.custom-slick-arrow:first-child {
    left: -30px;
  }

  .ant-carousel>>>.custom-slick-arrow:last-child {
    right: -30px;
  }

  .ant-carousel>>>.custom-slick-arrow:before {
    display: none;
  }

  .ant-carousel>>>.custom-slick-arrow:hover {
    opacity: 1;
  }

  .ant-carousel>>>.slick-slide h3 {
    color: #fff;
  }
  .img2 {
    width: 110px;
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
</style>
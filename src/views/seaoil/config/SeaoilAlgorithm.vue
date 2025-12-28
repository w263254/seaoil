<template>
  <div>
    <a-row>
      <a-col :md="5" :sm="12">
        <a-card :bordered="false" title="监控节点"
          style="height: 83vh; overflow: auto;  z-index: 2; background-color: #0f274f; margin: 7%; color: #ffffff;">
          <div style="padding-left: 16px; margin-top: 5px;">
            <a-tree class="draggable-tree" style="background-color: #0f274f; color: #fff;" draggable block-node
              :tree-data="treeData1" @select="onselect" />
          </div>
        </a-card>
      </a-col>

      <a-col :md="12" :sm="12" style="padding-top: 1.5%;margin-left: -1%;">
        <a-row :gutter="[0, 5]">
          <a-col>
            <a-card>
              <div>
                <div class="cell-player">
                  <div :class="cellClass(i)" v-for="i in cellCount" :key="i">
                    <div @click="setVideo(i)" class="customVidel" :id="'borderId' + i" v-if="cellCount != 6">
                      <div class="video-head closeTb" style="z-index: 999;">
                        <a href="javascript:void(0);" :id="'videoId' + i" v-on:click="test2(i);"
                          :class="'videoId' + i + '  closeX'">✖</a>
                      </div>
                      <div class="videoCustomWH" :id="'videoIdf' + i">
                        <div class="videoCustomWH" style="height: 100%;" :id="'videoIds' + i"></div>
                      </div>
                    </div>
                    <div @click="setVideo(i)" class="customVidel" :id="'borderId' + i"
                      v-if="cellCount == 6 && i != 2 && i != 3">
                      <div class="video-head closeTb" style="z-index: 999;">
                        <a href="javascript:void(0);" :id="'videoId' + i" v-on:click="test2(i);"
                          :class="'videoId' + i + '  closeX'">✖</a>
                      </div>
                      <div class="videoCustomWH" :id="'videoIdf' + i">
                        <div class="videoCustomWH" style="height: 100%;" :id="'videoIds' + i"></div>
                      </div>
                    </div>
                    <template v-if="cellCount == 6 && i == 2">
                      <div class="cell-player-6-2-cell">
                        <div @click="setVideo(i)" class="customVidel" :id="'borderId' + i">
                          <div class="video-head closeTb" style="z-index: 999;">
                            <a href="javascript:void(0);" :id="'videoId' + i" v-on:click="test2(i);"
                              :class="'videoId' + i + '  closeX'">✖</a>
                          </div>
                          <div class="videoCustomWH" :id="'videoIdf' + i">
                            <div class="videoCustomWH" style="height: 100%;" :id="'videoIds' + i"></div>
                          </div>
                        </div>
                        <div @click="setVideo(i + 1)" class="customVidel" :id="'borderId' + (i + 1)">
                          <div class="video-head closeTb" style="z-index: 999;">
                            <a href="javascript:void(0);" :id="'videoId' + (i + 1)" v-on:click="test2(i + 1);"
                              :class="'videoId' + (i + 1) + '  closeX'">✖</a>
                          </div>
                          <div class="videoCustomWH" :id="'videoIdf' + (i + 1)">
                            <div class="videoCustomWH" :id="'videoIds' + (i + 1)">
                            </div>
                          </div>
                        </div>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </a-card>
          </a-col>
        </a-row>
      </a-col>

      <a-col :md="7" :sm="12" style="padding-top: 1.5%;">
        <a-tabs v-model:activeKey="activeKey" centered style="background-color: rgb(15, 39, 79);height:83vh">
          <a-tab-pane key="1" tab="告警查询">
            <a-table :dataSource="dataSource" :columns="columns" size="middle" style="heigth:83vh;">
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'action'">
                  <a @click="onLook(record)">查看</a>
                </template>
              </template>
            </a-table>
          </a-tab-pane>
          <a-tab-pane key="2" tab="算法设置">
            <a-form :model="formState" class="custom-form" name="basic" :rowGap="2" display: inline-grid :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }"
              autocomplete="off" @finish="onFinish" @finishFailed="onFinishFailed">
              <a-form-item label="名称" name="name">
                <a-input v-model:value="formState.name" />
              </a-form-item>
              <a-form-item label="算法选择" name="choose">
                <a-button type="primary" v-model:value="formState.algorithm" @click="chooseAlgorithm">选择算法</a-button>
              </a-form-item>
              <a-form-item label="开始时间" name="startTime">
                <a-input-number v-model:value="formState.starttimeHour" style="width: 20%" />-时
                <a-input-number v-model:value="formState.endtimeHour" style="width: 20%" />-分
              </a-form-item>
              <a-form-item label="结束时间" name="endTime">
                <a-input-number v-model:value="formState.starttimeMinute" style="width: 20%" />-时
                <a-input-number v-model:value="formState.endtimeMinute" style="width: 20%" />-分
              </a-form-item>
              <a-form-item label="事件上报间隔" name="eventReport">
                <a-checkbox v-model:value="formState.isReport" v-model:checked="formState.isReport">上报平台</a-checkbox>
                <a-input-number v-model:value="formState.isReportInterval" style="width: 20%" />-秒
              </a-form-item>
              <a-form-item label="事件报警等级" name="eventLevel">
                <JDictSelectTag v-model:value="formState.eventLevel" placeholder="请输入告警级别" dictCode="alarm_level" />
              </a-form-item>
              <a-form-item label="事件处理" name="eventHandle">
                <a-checkbox v-model:value="formState.eventHandle" v-model:checked="formState.eventHandle">发生次数事件报警时进行抓图</a-checkbox>
              </a-form-item>
              <a-form-item label="事件录像" name="eventVideo">
                <a-checkbox v-model:value="formState.isEventVideo" v-model:checked="formState.isEventVideo">上报平台</a-checkbox>
                <a-input-number v-model:value="formState.eventVideo" style="width: 20%" />-秒
              </a-form-item>
              <a-form-item label="检测判定区域" name="isJudge">
                <a-checkbox v-model:value="formState.isJudge" v-model:checked="formState.isJudge">在画面中显示动态检测区域</a-checkbox>
              </a-form-item>
              <a-form-item label="联动跟踪" name="isTrack">
                <a-checkbox v-model:value="formState.isTrack" v-model:checked="formState.isTrack">画面中有人出现时进行跟踪</a-checkbox>
              </a-form-item>
              <a-form-item label="描述" name="eventDescribe" style="margin-bottom: 8px">
                <a-textarea v-model:value="formState.eventDescribe" :rows="4" placeholder="请输入描述内容" />
              </a-form-item>
              <a-form-item :wrapper-col="{ offset: 8, span: 16 }">
                <a-button type="primary" html-type="submit" @click="resetForm">重置</a-button>
                <!-- <a-button type="primary" html-type="submit" style="margin-left: 4px">确认</a-button> -->
                <a-button type="primary" html-type="submit" @click="addOrUpdate" style="margin-left: 4px">修改</a-button>
                <a-popconfirm
                    title="Are you sure delete this task?"
                    ok-text="Yes"
                    cancel-text="No"
                    @confirm="deletedAlgorithm"
                    @cancel="cancel"
                  >
                  <a-button type="primary" html-type="submit" style="margin-left: 4px">删除</a-button>
                </a-popconfirm>
              </a-form-item>
            </a-form>
            <a-modal v-model:open="open" title="选择算法" @ok="handleOk">
              <a-row :gutter="[16, 24]">
                <a-col :span="6">
                  <div class="image-item" :class="{ selected: selectedIndex === 0 }" @click="selectItem(0)">
                    <img src="../../../assets/customImages/alarm1.png" alt="图片" style="width: 100%; height: auto;" />
                    <span class="image-label">泄露检测</span>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="image-item" :class="{ selected: selectedIndex === 1 }" @click="selectItem(1)">
                    <img src="../../../assets/customImages/alarm2.png" alt="图片" style="width: 100%; height: auto;" />
                    <span class="image-label">火焰检测</span>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="image-item" :class="{ selected: selectedIndex === 2 }" @click="selectItem(2)">
                    <img src="../../../assets/customImages/alarm1.png" alt="图片" style="width: 100%; height: auto;" />
                    <span class="image-label">仪表识别</span>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="image-item" :class="{ selected: selectedIndex === 3 }" @click="selectItem(3)">
                    <img src="../../../assets/customImages/alarm3.png" alt="图片" style="width: 100%; height: auto;" />
                    <span class="image-label">通道占用</span>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="image-item" :class="{ selected: selectedIndex === 4 }" @click="selectItem(4)">
                    <img src="../../../assets/customImages/alarm1.png" alt="图片" style="width: 100%; height: auto;" />
                    <span class="image-label">挂点识别</span>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="image-item" :class="{ selected: selectedIndex === 5 }" @click="selectItem(5)">
                    <img src="../../../assets/customImages/alarm3.png" alt="图片" style="width: 100%; height: auto;" />
                    <span class="image-label">状态识别</span>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="image-item" :class="{ selected: selectedIndex === 6 }" @click="selectItem(6)">
                    <img src="../../../assets/customImages/alarm1.png" alt="图片" style="width: 100%; height: auto;" />
                    <span class="image-label">超温识别</span>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="image-item" :class="{ selected: selectedIndex === 7 }" @click="selectItem(7)">
                    <img src="../../../assets/customImages/alarm2.png" alt="图片" style="width: 100%; height: auto;" />
                    <span class="image-label">其他检测</span>
                  </div>
                </a-col>
              </a-row>
            </a-modal>
          </a-tab-pane>
        </a-tabs>
      </a-col>
    </a-row>
  </div>

</template>

<script>
  import {
    h,
    onMounted,
    reactive,
    ref,
    createApp,
    onBeforeUnmount
  } from 'vue';
  import Vue from '@vue/compat';
  import {
    defHttp
  } from '/@/utils/http/axios';
  import jessibucaPlayer from '@/components/common/jessibuca.vue'
  import videoImg from '@/assets/videoImg/1.jpg';
  import FlvPlayer from '@/views/seaoil/video/FlvPlayer.vue';
  import {
    message
  } from 'ant-design-vue';
  import flvjs from 'flv.js';

  const videoPlayer = ref(null);
  let flvPlayer = null;

  export default {
    components: {
      jessibucaPlayer,FlvPlayer
    },
    data() {
      return {
        cellCount: 4,
        ezPlayrList: [],
        treeData1: [],
        activeKey: "1",
        clickVideo: 1,
        videourl1:'',
        videourl2:'',
        videourl4:'',
        componentInstances:[],
        formState: {
          id:'',
          name:'',
          algorithm:'',
          starttimeHour:'',
          endtimeHour:'',
          starttimeMinute:'',
          endtimeMinute:'',
          isReport:false,
          isReportInterval:'',
          eventLevel:'',
          eventHandle:false,
          eventVideo:'',
          isEventVideo:false,
          isJudge:false,
          isTrack:false,
          eventDescribe:'',
          deviceNo:''
        },
        formState1: {
          id:'',
          name:'',
          algorithm:'',
          starttimeHour:'',
          endtimeHour:'',
          starttimeMinute:'',
          endtimeMinute:'',
          isReport:false,
          isReportInterval:'',
          eventLevel:'',
          eventHandle:false,
          eventVideo:'',
          isEventVideo:false,
          isJudge:false,
          isTrack:false,
          eventDescribe:'',
          deviceNo:''
        },
        deviceNo:'',
        selectedIndex: null,
        open: false,
        videoBottonDisabled: false,
        expandedKeys: ['0-0-0', '0-0-1'],
        autoExpandParent: true,
        checkedKeys: ['0-0-0'],
        selectedKeys: [],
        dataList: [],
        treeData: [],
        nvrTreeData: [],
        ROBOT_STATE_RES: 30012,
        ANALYSIS_RESULT_RES: 30014,
        videoWindowConf: [2, 2],
        webSocket: null,
        imgDataList: [],
        urlList: {},
        columns4: [],
        ipagination4: {},
        visible: false,
        dataSource: [],
        columns: [{
            title: '告警设备',
            dataIndex: 'cameraNo_dictText',
          },
          {
            title: '点位',
            dataIndex: 'belongPoint_dictText',
          },
          {
            title: '告警类型',
            dataIndex: 'alarmType_dictText',
          },
          {
            title: '时间',
            dataIndex: 'createTime',
          },
          {
            title: '操作',
            dataIndex: 'action',
            width: 50,
            key: 'action',
          },
        ],
        deviceIp: ""
      };
    },
    created() {
      this.ezPlayrList = new Array(0, 0, 0, 0)
      this.treeList();
      this.alarmList();
    },
    methods: {
      resetForm() {
            // 将formState重置为initialFormState的副本
            this.formState = this.formState1;
          },
      treeList() {
        try {
          const result = defHttp.get({
            url: '/seaoil/seaoilPlatform/tree',
            params: {
              "level": 4
            }
          });
          result.then(result1 => {
            const treeData = result1.treeList; // 从结果中提取 treeData
            this.treeData1 = treeData;
          });
        } catch (error) {
          console.error('Error fetching data:', error); // 错误处理
        }
      },
      alarmList() {
        try {
          const result = defHttp.get({
            url: '/seaoil/seaoilAlarm/list',
            params: {},
          });
          // dataSource.value = result.records;
          result.then(result1 => {
            const records1 = result1.records; // 从结果中提取 treeData
            this.dataSource = records1;
          });
        } catch (error) {
          console.error('Error fetching data:', error); // 错误处理
        }
      },
      addOrUpdate(){
        if(this.deviceNo==''|| this.deviceNo==null){
          message.warning('请选择设备后配置算法');
          return;
        }
        if(this.selectedIndex==null){
          message.warning('您还未选择算法');
          return;
        }
        this.formState.deviceNo = this.deviceNo;
        this.formState.algorithm =  this.selectedIndex;
        if(this.formState.id=='' || this.formState.id==null){
          try {
            const result = defHttp.post({
              url: '/seaoil/seaoilAlgorithmConfig/add',
              params: this.formState,
            });
          } catch (error) {
            console.error('Error fetching data:', error); // 错误处理
          }
        }else{
          try {
            const result = defHttp.post({
              url: '/seaoil/seaoilAlgorithmConfig/edit',
              params: this.formState,
            });
          } catch (error) {
            console.error('Error fetching data:', error); // 错误处理
          }
        }
      },
      deletedAlgorithm(){
        if(this.deviceNo==''|| this.deviceNo==null){
          message.warning('请选择设备后进行相关操作');
          return;
        }
        try {
          const result = defHttp.delete({
            url: '/seaoil/seaoilAlgorithmConfig/delete?id='+this.formState.id,
            params: null,
          });
          result.then(result1 => {
            this.formState = this.formState1
          });
        } catch (error) {
          console.error('Error fetching data:', error); // 错误处理
        }
      },
      selectItem(index) {
        this.selectedIndex = index;
      },
      onLook(key) {
        const image = new Image();
        image.src = videoImg;
        image.onload = () => {
          // 创建弹出层
          const previewContainer = document.createElement('div');
          previewContainer.style.position = 'fixed';
          previewContainer.style.top = 0;
          previewContainer.style.bottom = 0;
          previewContainer.style.left = 0;
          previewContainer.style.right = 0;
          previewContainer.style.backgroundColor = 'rgba(0,0,0,0.8)';
          previewContainer.style.display = 'flex';
          previewContainer.style.justifyContent = 'center';
          previewContainer.style.alignItems = 'center';
          document.body.appendChild(previewContainer);
          // 在弹出层中添加图片
          const previewImage = document.createElement('img');
          previewImage.src = videoImg;
          previewImage.style.maxWidth = '80%';
          previewImage.style.maxHeight = '80%';
          previewContainer.appendChild(previewImage);
          // 点击弹出层，关闭预览
          previewContainer.addEventListener('click', () => {
            document.body.removeChild(previewContainer);
          });
        };
      },
      chooseAlgorithm() {
        this.open = true;
        if (this.formState.algorithm.trim() === "") {
            return null;
          }
        this.selectedIndex = Number(this.formState.algorithm);
      },
      handleOk() {
        this.open = false;
      },
      onselect(selectedKeys, info) {
        if (info.node.dataRef.level == 4) {
          this.deviceNo = info.node.dataRef.key;
          this.getDeviceByNo(this.deviceNo);
          this.selectedKeys = selectedKeys;
        } else {
          message.info('请选择像机节点查看视频');
        }
      },
      setVideo(id) {
        var idDom = document.getElementById("borderId" + id);
        idDom.setAttribute("class", "setVideoBorder");
        this.clickVideo = id
        for (var i = 1; i <= 4; i++) {
          if (i != id) {
            var idDom2 = document.getElementById("borderId" + i);
            idDom2.setAttribute("class", "customVidel");
          }
        }

      },
      cellCountEvent(length) {
        let that = this
        //设置按钮为禁用, 3秒后打开. 按钮点击太快, 流的播放停止会异常, 会占用萤石云播放通道
        this.videoBottonDisabled = true
        setTimeout(function() {
          that.videoBottonDisabled = false
        }, 500)
        this.clickVideo = null
        this.ezPlayrList.forEach((item, index) => {
          if (item != 0) {
            //停止播放
            this.stop(that.ezPlayrList[index])
            let parent = document.getElementById("videoIdf" + (index + 1));
            //删除播放窗口的DOM, ID为窗口num数,因此索引要加1. -wrap为播放是自动拼接的ID字符
            var child = document.getElementById("videoIds" + (index + 1));
            parent.removeChild(child);
            //删除完后重新添加新的DOM
            var objE = document.createElement("div");
            objE.innerHTML = '<div class="videoCustomWH" id="' + 'videoIds' + (index + 1) + '"></div>';
            // objE.innerHTML = '<video ref="videoPlayer" :ref="`videoPlayer${'+(index+1) +'}`" class="videoCustomWH" id="'+ 'videoIds'+(index+1) +'" controls></video>';
            parent.appendChild(objE.childNodes[0])

            //将之前正在播放的设备重新set到新窗口
            this.setEZopen(index, "videoIdf" + (index + 1), "videoIds" + (index + 1), item.accessToken, item.url)
          }
        })

        //修改数组长度
        if (this.ezPlayrList.length >= 4) {
          this.ezPlayrList.splice(length, this.ezPlayrList.length - length)
        } else {
          let a = 4 - this.ezPlayrList.length
          for (var i = 0; i < a; i++) {
            this.ezPlayrList.push(0)
          }
        }
      },
      cellClass(index) {
        return ['cell-player-4']
      },
      removeComponent(id){
        const instance = this.componentInstances[id];
        if (instance) {
          // 卸载 Vue 组件
          instance.app.unmount();
          // 移除 DOM 元素
          if (instance.container.parentNode) {
            instance.container.parentNode.removeChild(instance.container);
          }
          // 这里可以删除引用，避免内存泄漏
          delete this.componentInstances[id];
        }
      },
      test2(id) {
        this.removeComponent(id);
        if (flvPlayer) {
          flvPlayer.pause(); // 停止 flv.js 播放器
        }
        //根据播放窗口num和list索引停止播放
        // this.stop(this.ezPlayrList[id - 1])
        // this.$message.info('已停止', 2);
        //修改播放对象为0, 代码改窗口已解除占用, 可重新播放到改窗口
        this.ezPlayrList[id - 1] = 0;
        let parent = document.getElementById("videoIdf" + id);
        //删除播放窗口的DOM, ID为窗口num数. -wrap为播放是自动拼接的ID字符
        var child = document.getElementById("videoIds" + id);
        parent.removeChild(child);
        //删除完后重新添加新的DOM
        var objE = document.createElement("div");
        objE.innerHTML = '<div class="videoCustomWH" id="' + 'videoIds' + id + '"></div>';
        // objE.innerHTML = '<video ref="videoPlayer" :ref="`videoPlayer${'+(index+1) +'}`" class="videoCustomWH" id="'+ 'videoIds'+(index+1) +'" controls></video>';
        parent.appendChild(objE.childNodes[0])
      },
      async setEZopen(num, idf, ids, url) {
        let that = this
        setTimeout(function() {
          that.initEZopen(num, idf, ids, url)
        }, 500)
      },
      //树点击,获取摄像机地址播放
      getDeviceByNo(deviceNo) {
        let that = this
        try {
          const result = defHttp.get({
            url: '/seaoil/seaoilCamera/getCameraByNode',
            params: {
              "no": deviceNo
            }
          });
          result.then(result1 => {
            // this.initEZopen(that.clickVideo - 1, "videoIdf" + that.clickVideo, "videoIds" + that.clickVideo, result1.cameraUrl)
            /* const container = document.createElement('div');
            const container1 = document.getElementById("videoIds" + that.clickVideo);
            container1.appendChild(container);
            const app = createApp(FlvPlayer, {
              wsUrl: result1.cameraUrl
            });
            app.mount(container); */
            this.removeComponent(that.clickVideo);
            const container = document.createElement('div');
              const container1 = document.getElementById("videoIds" + that.clickVideo);
              container1.appendChild(container);
            
              const app = createApp(FlvPlayer, { wsUrl: result1.cameraUrl });
              app.mount(container);
            
              // 存储实例以便后续销毁
              this.componentInstances[that.clickVideo] = { app, container };
              
              
            if(this.clickVideo==1){
              this.videourl1 = '';
              this.videourl1 = result1.cameraUrl;
            }else if(this.clickVideo==2){
              this.videourl2 = '';
              this.videourl2 = result1.cameraUrl;
            }else if(this.clickVideo==3){
              this.videourl3 = '';
              this.videourl3 = result1.cameraUrl;
            }else{
              this.videourl4 = '';
              this.videourl4 = result1.cameraUrl;
            }
          });
          const result1 = defHttp.get({
            url: '/seaoil/seaoilAlgorithmConfig/getOneByDeviceNo',
            params: {
              "no": deviceNo
            }
          });
          result1.then(result2 => {
            this.formState = result2;
            this.formState.isReport = this.formState.isReport=="true"?true:false;
            this.formState.eventHandle = this.formState.eventHandle=="true"?true:false;
            this.formState.isEventVideo = this.formState.isEventVideo=="true"?true:false;
            this.formState.isJudge = this.formState.isJudge=="true"?true:false;
            this.formState.isTrack = this.formState.isTrack=="true"?true:false;
            if(this.formState.algorithm!="" || this.formState.algorithm !=null){
              this.selectedIndex = Number(this.formState.algorithm);
            }
          });
        } catch (error) {
          console.error('Error fetching data:', error); // 错误处理
        }
        this.formState = this.formState1;
      },
      initEZopen(num, fid, id, url) {
        const videoElement = document.createElement('video');
        videoElement.setAttribute('controls', 'controls');
        videoElement.style.width = '100%';
        videoElement.style.height = '100%';
        videoElement.className = 'video-container'; // 添加类名以便于样式
        videoElement.id = id;
        const divElement = document.getElementById(id);
        divElement.innerHTML = '';
        divElement.appendChild(videoElement);
        if (flvjs && flvjs.isSupported()) {
          flvPlayer = flvjs.createPlayer({
            type: 'flv',
            url: url,
          });
          flvPlayer.attachMediaElement(videoElement);
          flvPlayer.load();
          flvPlayer.play();
        } else {
          console.error('FLV.js is not supported in this browser.');
        }
      },
      stop(playrItem) {
        let parent = document.getElementById(playrItem.fid);
        //删除播放窗口的DOM, ID为窗口num数. -wrap为播放是自动拼接的ID字符
        var child = document.getElementById(playrItem.id);
        parent.removeChild(child);
        //删除完后重新添加新的DOM
        var objE = document.createElement("div");
        objE.innerHTML = '<div class="videoCustomWH" id="' + playrItem.id + '"></div>';
        parent.appendChild(objE.childNodes[0])

        var childNew = document.getElementById(playrItem.id);
        childNew.setAttribute("class", "videoCustomWH");
        childNew.style.width = "100%"
        childNew.style.height = "100%"
      },
      play(playrItem) {
        let parent = document.getElementById(playrItem.id);
        parent.setAttribute("class", "videoCustomWH");
        parent.style.width = "100%"
        parent.style.height = "100%"
        var objE = document.createElement("div");
        objE.innerHTML = playrItem.domHtml;
        parent.appendChild(objE.childNodes[0])
      },
      cellCountEvent(count) {}
    },
    mounted() {},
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
        margin-top: 17%;
    /* background: #1a1a1a; */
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
    width: 50%;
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

  .image-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    cursor: pointer;
    padding: 8px;
    border: 2px solid transparent;
    border-radius: 4px;
    transition: border-color 0.3s ease;
    margin: 5%;
  }

  .image-item.selected {
    border-color: #1890ff;
    /* 选中时的边框颜色 */
    background-color: #0a3347;
    /* 选中时的背景颜色 */
  }

  .image-label {
    margin-top: 8px;
    /* 图片和文字之间的间隔 */
    font-size: 14px;
    color: #fff;
  }
  .custom-form .ant-form-item {
    margin-bottom: 20px; /* 设置表单项之间的间距 */
  }
</style>

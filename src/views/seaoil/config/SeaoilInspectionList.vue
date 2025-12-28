<template>
  <div class="p-2">
    <!--查询区域-->
    <div class="jeecg-basic-table-form-container">
      <a-form ref="formRef" @keyup.enter.native="searchQuery" :model="queryParam" :label-col="labelCol"
        :wrapper-col="wrapperCol">
        <a-row :gutter="24">
          <!-- <a-col :lg="4">
            <a-form-item name="createBy">
              <template #label><span title="创建人">创建人</span>
              </template>
              <a-input placeholder="请输入创建人" v-model:value="queryParam.createBy" allow-clear></a-input>
            </a-form-item>
          </a-col> -->
          <!-- <a-col :lg="6">
            <a-form-item name="updateTime">
              <template #label><span title="更新日期">更新日期</span>
              </template>
              <a-date-picker showTime valueFormat="YYYY-MM-DD HH:mm:ss" placeholder="请选择更新日期"
                v-model:value="queryParam.updateTime" allow-clear />
            </a-form-item>
          </a-col> -->
          <div class="img2" @click="shouye()">
            <font style="font-size: medium; justify-content: space-between;font-weight: 700;">系统概览</font>
          </div>
          <a-col :lg="4">
            <a-form-item name="name">
              <template #label><span title="名称">名称</span>
              </template>
              <!-- <a-input placeholder="请输入名称" v-model:value="queryParam.name" allow-clear></a-input> -->
              <JDictSelectTag v-model:value="queryParam.name" placeholder="请输入名称" dictCode="seaoil_inspection,name,name" />
            </a-form-item>
          </a-col>
          <a-col :lg="4">
            <a-form-item name="insStatus">
              <template #label><span title="状态">状态</span>
              </template>
              <JDictSelectTag v-model:value="queryParam.insStatus" placeholder="请输入巡检状态" dictCode="ins_type" />
            </a-form-item>
          </a-col>
          <a-col :lg="6">
            <a-form-item name="startTime">
              <template #label><span title="开始时间">开始时间</span>
              </template>
              <!-- <a-date-picker valueFormat="YYYY-MM-DD" placeholder="请选择开始时间" v-model:value="queryParam.startTime"
                allow-clear /> -->
                <a-range-picker showTime value-format="YYYY-MM-DD HH:mm:ss" v-model:value="queryParam.startTime"
                    class="query-group-cust" />
            </a-form-item>
          </a-col>
          <a-col :xl="6" :lg="7" :md="8" :sm="24">
            <span style="float: left; overflow: hidden" class="table-page-search-submitButtons">
              <a-col :lg="6">
                <a-button type="primary" preIcon="ant-design:search-outlined" @click="searchQuery">查询</a-button>
                <a-button type="primary" preIcon="ant-design:reload-outlined" @click="searchReset" style="margin-left: 8px">重置</a-button>
                <a-button type="primary" @click="handleAdd" preIcon="ant-design:plus-outlined" style="margin-left: 8px"> 新增</a-button>
                <!-- <a-button type="primary" v-auth="'seaoil:seaoil_inspection:add'" @click="handleAdd" preIcon="ant-design:plus-outlined" style="margin-left: 8px"> 新增</a-button> -->
                <!-- <a @click="toggleSearchStatus = !toggleSearchStatus" style="margin-left: 8px">
                  {{ toggleSearchStatus ? '收起' : '展开' }}
                  <Icon :icon="toggleSearchStatus ? 'ant-design:up-outlined' : 'ant-design:down-outlined'" />
                </a> -->
              </a-col>
            </span>
          </a-col>
        </a-row>
      </a-form>
    </div>
    <!--引用表格-->
    <BasicTable @register="registerTable" :rowSelection="rowSelection" style="padding:1% 1.7% 0% 1%">
      <!--插槽:table标题-->
      <template #tableTitle>
        <a-dropdown v-if="selectedRowKeys.length > 0">
          <template #overlay>
            <a-menu>
              <a-menu-item key="1" @click="batchHandleDelete">
                <Icon icon="ant-design:delete-outlined"></Icon>
                删除
              </a-menu-item>
            </a-menu>
          </template>
          <a-button v-auth="'seaoil:seaoil_inspection:deleteBatch'">批量操作
            <Icon icon="mdi:chevron-down"></Icon>
          </a-button>
        </a-dropdown>
      </template>
      <!--操作栏-->
      <template #action="{ record }">
        <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
      </template>
      <template v-slot:bodyCell="{ column, record, index, text }">
      </template>
    </BasicTable>
    <!-- 表单区域 -->
    <SeaoilInspectionModal ref="registerModal" @success="handleSuccess"></SeaoilInspectionModal>
    <!-- 视频区域 -->
    <a-modal v-model:open="linevisible" title="路线" @ok="handleOk2" width="1260px">
      <div class="cell-player">
          <div class="customVidel cell-player-4" id="borderId1">
            <div class="video-head closeTb" style="z-index: 999;">
            </div>
            <div class="videoCustomWH" id="videoIdf1">
              <div class="videoCustomWH" style="height: 100%;" id="videoIds1">
                        <FlvPlayer id="player1" :ws-url="videourl1" :flvPlayer="flvPlayer1"/>
                        <!-- <jessibucaPlayer ref="jessibucaPlayer1" :key="videourl1" :video-url="videourl1" :error="videoError":config="{audioTrack: true,hasAudio: false,useMSE: true,
    hiddenAutoPause: true}" :message="videoError" fluent autoplay live ></jessibucaPlayer> -->
                        
              </div>
            </div>
          </div>
          <div class="customVidel cell-player-4" id="borderId2">
            <div class="video-head closeTb" style="z-index: 999;">
            </div>
            <div class="videoCustomWH" id="videoIdf2">
              <div class="videoCustomWH" style="height: 100%;" id="videoIds2">
                        <FlvPlayer id="player2" :ws-url="videourl2" :flvPlayer="flvPlayer2"/>
                        <!-- <jessibucaPlayer ref="jessibucaPlayer2"  :key="videourl2" :video-url="videourl2" :error="videoError" :message="videoError" fluent autoplay live ></jessibucaPlayer> -->
                        
              </div>
            </div>
          </div>
          <div class="customVidel cell-player-4" id="borderId3">
            <div class="videoCustomWH" id="videoIdf3">
              <img id="image" ref="image" :src="imgSrc" style="width:630px;height:350px;" width="630px" height="350px" @load="initCanvas"/>
              <canvas id="canvas" ref="canvas" v-if="imgSrc" style="position: absolute; left: 0;width:630px;height:350px;" width="630px" height="350px"/>
            </div>
          </div>
          <div class="customVidel cell-player-4" id="borderId4">
            <div class="video-head closeTb" style="z-index: 999;">
            </div>
            <div class="videoCustomWH" id="videoIdf4">
              <div class="videoCustomWH" style="height: 100%;" id="videoIds4">
                        <FlvPlayer id="player4" :ws-url="videourl4" :flvPlayer="flvPlayer4"/>
                        <!-- <jessibucaPlayer ref="jessibucaPlayer4" :key="videourl4" :video-url="videourl4" :error="videoError" :message="videoError" fluent autoplay live ></jessibucaPlayer> -->
                        
              </div>
            </div>
          </div>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" name="seaoil-seaoilInspection" setup>
  import {    ref,    computed,    reactive,onMounted, onBeforeUnmount,watch  } from 'vue';
  import {    BasicTable,    useTable,    TableAction  } from '/@/components/Table';
  import {    useListPage  } from '/@/hooks/system/useListPage';
  import {    columns,    superQuerySchema  } from './SeaoilInspection.data';
  import {    list,    deleteOne,    handleOne,    batchDelete,    getImportUrl,    getExportUrl  } from './SeaoilInspection.api';
  import {    downloadFile  } from '/@/utils/common/renderUtils';
  import {    defHttp  } from '/@/utils/http/axios';
  import SeaoilInspectionModal from './components/SeaoilInspectionModal.vue'
  import LineModal from './components/LineModal.vue'
  import {    useUserStore  } from '/@/store/modules/user';
  import img1 from "@/assets/customImages/decklower.jpg";
  import img2 from "@/assets/customImages/deckmid.jpg";
  import { useRouter } from 'vue-router';
  import flvjs from 'flv.js'
  import jessibucaPlayer from '@/components/common/jessibuca.vue'
  import FlvPlayer from '@/views/seaoil/video/FlvPlayer.vue';

const indexStyle = ref(0);
const activeKey = ref('1');
const router = useRouter();
let player = null;           // flv.js播放器实例
let switchTimer = null;       // 视频切换定时器
const videourl1=ref(null);
const videourl2=ref(null);
const videourl4=ref(null);

const ws = ref(null);
const messages = ref([]);
const connectionStatus = ref('未连接');

const wsUrl = ref(); // 修改为你的WebSocket地址
const reconnectInterval = 5000; // 重试间隔，单位：毫秒
let reconnectTimer = null;
let isConnecting = false;
const num = ref(0);
  const formRef = ref();
  const queryParam = reactive < any > ({});
  const toggleSearchStatus = ref < boolean > (false);
  const registerModal = ref();
  const lineModal = ref();
  const videoModal = ref();
  const videovisible = ref(false);
  const linevisible = ref(false);
  const userStore = useUserStore();
  const recordValue = ref();
  const pointX = ref();
  const pointY = ref();
  const isVisible = ref(false);
  const timeoutIds = ref([]);
  const CanvesTimer = ref();
  
  const canvas = ref(null);
  const ctx = ref(null);
  const points = ref([]);
  const path = ref([]);
  const modalVisible = ref(false);
  const selectedType = ref(null);
  const clickPosition = ref({
    x: 0,
    y: 0
  });
  const countV = ref(0);
  const imgSrc = ref();
  //注册table数据
  const {
    prefixCls,
    tableContext,
    onExportXls,
    onImportXls
  } = useListPage({
    tableProps: {
      title: '巡检计划表',
      api: list,
      columns,
      canResize: false,
      useSearchForm: false,
      actionColumn: {
        width: 120,
        fixed: 'right',
      },
      beforeFetch: async (params) => {
        return Object.assign(params, queryParam);
      },
    },
    exportConfig: {
      name: "巡检计划表",
      url: getExportUrl,
      params: queryParam,
    },
    importConfig: {
      url: getImportUrl,
      success: handleSuccess
    },
  });
  const [registerTable, {
    reload,
    collapseAll,
    updateTableDataRecord,
    findTableDataRecord,
    getDataSource
  }, {
    rowSelection,
    selectedRowKeys
  }] = tableContext;
  const labelCol = reactive({
    xs: 24,
    sm: 4,
    xl: 6,
    xxl: 4
  });
  const wrapperCol = reactive({
    xs: 24,
    sm: 20,
  });
  const pusj = ref();
  const image = ref(null);

  // 高级查询配置
  const superQueryConfig = reactive(superQuerySchema);

  /**
   * 高级查询事件
   */
  function handleSuperQuery(params) {
    Object.keys(params).map((k) => {
      queryParam[k] = params[k];
    });
    searchQuery();
  }
  // 跳转到固定路线巡检页面
  function shouye() {
    router.push('/dashboard/analysis');
  }

  /**
   * 新增事件
   */
  function handleAdd() {
    registerModal.value.disableSubmit = false;
    registerModal.value.add();
  }

  /**
   * 编辑事件
   */
  function handleEdit(record: Recordable) {
    registerModal.value.disableSubmit = false;
    registerModal.value.edit(record);
  }
  
  function videoError (e) {
      console.log("播放器错误：" + JSON.stringify(e));
  }
  
  /* function handleLine(record: Recordable) {
    lineModal.value.edit(record);
  } */

  /**
   * 详情
   */
  function handleDetail(record: Recordable) {
    registerModal.value.disableSubmit = true;
    registerModal.value.edit(record);
  }

  /**
   * 操作事件
   */
  async function handleStart(id,state) {
    await handleOne({
      id: id,
      insStatus: state
    }, handleSuccess);
  }
  /**路线
   * @param {Object} record
   */
  async function handleLine(record) {
    // 如果已有WebSocket连接，先关闭
      if (ws.value) {
        ws.value.close();
        ws.value = null;
      }
    countV.value = 0;
    wsUrl.value = 'ws://192.168.137.68:6788?id='+record.id; 
    ws.value = null;
    connect();
    recordValue.value = record;
    linevisible.value = true;
    if(record.img == img1){
      imgSrc.value = img1;
    }else{
      imgSrc.value = img2;
    }
    initCanvas();
    
    pusj.value = record.points;
    const ratio = Math.min(630 / 1000, 350 / 550);
    var pointsNew = parsePoints(record.points);
    for(var i in pointsNew){
      pointsNew[i].x = pointsNew[i].x*ratio;
      pointsNew[i].y = pointsNew[i].y*ratio;
    }
    replayPath(pointsNew);
  }
  /**
   * 操作事件
   */
  async function handleDelete(record) {
    await deleteOne({
      id: record.id
    }, handleSuccess);
  }
  const handleOk1 = (e: MouseEvent) => {
    videovisible.value = false;
  };
  const handleOk2 = (e: MouseEvent) => {
    linevisible.value = false;
  };
  /**
   * 批量删除事件
   */
  async function batchHandleDelete() {
    await batchDelete({
      ids: selectedRowKeys.value
    }, handleSuccess);
  }

  /**
   * 成功回调
   */
  function handleSuccess() {
    (selectedRowKeys.value = []) && reload();
  }

  /**
   * 操作栏
   */
  function getTableAction(record) {
    return [{
      label: '编辑',
      onClick: handleEdit.bind(null, record),
      auth: 'seaoil:seaoil_inspection:edit'
    }, ];
  }

  /**
   * 下拉操作栏
   */
  function getDropDownAction(record) {
    return [{
      label: '删除',
      popConfirm: {
        title: '是否确认删除',
        confirm: handleDelete.bind(null, record),
        placement: 'topLeft',
      },
      auth: 'seaoil:seaoil_inspection:delete'
    }, {
      label: '启动',
      popConfirm: {
        title: '是否启动该巡检',
        confirm: handleStart.bind(null, record.id,0),
        placement: 'topLeft',
      }
    }, {
      label: '恢复',
      popConfirm: {
        title: '是否恢复该巡检',
        confirm: handleStart.bind(null, record.id,1),
        placement: 'topLeft',
      }
    }, {
      label: '暂停',
      popConfirm: {
        title: '是否暂停该巡检',
        confirm: handleStart.bind(null, record.id,2),
        placement: 'topLeft',
      }
    }, {
      label: '停止',
      popConfirm: {
        title: '是否停止该巡检',
        confirm: handleStart.bind(null, record.id,3),
        placement: 'topLeft',
      }
    }, {
      label: '路线视频',
      onClick: handleLine.bind(null, record),
      // auth: 'seaoil:seaoil_inspection:handle'
    }]
  }

  
  // 初始化 Canvas
  const initCanvas = () => {
    const img = image.value;
    const canvasElement = canvas.value;
  
    if (img && canvasElement) {
      canvasElement.width = img.width; // 使用 naturalWidth 和 naturalHeight
      canvasElement.height = img.height;
      ctx.value = canvasElement.getContext('2d');
      redrawCanvas();
    } else {
      console.error("Image or canvas is not available");
    }
  };

  // 处理提示框取消
  const handleModalCheckCancel = () => {
    modalVisible.value = false;
    selectedType.value = null;
  };
  
  
  // 重新绘制 Canvas
  const redrawCanvas = () => {
    if (ctx.value && canvas.value) { // 确保 ctx 和 canvas 都不为 null
      ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height);
      ctx.value.drawImage(image.value, 0, 0, canvas.value.width, canvas.value.height);
  
      // 绘制所有连线
      for (let i = 1; i < points.value.length; i++) {
        const prevPoint = points.value[i - 1];
        const currentPoint = points.value[i];
        drawLine(prevPoint.x, prevPoint.y, currentPoint.x, currentPoint.y);
      }
      // 绘制所有点
      points.value.forEach((point1) => {
        drawPoint(point1.x, point1.y, point1.z);
      });
    } else {
      console.error("Cannot redraw canvas: ctx or canvas is not initialized");
    }
  };
  
  const replayPath = (savedPoints) => {
    if(savedPoints==null){
      path.value = [];
    }else{
      points.value = savedPoints; // 更新 points 数据
      redrawCanvas(); // 重新绘制 Canvas
      updatePath(); // 更新路径显示
    }
  };
  
  // 更新路径
  const updatePath = () => {
    path.value = [];
    for (let i = 1; i < points.value.length; i++) {
      const prevPoint = points.value[i - 1];
      const currentPoint = points.value[i];
      path.value.push(
        `${prevPoint.x},${prevPoint.y},${prevPoint.z} -> ${currentPoint.x},${currentPoint.y},${currentPoint.z}`);
    }
    // recordValue.value.points = path.value;
  };
  
  // 绘制点
  const drawPoint = (x, y, z) => {
    ctx.value.beginPath();
    ctx.value.arc(x, y, 5, 0, Math.PI * 2);
    ctx.value.fillStyle = 'red';
    ctx.value.fill();
    ctx.value.closePath();
    // 绘制类型文本
    ctx.value.font = '12px Arial';
    ctx.value.fillStyle = 'black';
    ctx.value.fillText(`${z}`, x + 10, y + 5);
  };
  
  // 绘制线
  const drawLine = (x1, y1, x2, y2) => {
    // 绘制线
    ctx.value.beginPath();
    ctx.value.moveTo(x1, y1);
    ctx.value.lineTo(x2, y2);
    ctx.value.strokeStyle = 'blue';
    ctx.value.lineWidth = 2;
    ctx.value.stroke();
    ctx.value.closePath();
  
    // 绘制箭头
    drawArrow(x1, y1, x2, y2);
  };
  
  // 绘制箭头
  const drawArrow = (x1, y1, x2, y2) => {
    const arrowLength = 10; // 箭头长度
    const angle = Math.atan2(y2 - y1, x2 - x1); // 计算线的角度
  
    // 绘制箭头
    ctx.value.beginPath();
    ctx.value.moveTo(x2, y2);
    ctx.value.lineTo(
      x2 - arrowLength * Math.cos(angle - Math.PI / 6),
      y2 - arrowLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.value.moveTo(x2, y2);
    ctx.value.lineTo(
      x2 - arrowLength * Math.cos(angle + Math.PI / 6),
      y2 - arrowLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.value.strokeStyle = 'blue';
    ctx.value.lineWidth = 2;
    ctx.value.stroke();
    ctx.value.closePath();
  };
  
  // 清除画布
  const clearCanvas = () => {
    ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height);
    ctx.value.drawImage(image.value, 0, 0, canvas.value.width, canvas.value.height);
    points.value = [];
    path.value = [];
  };
  
  // 表单禁用
  const disabled = computed(() => {
    if (props.formBpm === true) {
      if (props.formData.disabled === false) {
        return false;
      } else {
        return true;
      }
    }
    return props.formDisabled;
  });
  
  const parsePoints = (pointsStr) => {
    if(pointsStr==null || pointsStr==''){
      return null;
    }else{
      return pointsStr.split(' -> ').map((pointStr) => {
        const [x, y, z] = pointStr.split(',');
        return { x, y, z };
    });
    }
  };
  // 绘制点的函数
  function drawPoint1(x, y,k) {
    var color = '';
    if(k=="t"){
      color = 'red';
    }else if(k=="p"){
      color = 'black';
    }else{
      color = 'gray';
    }
    ctx.value.beginPath();
    ctx.value.arc(x, y, 5, 0, Math.PI * 2);
    ctx.value.fillStyle = color;
    ctx.value.fill();
    ctx.value.closePath();
  }
  
  // 清除点的函数
  function clearPoint(x, y) {
      ctx.value.clearRect(x - 6, y - 6, 12, 12); // 清除一点的区域（稍大一点以避免残影）
  }
  
  function stopCanvesTimer(){
    clearInterval(CanvesTimer.value);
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
      ws.value = new WebSocket(wsUrl.value);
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
        stopCanvesTimer();
        const data = JSON.parse(event.data);
        const ratio = Math.min(630 / 1000, 350 / 550);
        pointX.value = data.x*ratio
        pointY.value = data.y*ratio
        drawPoint1(pointX.value, pointY.value, "p");
        /* CanvesTimer.value = setInterval(() => {
          // 点闪烁
          if (isVisible.value) {
              clearPoint(pointX.value, pointY.value);
              isVisible.value = false;
          } else {
              drawPoint1(pointX.value, pointY.value, "t");
              isVisible.value = true;
          }
        },500) */
        /* if(pointX.value!=null){
          drawPoint1(pointX.value, pointY.value, "t");
          isVisible.value = false;
        } */
        countV.value = countV.value+1;
        if (countV.value === 3) {
          countV.value = 4;
        }else if(countV.value>4){
          countV.value = 1;
        }
        const result = defHttp.get({
          url: '/seaoil/seaoilCamera/sendDevicePush',
          params: {
            "deviceNo": data.cameraNo
          }
        });
        if(countV.value==1){
          videourl1.value = '';
          videourl1.value = data.cameraUrl;
        }else if(countV.value==2){
          videourl2.value = '';
          videourl2.value = data.cameraUrl;
        }else{
          videourl4.value = '';
          videourl4.value = data.cameraUrl;
        }
        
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

  watch(linevisible, (newValue, oldValue) => {
    if(newValue==false && ws.value){
      ws.value.close(); // 关闭WebSocket连接
    }
  })

  /**
   * 查询
   */
  function searchQuery() {
    reload();
  }

  /**
   * 重置
   */
  function searchReset() {
    formRef.value.resetFields();
    selectedRowKeys.value = [];
    //刷新数据
    reload();
  }
  // 组件卸载前清理
  onBeforeUnmount(() => {
    if (ws.value) {
      ws.value.close(); // 关闭WebSocket连接
    }
    if (reconnectTimer) {
      clearTimeout(reconnectTimer); // 清理重连定时器
    }
  });
</script>

<style lang="less" scoped>
  .jeecg-basic-table-form-container {
    padding: 0;

    .table-page-search-submitButtons {
      display: block;
      margin-bottom: 24px;
      white-space: nowrap;
    }

    .query-group-cust {
      min-width: 100px !important;
    }

    .query-group-split-cust {
      width: 30px;
      display: inline-block;
      text-align: center
    }

    .ant-form-item:not(.ant-form-item-with-help) {
      margin-bottom: 16px;
      height: 32px;
    }

    :deep(.ant-picker),
    :deep(.ant-input-number) {
      width: 100%;
    }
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
  .videoId {
    background-color: #000000;
  }
  .img2 {
    width: 110px;
    height: 3vh;
    text-align: center;
    float: left;
    background-size: 100% 100%;
    /* background-image: url(../../../assets/customImages/wellNum.png); */
    background-image: url(../../../assets/customImages/new.png); 
    margin: 0 0 0 1%;
    transition: transform 0.1s ease, opacity 0.1s ease; /* 平滑过渡 */
    cursor: pointer; /* 鼠标变手型 */
  }
  
  .img2:active {
    transform: scale(0.95); /* 点击时缩小5% */
    opacity: 0.8; /* 变暗一些 */
  }
  
</style>

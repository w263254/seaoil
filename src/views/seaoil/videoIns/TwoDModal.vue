<template>
  <a-modal :visible="modalVisible" title="路线" @ok="handleOk" :ok-text="'更新'" @cancel="handleCancel"  width="1000px" height="600px">
    <div style="position: relative;">
      <img ref="image" :src="imgSrc" style="width:1000px;height:550px;"  width="1000px" height="550px" @load="initCanvas" />
      <canvas v-if="imgSrc" ref="canvas" style="position: absolute; left: 0;width:1000px;height:550px;" width="1000" height="550"
                  @click="handleClick"  @contextmenu.prevent="handleRightClick" />
    </div>
    <a-modal v-model:visible="showVisible" title="请选择算法" @ok="handleModalCheckOk" @cancel="handleModalCheckCancel">
      <a-row :gutter="16" justify="center">
        <a-col :span="10">
          <JCheckbox v-model:value="selectedType" dictCode="algorithm_type"/>
        </a-col>
      </a-row>
    </a-modal>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, defineExpose, nextTick, defineProps, computed, onMounted } from 'vue';
  import { defHttp } from '/@/utils/http/axios';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { getValueType } from '/@/utils';
  import {JCheckbox} from '/@/components/Form';
  import { Form,message } from 'ant-design-vue';
  import JFormContainer from '/@/components/Form/src/container/JFormContainer.vue';
  import img1 from "@/assets/customImages/decklower.jpg";
  import img2 from "@/assets/customImages/deckmid.jpg";
  import img3 from "@/assets/customImages/jiaban.jpg";

  const props = defineProps({
    formDisabled: {
      type: Boolean,
      default: false
    },
    formData: {
      type: Object,
      default: () => ({})
    },
    formBpm: {
      type: Boolean,
      default: true
    }
  });
  const formRef = ref();
  const useForm = Form.useForm;
  const emit = defineEmits(['register', 'ok']);
  const formData = reactive < Record < string,
    any >> ({
      id: '',
      name: '',
      insSum: undefined,
      insStatus: '',
      insType: '',
      insArea: '',
      insProject: '',
      insPeople: '',
      startTime: '',
      endTime: '',
      points: '',
      no: '',
      patrolname: '',
      note: '',
    });
  const {
    createMessage
  } = useMessage();
  const labelCol = ref < any > ({
    xs: {
      span: 24
    },
    sm: {
      span: 5
    }
  });
  const wrapperCol = ref < any > ({
    xs: {
      span: 24
    },
    sm: {
      span: 16
    }
  });
  const confirmLoading = ref < boolean > (false);
  //表单验证
  const validatorRules = reactive({});
  const {
    resetFields,
    validate,
    validateInfos
  } = useForm(formData, validatorRules, {
    immediate: false
  });

  const canvas = ref(null);
  const image = ref(null);
  const ctx = ref(null);
  const points = ref([]);
  const LinePoints = ref([]);
  const algorithmArr = ref([]);
  const path = ref();
  const showVisible = ref(false);
  const modalVisible = ref(true);
  const selectedType = ref(null);
  const clickPosition = ref({
    x: 0,
    y: 0
  });
  const imgSrc = ref();
  const patrolAlgorithmList = ref([]);
  const cameraNo = ref();
  const allPoint = ref([]);

  // 初始化 Canvas
  const initCanvas = () => {
    const img = image.value;
    const canvasElement = canvas.value;
  
    if (img && canvasElement) {
      canvasElement.width = img.width; // 使用 naturalWidth 和 naturalHeight
      canvasElement.height = img.height;
      ctx.value = canvasElement.getContext('2d');
      canvasElement.addEventListener('mousemove', handleCanvasMousemove);
      
      // 立即绘制图像
      // ctx.value.drawImage(img, 0, 0, canvasElement.width, canvasElement.height);
      
      // 这里可以调用 redrawCanvas 来绘制点和线
      redrawCanvas();
    } else {
      console.error("Image or canvas is not available");
    }
  };


  // 旧版处理左键点击事件，点击点上查询像机
  /* const handleClick = (e) => {
      const rect = canvas.value.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      
      for (const p of points.value) {
        if (isPointInCircle(clickX, clickY, p.x, p.y, 5)) {
          const result = defHttp.get({
            url: '/seaoil/seaoilPatrol/queryByLocaltion',
            params: {"x":p.x, "y":p.y,"id":formRef.value.id,"no":formRef.value.no,"instype":formRef.value.instype}
          });
          result.then(item => {
            if(item.state=='black'){
              formRef.value.camera = item.camera;
              selectedType.value = item.algorithm;
              modalVisible.value = true;
            }else{
              message.warning('该设备未安装');
            }
          })
          break;
        }
      }
    
  }; */
  const handleClick = (event) => {
    const rect = canvas.value.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    // 保存点击位置
    clickPosition.value = {
      x,
      y,
    };
  
    const result = defHttp.get({
      url: '/seaoil/seaoilPatrol/queryByProbablyLocaltion',
      params: {"x":x, "y":y,"id":formRef.value.id,"no":formRef.value.no}
    });
    result.then(item => {
      if(item.state=='black'){
        cameraNo.value = item.camera;
        selectedType.value = item.algorithm;
        showVisible.value = true;
      }else{
        message.warning('该设备未安装');
      }
    }).catch(error => {
      console.error('请求错误:', error);
    });
  };

  // 处理右键点击事件
  const handleRightClick = () => {
    if (points.value.length > 0) {
      patrolAlgorithmList.value = patrolAlgorithmList.value.filter(
        item => item.cameraId !== points.value[points.value.length-1].z
      );
      if(points.value.length==1){
        patrolAlgorithmList.value = [];
      }
      points.value.pop(); // 删除最后一个点
      redrawCanvas();
      updatePath();
    }
  };
  
  const isPointInCircle = (cx, cy, px, py, r) => {
    return Math.hypot(px - cx, py - cy) <= r;
  };
  const handleModalCheckOk = (x) => {
    if (selectedType.value !== null) {
      var pointFlag = true;
      for(var i in points.value){
        if(points.value[i].z==cameraNo.value){
          pointFlag = false;
        }
      }
      for(var i in selectedType.value){
        if(selectedType.value[i]!=","){
          patrolAlgorithmList.value.push({"id":generateUUID(),"patrolId":formRef.value.insProject,"inspectionId":formRef.value.no, "cameraId":cameraNo.value,
          "algorithmId":selectedType.value[i],"instype":formRef.value.instype,"patrolId":formRef.value.patrolId});
        }
      }
      if(pointFlag == true){
        points.value.push({
          ...clickPosition.value,
          z: cameraNo.value
        });
        // 添加点并绑定类型
        redrawCanvas();
        updatePath();
      }
      
    }
    selectedType.value = null;
    showVisible.value = false;
    cameraNo.value = null;
  };
  const handleCanvasMousemove = (e) =>  {
    const rect = canvas.value.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    let isOverPoint = false;
    for (let point of points.value) {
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
      canvas.value.style.cursor = 'pointer'; // 变为小手
    } else {
      canvas.value.style.cursor = 'default'; // 恢复默认
    }
  };

  // 处理提示框取消
  const handleModalCheckCancel = () => {
    showVisible.value = false;
    selectedType.value = null;
    cameraNo.value = null;
  };


  // 重新绘制 Canvas
  const redrawCanvas = () => {
    if (ctx.value && canvas.value) { // 确保 ctx 和 canvas 都不为 null
      ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height);
      ctx.value.drawImage(image.value, 0, 0, canvas.value.width, canvas.value.height);
  
      // 绘制所有安装像机连线
      /* for (let i = 1; i < points.value.length; i++) {
        if(points.value[i].k=="t"){
          LinePoints.value.push(points.value[i]);
        }
      } */
      for (let i = 1; i < points.value.length; i++) {
        const prevPoint = points.value[i - 1];
        const currentPoint = points.value[i];
        drawLine(prevPoint.x, prevPoint.y, currentPoint.x, currentPoint.y);
      }
      // 绘制所有点
      const allPointResult = defHttp.get({
        url: '/seaoil/seaoilDrawing/queryById?id='+formRef.value.name
      });
      allPointResult.then(item => {
        allPoint.value = parsePoints(item.localtionsGroup);
        allPoint.value.forEach((point1) => {
          drawPoint(point1.x, point1.y, point1.z, point1.k);
        });
      }).catch(error => {
        console.error('请求错误:', error);
      });
    } else {
      console.error("Cannot redraw canvas: ctx or canvas is not initialized");
    }
  };
  
  const replayPath = (savedPoints) => {
    if(savedPoints==null){
      path.value = '';
    }else{
      points.value = savedPoints; // 更新 points 数据
      redrawCanvas(); // 重新绘制 Canvas
      updatePath(); // 更新路径显示
    }
  };

  // 更新路径
  const updatePath = () => {
    path.value = '';
    let accumulatedPath = '';
    let insSum = 0;
    for (let i = 0; i < points.value.length; i++) {
      const p = points.value[i];
      accumulatedPath += (i === 0 ? '' : ' -> ') + `${p.x},${p.y},${p.z},${'t'}`;
      path.value = accumulatedPath; // 更新变量
      insSum++;
    }
    formData.points = path.value;
    formData.insSum = insSum;
  };

  // 绘制点
  const drawPoint = (x, y, z, k) => {
    // 根据类型设置点的颜色
    var color = '';
    if(k=="t"){
      color = 'red';
    }else{
      color = 'gray';
    }
    ctx.value.beginPath();
    ctx.value.arc(x, y, 5, 0, Math.PI * 2);
    ctx.value.fillStyle = color;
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
    patrolAlgorithmList.value = [];
  };
  function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  
  const parsePoints = (pointsStr) => {
    if(pointsStr==null || pointsStr==''){
      return null;
    }else{
      return pointsStr.split(' -> ').map((pointStr) => {
        const [x, y, z, k] = pointStr.split(',');
        return { x, y, z, k };
    });
    }
  };
  
  // 处理提示框取消
  const handleCancel = () => {
    modalVisible.value = false;
  };
  // 提交点位
  const handleOk = () => {
   formRef.value.points = path.value;
    for (let i = 0; i < patrolAlgorithmList.value.length; i += 50) {
      const batch = patrolAlgorithmList.value.slice(i, i + 50)
      const result = defHttp.post({
        url: '/seaoil/seaoilPatrolAlgorithm/addUpdate',
        params: batch
      });
    }
    const result = defHttp.post({
      url: '/seaoil/seaoilPatrol/edit',
      params: formRef.value
    });
    modalVisible.value = false;
  };

  /**
   * 编辑
   */
  function edit(record) {
    formRef.value = record;
    
    // imgSrc.value = record.imgurl;
    if(record.name==2){
      imgSrc.value = img2
    }else if(record.name==1){
      imgSrc.value = img1
    }
    const result = defHttp.get({
      url: '/seaoil/seaoilPatrolAlgorithm/list',
      params: {pageNo:1,pageSize:1000,inspectionId:record.no}
    });
    result.then(item => {
      patrolAlgorithmList.value = item.records;
    }).catch(error => {
      console.error('请求错误:', error);
    });
    replayPath(parsePoints(record.points));
  };

  defineExpose({
    edit
  });
  
</script>

<style lang="less" scoped>
  .antd-modal-form {
    padding: 14px;
  }

  canvas {
    pointer-events: auto;
    /* 确保 Canvas 可以接收点击事件 */
  }
</style>

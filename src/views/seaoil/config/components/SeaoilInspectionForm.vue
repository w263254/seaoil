<template>
  <a-spin :spinning="confirmLoading">
    <JFormContainer :disabled="disabled">
      <template #detail>
        <a-form ref="formRef" class="antd-modal-form" :labelCol="labelCol" :wrapperCol="wrapperCol"
          name="SeaoilInspectionForm">
          <a-row>
            <a-col :span="8">
              <a-form-item label="计划名称" v-bind="validateInfos.name" id="SeaoilInspectionForm-name" name="name">
                <a-input v-model:value="formData.name" placeholder="请输入计划名称" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="8" :hidden="true">
              <a-form-item label="计划名称" v-bind="validateInfos.no" id="SeaoilInspectionForm-name" name="no">
                <a-input v-model:value="formData.no" placeholder="请输入计划名称" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="巡检项总数" v-bind="validateInfos.insSum" id="SeaoilInspectionForm-insSum" name="insSum">
                <a-input-number v-model:value="formData.insSum" placeholder="请输入巡检项总数" style="width: 100%" />
              </a-form-item>
            </a-col>
            <!-- <a-col :span="24">
              <a-form-item label="巡检状态" v-bind="validateInfos.insStatus" id="SeaoilInspectionForm-insStatus"  name="insStatus">
                <a-input v-model:value="formData.insStatus" placeholder="请输入巡检状态" allow-clear></a-input>
              </a-form-item>
            </a-col> -->
            <a-col :span="8">
              <a-form-item label="巡检类型" v-bind="validateInfos.insType" id="SeaoilInspectionForm-insType" name="insType">
                <j-dict-select-tag v-model:value="formData.insType" placeholder="请输入巡检类型" dictCode="ins_type" />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="巡检区域" v-bind="validateInfos.insArea" id="SeaoilInspectionForm-insArea" name="insArea">
                <!-- <j-dict-select-tag v-model:value="formData.insArea" placeholder="请输入巡检区域" dictCode="ins_area" /> -->
                <JDictSelectTag v-model:value="formData.insArea" placeholder="请选择巡检区域" dictCode="seaoil_platform,name,id"/>
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="巡检项目" v-bind="validateInfos.insProject" id="SeaoilInspectionForm-insProject"
                name="insProject">
                <j-dict-select-tag v-model:value="formData.insProject" @change="handleProjectChange" placeholder="请输入巡检项目" dictCode="seaoil_drawing,name,id" />
              </a-form-item>
            </a-col>
            <!-- <a-col :span="8">
              <a-form-item label="巡检人员" v-bind="validateInfos.insPeople" id="SeaoilInspectionForm-insPeople"
                name="insPeople">
                <a-input v-model:value="formData.insPeople" placeholder="请输入巡检人员" allow-clear></a-input>
              </a-form-item>
            </a-col> -->
            <a-col :span="8">
              <a-form-item label="开始时间" v-bind="validateInfos.startTime" id="SeaoilInspectionForm-startTime"
                name="startTime">
                <a-date-picker placeholder="请选择开始时间" v-model:value="formData.startTime" showTime value-format="YYYY-MM-DD HH:mm:ss"
                  style="width: 100%" allow-clear />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="结束时间" v-bind="validateInfos.endTime" id="SeaoilInspectionForm-endTime" name="endTime">
                <a-date-picker placeholder="请选择结束时间" v-model:value="formData.endTime" showTime
                  value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" allow-clear />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="巡检频次" v-bind="validateInfos.executeInterval" id="SeaoilInspectionForm-insType" >
                <a-input-number v-model:value="formData.executeInterval" :min="1" :max="24" placeholder="请输入巡检类型"/>
                <a-radio-group v-model:value="formData.executeIntervalType">
                    <a-radio :value="0">
                      时
                    </a-radio>
                </a-radio-group>
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="巡检时长" v-bind="validateInfos.insTime" id="SeaoilInspectionForm-insTime">
                <a-input-number v-model:value="formData.insTime" :min="1" :max="60" placeholder="请输入时间类型" />
                <a-radio-group v-model:value="formData.cycleType">
                  <a-radio :value="0">
                    分钟
                  </a-radio>
                  <a-radio :value="1">
                    秒
                  </a-radio>
              </a-radio-group>
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="备注" v-bind="validateInfos.note" id="SeaoilInspectionForm-note" name="note">
                <a-input v-model:value="formData.note" placeholder="请输入备注" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item  v-bind="validateInfos.points" id="SeaoilInspectionForm-points" name="points">
                <template #label>
                      <a-tooltip title="操作流程说明： 左键点击平面图添加巡检点位 点位会按照添加顺序自动连线 右键点击点位可以删除该点位 路线会自动显示方向箭头 第一个点位显示为绿色（起点），最后一个点位显示为红色（终点）">
                        <span>平面图</span>
                      </a-tooltip>
                    </template>
                <div style="position: relative;">
                  <img ref="image" :src="imgSrc" style="width:1000px;height:550px;"  width="1000px" height="550px" @error="handleError" @load="initCanvas" />
                  <canvas v-if="imgSrc" ref="canvas" style="position: absolute; left: 0;width:1000px;height:550px;" width="1000px" height="550px"
                              @click="handleClick"  @contextmenu.prevent="handleRightClick" />
                </div>
                <div>
                  <!-- <p>路径: {{ path.join(' -> ') }}</p> -->
                  <a-button type="primary" @click="clearCanvas">清除</a-button>
                </div>
                <!-- 单选提示框 -->
                <a-modal v-model:visible="modalVisible" title="请选择类型" @ok="handleModalCheckOk"
                  @cancel="handleModalCheckCancel">
                  <a-row :gutter="16" justify="center">
                    <a-col :span="10">
                      算法：
                      <JCheckbox v-model:value="selectedType" dictCode="algorithm_type"/>
                    </a-col>
                  </a-row>
                </a-modal>
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </template>
    </JFormContainer>
  </a-spin>
</template>

<script lang="ts" setup>
  import {
    ref,
    reactive,
    defineExpose,
    nextTick,
    defineProps,
    computed,
    onMounted
  } from 'vue';
  import {
    defHttp
  } from '/@/utils/http/axios';
  import {
    useMessage
  } from '/@/hooks/web/useMessage';
  import {
    getValueType
  } from '/@/utils';
  import {
    saveOrUpdate
  } from '../SeaoilInspection.api';
  import {
    Form,message
  } from 'ant-design-vue';
  import {JCheckbox} from '/@/components/Form';
  import JFormContainer from '/@/components/Form/src/container/JFormContainer.vue';
  import img1 from "@/assets/customImages/decklower.jpg";
  import img2 from "@/assets/customImages/deckmid.jpg";
  import img3 from "@/assets/images/nodata.png";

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
  const pusj = ref();
  const cameraNo = ref();
  const formRef = ref();
  const useForm = Form.useForm;
  const emit = defineEmits(['register', 'ok']);
  const formData = reactive < Record < string,
    any >> ({
      id: '',
      no: '',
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
      executeInterval:'',
      executeIntervalType:0,
      cycleType:0,
      insTime:'',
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
  const path = ref([]);
  const modalVisible = ref(false);
  const selectedType = ref(null);
  const clickPosition = ref({
    x: 0,
    y: 0
  });
  const imgSrc = ref();
  const algorithms = ref([]);
  const patrolAlgorithmList = ref([]);
  const allPoint = ref([]);
  function handleError() {
    console.log('图片路径无效或加载失败');
    imgSrc.value = img3;
  };
  const handleProjectChange = (newValue) => {
    const recordlog1 = defHttp.get({
      url: '/seaoil/seaoilDrawing/queryById?id='+newValue.value,
      params: null
    });
    recordlog1.then(item => {
      imgSrc.value = item.imgurl;
    })
  };

  // 初始化 Canvas
  const initCanvas = () => {
    const img = image.value;
    const canvasElement = canvas.value;
      
    if (img && canvasElement) {
      canvasElement.width = img.width; // 使用 naturalWidth 和 naturalHeight
      canvasElement.height = img.height;
      ctx.value = canvasElement.getContext('2d');
      // canvasElement.addEventListener('click', handleCanvasClick);
      canvasElement.addEventListener('mousemove', handleCanvasMousemove);
      redrawCanvas();
    } else {
      console.error("Image or canvas is not available");
    }
  };
  
  const isPointInCircle = (cx, cy, px, py, r) => {
    return Math.hypot(px - cx, py - cy) <= r;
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
      if (distance <= 10) {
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

  // 处理左键点击事件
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
      params: {"x":x, "y":y,"id":formData.insProject,"no":formData.no}
    });
    result.then(item => {
      if(item.state=='black'){
        cameraNo.value = item.camera;
        selectedType.value = item.algorithm;
        clickPosition.value.x = x*0.98;
        clickPosition.value.y = y;
        modalVisible.value = true;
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
      points.value.pop(); // 删除最后一个点
      redrawCanvas();
      updatePath();
    }
  };

  const handleModalCheckOk = (x) => {
    if (selectedType.value != null) {
      // const insProjectType = selectedType.value.join();
      var pointFlag = true;
      for(var i in points.value){
        if(points.value[i].z==cameraNo.value){
          pointFlag = false;
        }
      }
      for(var i in selectedType.value){
        if(selectedType.value[i]!=","){
          patrolAlgorithmList.value.push({"id":generateUUID(),"patrolId":formData.insProject,"inspectionId":formData.no, "cameraId":cameraNo.value,"algorithmId":selectedType.value[i]});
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
    modalVisible.value = false;
    selectedType.value = null;
    cameraNo.value = null;
  };
  // 处理提示框取消
  const handleModalCheckCancel = () => {
    modalVisible.value = false;
    selectedType.value = null;
    cameraNo.value = null;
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
      /* points.value.forEach((point1) => {
        drawPoint(point1.x, point1.y, point1.z);
      }); */
      
      const allPointResult = defHttp.get({
        url: '/seaoil/seaoilDrawing/queryById?id='+formData.insProject
      });
      allPointResult.then(item => {
        allPoint.value = parsePoints0(item.localtionsGroup);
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
    let accumulatedPath = '';
    let insSum = 0;
    for (let i = 0; i < points.value.length; i++) {
      const p = points.value[i];
      accumulatedPath += (i === 0 ? '' : ' -> ') + `${p.x},${p.y},${p.z}`;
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
    formData.points = "";
    algorithms.value = [];
    patrolAlgorithmList.value = [];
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
        const [x, y, z] = pointStr.split(',');
        return { x, y, z };
    });
    }
  };
  const parsePoints0 = (pointsStr) => {
    if(pointsStr==null || pointsStr==''){
      return null;
    }else{
      return pointsStr.split(' -> ').map((pointStr) => {
        const [x, y, z, k] = pointStr.split(',');
        return { x, y, z, k };
    });
    }
  };
  const parsePoints1 = (pointsStr) => {
    if(pointsStr==null || pointsStr==''){
      return null;
    }else{
      return pointsStr.split(' -> ').map((pointStr) => {
        const [x, y, z] = pointStr.split(',').map(Number);
        return { x, y, z };
    });
    }
  };


  /**
   * 新增
   */
  function add() {
    path.value = [];
    points.value = [];
    edit({});
  }

  /**
   * 编辑
   */
  function edit(record) {
    nextTick(() => {
      resetFields();
      const tmpData = {};
      Object.keys(formData).forEach((key) => {
        if (record.hasOwnProperty(key)) {
          tmpData[key] = record[key]
        }
      })
      //赋值
      Object.assign(formData, tmpData);
    });
    /* const recordlog1 = defHttp.get({
      url: '/seaoil/seaoilDrawing/queryById?id='+record.insProject,
      params: null
    });
    recordlog1.then(item => {
      imgSrc.value = item.imgurl;
    }) */
    if(record.insProject==2){
      imgSrc.value = img2
    }else if(record.insProject==1){
      imgSrc.value = img1
    }
    if(record.points!=null){
      replayPath(parsePoints(record.points));
    }else{
      clearCanvas();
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
  }

  /**
   * 提交数据
   */
  async function submitForm() {
    try {
      // 触发表单验证
      await validate();
    } catch ({
      errorFields
    }) {
      if (errorFields) {
        const firstField = errorFields[0];
        if (firstField) {
          formRef.value.scrollToField(firstField.name, {
            behavior: 'smooth',
            block: 'center'
          });
        }
      }
      return Promise.reject(errorFields);
    }
    confirmLoading.value = true;
    const isUpdate = ref < boolean > (false);
    //时间格式化
    let model = formData;
    if (model.id) {
      isUpdate.value = true;
    }
    //循环数据
    for (let data in model) {
      //如果该数据是数组并且是字符串类型
      if (model[data] instanceof Array) {
        let valueType = getValueType(formRef.value.getProps, data);
        //如果是字符串类型的需要变成以逗号分割的字符串
        if (valueType === 'string') {
          model[data] = model[data].join(',');
        }
      }
    }
    await saveOrUpdate(model, isUpdate.value)
      .then((res) => {
        if (res.success) {
          createMessage.success(res.message);
          emit('ok');
          for (let i = 0; i < patrolAlgorithmList.value.length; i += 50) {
            const batch = patrolAlgorithmList.value.slice(i, i + 50)
            const result = defHttp.post({
              url: '/seaoil/seaoilPatrolAlgorithm/addUpdate',
              params: batch
            });
          }
          if(points.value.length==0){
            const result = defHttp.get({
              url: '/seaoil/seaoilPatrolAlgorithm/deleteByInspectionId?InspectionId='+formData.no,
              params: null
            });
          }
        } else {
          createMessage.warning(res.message);
        }
      })
      .finally(() => {
        confirmLoading.value = false;
      });
  }


  defineExpose({
    add,
    edit,
    submitForm,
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

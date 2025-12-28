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
                <j-dict-select-tag v-model:value="formData.insArea" placeholder="请输入巡检区域" dictCode="ins_area" />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="巡检项目" v-bind="validateInfos.insProject" id="SeaoilInspectionForm-insProject"
                name="insProject">
                <j-dict-select-tag v-model:value="formData.insProject" @change="handleProjectChange" placeholder="请输入巡检项目" dictCode="ins_project" />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="巡检人员" v-bind="validateInfos.insPeople" id="SeaoilInspectionForm-insPeople"
                name="insPeople">
                <a-input v-model:value="formData.insPeople" placeholder="请输入巡检人员" allow-clear></a-input>
              </a-form-item>
            </a-col>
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
                  <!-- 图片作为背景 -->
                  <!-- <img ref="image" src="../../../../assets/customImages/jiaban.jpg" style="width: 100%; height: auto;" @load="initCanvas" /> -->
                  <img ref="image" src="../../../../assets/customImages/jiaban.jpg" style="width: 100%; height: auto;"
                           @load="initCanvas" />
                  
                      <!-- Canvas 叠加在图片上 -->
                      <canvas ref="canvas"
                              style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
                              @click="handleClick"
                              @contextmenu.prevent="handleRightClick" />
                </div>
                <div>
                  <p>路径: {{ path.join(' -> ') }}</p>
                  <a-button type="primary" @click="clearCanvas">清除</a-button>
                </div>
                <!-- 单选提示框 -->
                <a-modal v-model:visible="modalVisible" title="请选择类型" @ok="handleModalCheckOk"
                  @cancel="handleModalCheckCancel">
                  <a-radio-group v-model:value="selectedType">
                    <a-radio :value="1">仪表识别</a-radio>
                    <a-radio :value="2">泄漏检测</a-radio>
                  </a-radio-group>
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
    Form
  } from 'ant-design-vue';
  import JFormContainer from '/@/components/Form/src/container/JFormContainer.vue';
  import img1 from "@/assets/customImages/decklower.jpg";
  import img2 from "@/assets/customImages/deckmid.jpg";
  import img3 from "../../../../assets/customImages/jiaban.jpg";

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
  const imgSrc = ref(img1);
  
  const handleProjectChange = (newValue) => {
    if(newValue.value==1){
      imgSrc.value = img1;
    }else if(newValue.value==0){
      imgSrc.value = img3;
    }else{
      imgSrc.value = img2;
    }
  };

  // 初始化 Canvas
  const initCanvas = () => {
    const img = image.value;
    canvas.value.width = img.width;
    canvas.value.height = img.height;
    ctx.value = canvas.value.getContext('2d');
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

    // 显示提示框
    modalVisible.value = true;
  };

  // 处理右键点击事件
  const handleRightClick = () => {
    if (points.value.length > 0) {
      points.value.pop(); // 删除最后一个点
      redrawCanvas();
      updatePath();
    }
  };

  const handleModalCheckOk = (x) => {
    if (selectedType.value !== null) {
      // 添加点并绑定类型
      points.value.push({
        ...clickPosition.value,
        z: selectedType.value
      });
      redrawCanvas();
      updatePath();
    }
    modalVisible.value = false;
    selectedType.value = null;
  };
  // 处理提示框取消
  const handleModalCheckCancel = () => {
    modalVisible.value = false;
    selectedType.value = null;
  };


  // 重新绘制 Canvas
  const redrawCanvas = () => {
    ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height);
    ctx.value.drawImage(image.value, 0, 0, canvas.value.width, canvas.value.height);

    // 绘制所有点
    points.value.forEach((point1) => {
      drawPoint(point1.x, point1.y, point1.z);
    });

    // 绘制所有连线
    for (let i = 1; i < points.value.length; i++) {
      const prevPoint = points.value[i - 1];
      const currentPoint = points.value[i];
      drawLine(prevPoint.x, prevPoint.y, currentPoint.x, currentPoint.y);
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
    formData.points = path.value;
  };

  // 绘制点
  const drawPoint = (x, y, z) => {
    // 根据类型设置点的颜色
    const color = z === 2 ? 'red' : 'blue';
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
    initCanvas();
    replayPath(parsePoints(record.points));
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

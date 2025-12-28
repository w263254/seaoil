<template>
  <a-spin :spinning="confirmLoading">
    <JFormContainer :disabled="disabled">
      <template #detail>
        <a-form ref="formRef" class="antd-modal-form" :labelCol="labelCol" :wrapperCol="wrapperCol" name="SeaoilAlarmForm">
          <a-row>
    <a-col :span="24">
        <a-form-item label="告警类型" v-bind="validateInfos.alarmType"
                     id="SeaoilAlarmForm-alarmType" name="alarmType">
                <a-input-number v-model:value="formData.alarmType" placeholder="请输入告警类型"
                                style="width: 100%" />
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="告警级别" v-bind="validateInfos.alarmLevel"
                     id="SeaoilAlarmForm-alarmLevel" name="alarmLevel">
                <a-input-number v-model:value="formData.alarmLevel" placeholder="请输入告警级别"
                                style="width: 100%" />
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="告警时间" v-bind="validateInfos.alarmTime"
                     id="SeaoilAlarmForm-alarmTime" name="alarmTime">
                <a-date-picker placeholder="请选择告警时间" v-model:value="formData.alarmTime" showTime
                               value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%"
                                allow-clear/>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="告警状态" v-bind="validateInfos.status"
                     id="SeaoilAlarmForm-status" name="status">
                <a-input-number v-model:value="formData.status" placeholder="请输入告警状态"
                                style="width: 100%" />
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="告警图片" v-bind="validateInfos.alarmImg"
                     id="SeaoilAlarmForm-alarmImg" name="alarmImg">
                <a-input v-model:value="formData.alarmImg" placeholder="请输入告警图片"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="告警视频" v-bind="validateInfos.alarmVideo"
                     id="SeaoilAlarmForm-alarmVideo" name="alarmVideo">
                <a-input v-model:value="formData.alarmVideo" placeholder="请输入告警视频"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="所属平台" v-bind="validateInfos.belongPlatform"
                     id="SeaoilAlarmForm-belongPlatform" name="belongPlatform">
                <a-input v-model:value="formData.belongPlatform" placeholder="请输入所属平台"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="所属点位" v-bind="validateInfos.belongPoint"
                     id="SeaoilAlarmForm-belongPoint" name="belongPoint">
                <a-input v-model:value="formData.belongPoint" placeholder="请输入所属点位"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="告警设备" v-bind="validateInfos.cameraNo"
                     id="SeaoilAlarmForm-cameraNo" name="cameraNo">
                <a-input v-model:value="formData.cameraNo" placeholder="请输入告警设备"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
          </a-row>
        </a-form>
      </template>
    </JFormContainer>
  </a-spin>
</template>

<script lang="ts" setup>
  import { ref, reactive, defineExpose, nextTick, defineProps, computed, onMounted } from 'vue';
  import { defHttp } from '/@/utils/http/axios';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { getValueType } from '/@/utils';
  import { saveOrUpdate } from '../SeaoilAlarm.api';
  import { Form } from 'ant-design-vue';
  import JFormContainer from '/@/components/Form/src/container/JFormContainer.vue';
  const props = defineProps({
    formDisabled: { type: Boolean, default: false },
    formData: { type: Object, default: () => ({})},
    formBpm: { type: Boolean, default: true }
  });
  const formRef = ref();
  const useForm = Form.useForm;
  const emit = defineEmits(['register', 'ok']);
  const formData = reactive<Record<string, any>>({
    id: '',
            type: undefined,
            level: undefined,
            alarmTime: '',
            status: undefined,
            alarmImg: '',
            alarmVideo: '',
            belongPlatform: '',
            belongPoint: '',
            cameraNo: '',
  });
  const { createMessage } = useMessage();
  const labelCol = ref<any>({ xs: { span: 24 }, sm: { span: 5 } });
  const wrapperCol = ref<any>({ xs: { span: 24 }, sm: { span: 16 } });
  const confirmLoading = ref<boolean>(false);
  //表单验证
  const validatorRules = reactive({
  });
  const { resetFields, validate, validateInfos } = useForm(formData, validatorRules, { immediate: false });

  // 表单禁用
  const disabled = computed(()=>{
    if(props.formBpm === true){
      if(props.formData.disabled === false){
        return false;
      }else{
        return true;
      }
    }
    return props.formDisabled;
  });

  
  /**
   * 新增
   */
  function add() {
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
        if(record.hasOwnProperty(key)){
          tmpData[key] = record[key]
        }
      })
      //赋值
      Object.assign(formData, tmpData);
    });
  }

  /**
   * 提交数据
   */
  async function submitForm() {
    try {
      // 触发表单验证
      await validate();
    } catch ({ errorFields }) {
      if (errorFields) {
        const firstField = errorFields[0];
        if (firstField) {
          formRef.value.scrollToField(firstField.name, { behavior: 'smooth', block: 'center' });
        }
      }
      return Promise.reject(errorFields);
    }
    confirmLoading.value = true;
    const isUpdate = ref<boolean>(false);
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
</style>

<template>
  <a-spin :spinning="confirmLoading">
    <JFormContainer :disabled="disabled">
      <template #detail>
        <a-form ref="formRef" class="antd-modal-form" :labelCol="labelCol" :wrapperCol="wrapperCol" name="SeaoilNvrForm">
          <a-row>
    <a-col :span="24">
        <a-form-item label="名称" v-bind="validateInfos.name"
                     id="SeaoilNvrForm-name" name="name">
                <a-input v-model:value="formData.name" placeholder="请输入名称"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="编号" v-bind="validateInfos.no"
                     id="SeaoilNvrForm-no" name="no">
                <a-input v-model:value="formData.no" placeholder="请输入编号"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="型号" v-bind="validateInfos.nvrModel"
                     id="SeaoilNvrForm-nvrModel" name="nvrModel">
                <a-input v-model:value="formData.nvrModel" placeholder="请输入型号"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="状态" v-bind="validateInfos.status"
                     id="SeaoilNvrForm-status" name="status">
                <!-- <a-input-number v-model:value="formData.status" placeholder="请输入状态"
                                style="width: 100%" /> -->
                                <JDictSelectTag v-model:value="formData.status" placeholder="请输入状态" dictCode="enable_status"/>
        </a-form-item>
    </a-col>
    <!-- <a-col :span="24">
        <a-form-item label="所属平台" v-bind="validateInfos.belongPlatform"
                     id="SeaoilNvrForm-belongPlatform" name="belongPlatform">
                          <a-form-item label="所属平台" v-bind="validateInfos.belongPlatform"
                                       id="SeaoilPointForm-belongPlatform" name="belongPlatform">
                                  <a-tree-select
                                      v-model:value="formData.belongPlatform"
                                      style="width: 100%"
                                      :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
                                      placeholder="Please select"
                                      @change="treeChange"
                                      :tree-data="arr1"
                                    >
                                    </a-tree-select>
                          </a-form-item>
        </a-form-item>
    </a-col> -->
    <a-col :span="24">
        <a-form-item label="所属点位" v-bind="validateInfos.belongPoint"
                     id="SeaoilPointForm-belongPlatform" name="belongPlatform">
                <a-tree-select
                    v-model:value="formData.belongPoint"
                    style="width: 100%"
                    :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
                    placeholder="Please select"
                    @change="treeChange"
                    :tree-data="arr"
                  >
                  </a-tree-select>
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
  import { saveOrUpdate } from '../SeaoilNvr.api';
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
            name: '',
            no: '',
            nvrModel: '',
            status: undefined,
            // belongPlatform: '',
            belongPoint: '',
  });
  const { createMessage } = useMessage();
  const labelCol = ref<any>({ xs: { span: 24 }, sm: { span: 5 } });
  const wrapperCol = ref<any>({ xs: { span: 24 }, sm: { span: 16 } });
  const confirmLoading = ref<boolean>(false);
  //表单验证
  const validatorRules = reactive({
        name: [    { required: true, message: '请输入名称!'},],
        no: [    { required: true, message: '请输入编号!'},],
        nvrModel: [    { required: true, message: '请输入型号!'},],
        status: [    { required: true, message: '请输入状态!'},],
        // belongPlatform: [    { required: true, message: '请输入所属平台!'},],
        belongPoint: [    { required: true, message: '请输入所属点位!'},],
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
  const arr = ref([]);
  // 异步获取树形数据
    const fetchTreeData = async () => {
      try {
        const data = await defHttp.get({
          url: '/seaoil/seaoilPlatform/tree',
          params: { level: 1 },
        });
        arr.value = data.treeList;
      } catch (error) {
        console.error('获取树形数据失败:', error);
      }
    };
    onMounted(() => {
      fetchTreeData();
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

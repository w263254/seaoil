<template>
  <a-spin :spinning="confirmLoading">
    <JFormContainer :disabled="disabled">
      <template #detail>
        <a-form ref="formRef" class="antd-modal-form" :labelCol="labelCol" :wrapperCol="wrapperCol"
          name="SeaoilDrawingForm">
          <a-row>
            <a-col :span="24">
              <a-form-item label="名称" v-bind="validateInfos.name" id="SeaoilDrawingForm-name" name="name">
                <a-input v-model:value="formData.name" placeholder="请输入名称" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="描述" v-bind="validateInfos.localtionsGroup" id="SeaoilDrawingForm-localtionsGroup" name="localtionsGroup">
                <a-textarea v-model:value="formData.localtionsGroup" placeholder="请输入坐标群" />
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="图纸" v-bind="validateInfos.imgurl" id="SeaoilDrawingForm-type" name="imgurl">
                <div style="position: relative;">
                   <a-upload
                      v-model:file-list="fileList"
                      name="file"
                      action="http://192.168.137.68:8086/seaoilboot/sys/common/upload"
                      :headers="headers"
                      @change="handleChange"
                    >
                      <a-button>
                        <upload-outlined></upload-outlined>
                        Click to Upload
                      </a-button>
                    </a-upload>
                  <img ref="image" :src="imgurl" style="width:1000px;height:550px;"  width="1000px" height="550px" @load="initCanvas" />
                </div>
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
  import JPopupDict from '/@/components/Form/src/jeecg/components/JPopupDict.vue';
  import {
    getValueType
  } from '/@/utils';
  import {
    saveOrUpdate
  } from '../SeaoilDrawing.api';
import { UploadOutlined } from '@ant-design/icons-vue';
  import {
    Form,UploadChangeParam ,message 
  } from 'ant-design-vue';
  import JFormContainer from '/@/components/Form/src/container/JFormContainer.vue';
  // 异步获取树形数据
  const imgurl = ref();
  onMounted(() => {
  });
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
  const srviceHost = import.meta.env.VITE_GLOB_DOMAIN_URL;
  const uploadSrviceHost = import.meta.env.VITE_uploadService;
  const uploadDrawing = 'http://'+srviceHost+'/seaoilboot/sys/common/upload';
  const formRef = ref();
  const useForm = Form.useForm;
  const emit = defineEmits(['register', 'ok']);
  const formData = reactive < Record < string,
    any >> ({
      id: '',
      name: '',
      imgurl: '',
      localtionsGroup: ''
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
  const handleChange = (info: UploadChangeParam) => {
        if (info.file.status !== 'uploading') {
          console.log(info.file.response.message, info.fileList);
        }
        if (info.file.status === 'done') {
          formData.imgurl = "http://192.168.88.211:8032/images/"+info.file.response.message;
          message.success(`${info.file.name} file uploaded successfully`);
        } else if (info.file.status === 'error') {
          message.error(`${info.file.name} file upload failed.`);
        }
      };
  
      const fileList = ref([]);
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
    formData.localtionsGroup = record.localtionsGroup;
    imgurl.value = record.imgurl;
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
    fileList,
    headers: {
      authorization: 'authorization-text',
    },
    handleChange,
  });
</script>

<style lang="less" scoped>
  .antd-modal-form {
    padding: 14px;
  }
</style>

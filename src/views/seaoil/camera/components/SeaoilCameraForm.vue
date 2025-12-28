<template>
  <a-spin :spinning="confirmLoading">
    <JFormContainer :disabled="disabled">
      <template #detail>
        <a-form ref="formRef" class="antd-modal-form" :labelCol="labelCol" :wrapperCol="wrapperCol"
          name="SeaoilCameraForm">
          <a-row>
            <a-col :span="24">
              <a-form-item label="名称" v-bind="validateInfos.name" id="SeaoilCameraForm-name" name="name">
                <a-input v-model:value="formData.name" placeholder="请输入名称" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="编号" v-bind="validateInfos.no" id="SeaoilCameraForm-no" name="no">
                <a-input v-model:value="formData.no" placeholder="请输入编号" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="类型" v-bind="validateInfos.type" id="SeaoilCameraForm-type" name="type">
                <j-dict-select-tag v-model:value="formData.type" placeholder="请输入状态" dictCode="camera_type" />
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="型号" v-bind="validateInfos.cameraModel" id="SeaoilCameraForm-cameraModel"
                name="cameraModel">
                <a-input v-model:value="formData.cameraModel" placeholder="请输入型号" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="状态" v-bind="validateInfos.status" id="SeaoilCameraForm-status" name="status">
                <j-dict-select-tag v-model:value="formData.status" placeholder="请输入状态" dictCode="enable_status" />
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="所属NVR" v-bind="validateInfos.belongNvr" id="SeaoilCameraForm-belongNvr"
                name="belongNvr">
                <a-tree-select v-model:value="formData.belongNvr" style="width: 100%"
                  :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }" placeholder="Please select"
                  @change="treeChange" @select="onselect" :tree-data="arr">
                </a-tree-select>
              </a-form-item>
            </a-col>
            <!-- <a-col :span="24">
        <a-form-item label="所属点位" v-bind="validateInfos.belongPoint"
                     id="SeaoilCameraForm-belongPoint" name="belongPoint">
                <a-input v-model:value="formData.belongPoint" placeholder="请输入所属点位"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="所属NVR" v-bind="validateInfos.belongNvr"
                     id="SeaoilCameraForm-belongNvr" name="belongNvr">
                <a-input v-model:value="formData.belongNvr" placeholder="请输入所属NVR"
                          allow-clear></a-input>
        </a-form-item>
    </a-col> -->
            <!-- <a-col :span="24">
        <a-form-item label="应用名" v-bind="validateInfos.cameraSerialNumber"
                     id="SeaoilCameraForm-cameraSerialNumber" name="cameraSerialNumber">
                <a-input v-model:value="formData.cameraSerialNumber" placeholder="请输入应用名"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="24">
        <a-form-item label="流ID" v-bind="validateInfos.cameraChannel"
                     id="SeaoilCameraForm-cameraChannel" name="cameraChannel">
                <a-input v-model:value="formData.cameraChannel" placeholder="请输入流ID"
                          allow-clear></a-input>
        </a-form-item>
    </a-col> -->
            <a-col :span="12">
              <a-form-item label="IP" v-bind="validateInfos.cameraIp" id="SeaoilCameraForm-cameraIp" name="cameraIp">
                <a-input v-model:value="formData.cameraIp" placeholder="请输入IP" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="端口" v-bind="validateInfos.cameraPort" id="SeaoilCameraForm-cameraPort"
                name="cameraPort">
                <a-input v-model:value="formData.cameraPort" placeholder="请输入端口" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="账户" v-bind="validateInfos.account" id="SeaoilCameraForm-account" name="account">
                <a-input v-model:value="formData.account" placeholder="请输入账户" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="密码" v-bind="validateInfos.password" id="SeaoilCameraForm-password" name="password">
                <a-input v-model:value="formData.password" placeholder="请输入密码" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="摄像机路径" v-bind="validateInfos.cameraUrl" id="SeaoilCameraForm-cameraUrl"
                name="cameraUrl">
                <a-textarea v-model:value="formData.cameraUrl" :rows="4" placeholder="请输入摄像机路径" />
              </a-form-item>
            </a-col>
            <!-- <a-col :span="12">
        <a-form-item label="经度" v-bind="validateInfos.lng"
                     id="SeaoilCameraForm-lng" name="lng">
                <a-input v-model:value="formData.lng" placeholder="请输入经度"
                          allow-clear></a-input>
        </a-form-item>
    </a-col>
    <a-col :span="12">
        <a-form-item label="纬度" v-bind="validateInfos.lat"
                     id="SeaoilCameraForm-lat" name="lat">
                <a-input v-model:value="formData.lat" placeholder="请输入纬度"
                          allow-clear></a-input>
        </a-form-item>
    </a-col> -->
            <a-col :span="24">
              <a-form-item label="视频通道编码ID" v-bind="validateInfos.videoChannelId" id="SeaoilCameraForm-videoChannelId"
                name="videoChannelId">
                <a-input v-model:value="formData.videoChannelId" placeholder="请输入视频通道编码ID" allow-clear></a-input>
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="SIP用户名" v-bind="validateInfos.svipUserName" id="SeaoilCameraForm-svipUserName"
                name="svipUserName">
                <a-input v-model:value="formData.svipUserName" placeholder="请输入SIP用户名" allow-clear></a-input>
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
  } from '../SeaoilCamera.api';
  import {
    Form
  } from 'ant-design-vue';
  import JFormContainer from '/@/components/Form/src/container/JFormContainer.vue';
  // 异步获取树形数据
  const arr = ref([]);
  const fetchTreeData = async () => {
    try {
      const data = await defHttp.get({
        url: '/seaoil/seaoilPlatform/tree',
        params: {
          level: 2
        },
      });
      arr.value = data.treeList;
    } catch (error) {
      console.error('获取树形数据失败:', error);
    }
  };
  onMounted(() => {
    fetchTreeData();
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
  const formRef = ref();
  const useForm = Form.useForm;
  const emit = defineEmits(['register', 'ok']);
  const formData = reactive < Record < string,
    any >> ({
      id: '',
      name: '',
      no: '',
      type: undefined,
      cameraModel: '',
      status: undefined,
      belongPlatform: '',
      belongPoint: '',
      belongNvr: '',
      cameraSerialNumber: '',
      cameraChannel: '',
      cameraIp: '',
      cameraPort: '',
      account: '',
      password: '',
      cameraUrl: '',
      lng: '',
      lat: '',
      videoChannelId: '',
      svipUserName: '',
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
  };

  function onselect(selectedKeys, info) {
    formData.updateBy = info.level;
  };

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

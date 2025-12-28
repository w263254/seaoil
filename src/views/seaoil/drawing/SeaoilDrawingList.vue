<template>
  <div class="p-2">
    <!--查询区域-->
    <div class="jeecg-basic-table-form-container">
      <a-form ref="formRef" @keyup.enter.native="searchQuery" :model="queryParam" :label-col="labelCol"
        :wrapper-col="wrapperCol">
        <a-row :gutter="24">
          <a-col :lg="6">
            <a-form-item name="name">
              <template #label><span title="名称">名称</span>
              </template>
              <JDictSelectTag v-model:value="queryParam.name" placeholder="请输入名称" dictCode="seaoil_drawing,name,id" />
            </a-form-item>
          </a-col>
          <a-col :xl="6" :lg="7" :md="8" :sm="24">
            <span style="float: left; overflow: hidden" class="table-page-search-submitButtons">
              <a-col :lg="6">
                <a-button type="primary" preIcon="ant-design:search-outlined" @click="searchQuery">查询</a-button>
                <a-button type="primary" preIcon="ant-design:reload-outlined" @click="searchReset"
                  style="margin-left: 8px">重置</a-button>
                <a-button type="primary" v-auth="'seaoil:seaoil_iot_device:add'" @click="handleAdd"
                  preIcon="ant-design:plus-outlined" style="margin-left: 8px"> 新增</a-button>
                <a @click="toggleSearchStatus = !toggleSearchStatus" style="margin-left: 8px">
                  {{ toggleSearchStatus ? '收起' : '展开' }}
                  <Icon :icon="toggleSearchStatus ? 'ant-design:up-outlined' : 'ant-design:down-outlined'" />
                </a>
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
        <!-- <a-button  type="primary" v-auth="'seaoil:seaoil_iot_device:exportXls'" preIcon="ant-design:export-outlined" @click="onExportXls"> 导出</a-button>
        <j-upload-button  type="primary" v-auth="'seaoil:seaoil_iot_device:importExcel'"  preIcon="ant-design:import-outlined" @click="onImportXls">导入</j-upload-button> -->
        <a-dropdown v-if="selectedRowKeys.length > 0">
          <template #overlay>
            <a-menu>
              <a-menu-item key="1" @click="batchHandleDelete">
                <Icon icon="ant-design:delete-outlined"></Icon>
                删除
              </a-menu-item>
            </a-menu>
          </template>
          <a-button v-auth="'seaoil:seaoil_iot_device:deleteBatch'">批量操作
            <Icon icon="mdi:chevron-down"></Icon>
          </a-button>
        </a-dropdown>
      </template>
      <template #imgSlot="{ text, record }">
        <img :src="text" alt="图片" style="cursor: pointer; width: 30px; height: 30px;"
          @click="showImagePreview(record.imgurl)" />
      </template>
      <!--操作栏-->
      <template #action="{ record }">
        <TableAction :actions="getTableAction(record)" :dropDownActions="getDropDownAction(record)" />
      </template>
      <template v-slot:bodyCell="{ column, record, index, text }">
      </template>
    </BasicTable>
    <!-- 表单区域 -->
    <SeaoilDrawingModal ref="registerModal" @success="handleSuccess"></SeaoilDrawingModal>
  </div>
</template>

<script lang="ts" name="seaoil-seaoilDrawing" setup>
  import {
    ref,
    reactive,
    onMounted
  } from 'vue';
  import {
    defHttp
  } from '/@/utils/http/axios';
  import {
    BasicTable,
    useTable,
    TableAction
  } from '/@/components/Table';
  import {
    useListPage
  } from '/@/hooks/system/useListPage';
  import {
    columns,
    superQuerySchema
  } from './SeaoilDrawing.data';
  import {
    list,
    deleteOne,
    batchDelete,
    getImportUrl,
    getExportUrl
  } from './SeaoilDrawing.api';
  import {
    downloadFile
  } from '/@/utils/common/renderUtils';
  import SeaoilDrawingModal from './components/SeaoilDrawingModal.vue'
  import {
    useUserStore
  } from '/@/store/modules/user';
  import JPopupDict from '/@/components/Form/src/jeecg/components/JPopupDict.vue';

  const formRef = ref();
  const queryParam = reactive < any > ({});
  const toggleSearchStatus = ref < boolean > (false);
  const registerModal = ref();
  const userStore = useUserStore();
  // 异步获取树形数据
  const arr = ref([]);
  const fetchTreeData = async () => {};
  onMounted(() => {
    fetchTreeData();
  });
  //注册table数据
  const {
    prefixCls,
    tableContext,
    onExportXls,
    onImportXls
  } = useListPage({
    tableProps: {
      title: '物联网设备',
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
      name: "物联网设备",
      url: getExportUrl,
      params: queryParam,
    },
    importConfig: {
      url: getImportUrl,
      success: handleSuccess
    },
  });
  function showImagePreview(imgUrl) {
    const image = new Image();
    image.src = imgUrl;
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
      previewContainer.style.zIndex = 9;
      document.body.appendChild(previewContainer);
      // 在弹出层中添加图片
      const previewImage = document.createElement('img');
      previewImage.src = imgUrl;
      previewImage.style.maxWidth = '80%';
      previewImage.style.maxHeight = '80%';
      previewContainer.appendChild(previewImage);
      // 点击弹出层，关闭预览
      previewContainer.addEventListener('click', () => {
        document.body.removeChild(previewContainer);
      });
    };
  }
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

  /**
   * 详情
   */
  function handleDetail(record: Recordable) {
    registerModal.value.disableSubmit = true;
    registerModal.value.edit(record);
  }

  /**
   * 删除事件
   */
  async function handleDelete(record) {
    await deleteOne({
      id: record.id
    }, handleSuccess);
  }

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
      auth: 'seaoil:seaoil_iot_device:edit'
    }, ];
  }

  /**
   * 下拉操作栏
   */
  function getDropDownAction(record) {
    return [{
      label: '详情',
      onClick: handleDetail.bind(null, record),
    }, {
      label: '删除',
      popConfirm: {
        title: '是否确认删除',
        confirm: handleDelete.bind(null, record),
        placement: 'topLeft',
      },
      auth: 'seaoil:seaoil_iot_device:delete'
    }]
  }

  /**
   * 查询
   */
  function searchQuery() {
    reload();
  }

  function onselect(selectedKeys, info) {
    queryParam.updateBy = info.level;

  }

  /**
   * 重置
   */
  function searchReset() {
    queryParam.no = null;
    queryParam.updateBy = null;
    formRef.value.resetFields();
    selectedRowKeys.value = [];
    //刷新数据
    reload();
  }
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
</style>

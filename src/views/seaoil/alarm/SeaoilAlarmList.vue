<template>
  <div class="p-2" style="height: 100%;overflow-y: auto;">
    <!--查询区域-->
    <div class="jeecg-basic-table-form-container">
      <a-form ref="formRef" @keyup.enter.native="searchQuery" :model="queryParam" :label-col="labelCol"
        :wrapper-col="wrapperCol">
        <a-row :gutter="24">
          <a-col :lg="6">
            <a-form-item name="createTime">
              <template #label><span title="报警时间">报警时间</span>
              </template>
              <a-range-picker showTime value-format="YYYY-MM-DD HH:mm:ss" v-model:value="queryParam.createTime"
                class="query-group-cust" />
            </a-form-item>
          </a-col>
          <a-col :lg="6">
            <a-form-item name="cameraNo">
              <template #label><span title="报警设备">报警设备</span>
              </template>
              <a-tree-select v-model:value="queryParam.cameraNo" style="width: 100%"
                :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }" placeholder="Please select"
                @change="treeChange" @select="onselect" :tree-data="arr">
              </a-tree-select>
            </a-form-item>
          </a-col>
          <a-col :lg="6">
            <a-form-item name="type">
              <template #label><span title="报警类型">报警类型</span>
              </template>
              <JDictSelectTag v-model:value="queryParam.alarmType" placeholder="请输入报警类型" dictCode="alarm_type" />
            </a-form-item>
          </a-col>
          <template v-if="toggleSearchStatus">
            <a-col :lg="6">
              <a-form-item name="level">
                <template #label><span title="报警级别">报警级别</span>
                </template>
                <JDictSelectTag v-model:value="queryParam.level" placeholder="请输入报警级别" dictCode="alarm_level" />
              </a-form-item>
            </a-col>
            <a-col :lg="6">
              <a-form-item name="status">
                <template #label><span title="报警状态">报警状态</span>
                </template>
                <JDictSelectTag v-model:value="queryParam.status" placeholder="请输入报警状态"
                  dictCode="alarm_handle_status" />
              </a-form-item>
            </a-col>
          </template>
          <a-col :xl="6" :lg="7" :md="8" :sm="24">
            <span style="float: left; overflow: hidden" class="table-page-search-submitButtons">
              <a-col :lg="6">
                <a-button type="primary" preIcon="ant-design:search-outlined" @click="searchQuery">查询</a-button>
                <a-button type="primary" preIcon="ant-design:reload-outlined" @click="searchReset"
                  style="margin-left: 8px">重置</a-button>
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
    <a-row style="padding: 1%;" :wrap="true" :gutter="16">
      <a-col :span="24">
        <div style="height:100%;width:100%;">
          <BasicTable @register="registerTable":pagination="{ pageSize: 5, current: 1 }" style="padding:1% 1.7% 0.8% 1%;margin-bottom: 0%;min-height: 45vh;">
            <template #action="{ record }">
              <TableAction :actions="getTableAction(record)" />
            </template>
            <template #imgSlot="{ text, record }">
              <img :src="text" alt="报警图片" style="cursor: pointer; width: 30px; height: 30px;"
                @click="showImagePreview(record.alarmImg)" />
            </template>
            <template v-slot:bodyCell="{ column, record, index, text }">
            </template>
          </BasicTable>
        </div>
      </a-col>
    </a-row>
    <!-- <div style="height:56vh">
      <BasicTable @register="registerTable":pagination="{ pageSize: 5, current: 1 }" style="padding:1% 1.7% 0.8% 1%;margin-bottom: -1%;min-height: 45vh;">
        <template #action="{ record }">
          <TableAction :actions="getTableAction(record)" />
        </template>
        <template #imgSlot="{ text, record }">
          <img :src="text" alt="报警图片" style="cursor: pointer; width: 30px; height: 30px;"
            @click="showImagePreview(record.alarmImg)" />
        </template>
        <template v-slot:bodyCell="{ column, record, index, text }">
        </template>
      </BasicTable>
    </div> -->
    <a-row style="padding: 1.5%;" :wrap="true" :gutter="16">
        <a-col :span="24">
          <div style="height:100%;width:100%;">
            <Card :tab-list="tabListTitle" v-bind="$attrs" :active-tab-key="activeKey" @tabChange="onTabChange" style="height:100%;">
              <p v-show="activeKey === 'tab1'">
                <div ref="chartRef" :style="{ height, width }"></div>
              </p>
              <p v-show="activeKey === 'tab2'">
                <div ref="chartRef1" :style="{ height, width }"></div>
              </p>
            </Card>
          </div>
        </a-col>
    </a-row>
    <!-- <div style="height:40vh;width:90vw;">
      <Card :tab-list="tabListTitle" v-bind="$attrs" :active-tab-key="activeKey" @tabChange="onTabChange" style="margin-left: 0.5%;height:90%;padding: 1%;">
        <p v-show="activeKey === 'tab1'">
          <div ref="chartRef" style="width: 100%; height: 25vh;"></div>
        </p>
        <p v-show="activeKey === 'tab2'">
          <div ref="chartRef1" style="width: 100%; height: 25vh;"></div>
        </p>
      </Card>
    </div> -->
    <SeaoilAlarmModal ref="registerModal" @success="handleSuccess"></SeaoilAlarmModal>
    <a-modal v-model:open="open" title="处理意见" @ok="handleOk">
      <div style="padding: 3%;">
        <a-input v-model:value="handleinfo" placeholder="请输入处理意见" />
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" name="seaoil-seaoilAlarm" setup>
  import { ref, reactive, onMounted,Ref,watchEffect } from 'vue';
  import { Card } from 'ant-design-vue';
  import VisitAnalysis from './VisitAnalysis.vue';
  import VisitAnalysisBar from './VisitAnalysisBar.vue';
  import { useECharts } from '/@/hooks/web/useECharts';
  import { basicProps } from './props';
  import { useRootSetting } from '/@/hooks/setting/useRootSetting';
  import {    BasicTable,    useTable,    TableAction  } from '/@/components/Table';
  import {    useListPage  } from '/@/hooks/system/useListPage';
  import {    columns,    superQuerySchema  } from './SeaoilAlarm.data';
  import {    list,    deleteOne,    batchDelete,    getImportUrl,    getExportUrl  } from './SeaoilAlarm.api';
  import {    downloadFile  } from '/@/utils/common/renderUtils';
  import SeaoilAlarmModal from './components/SeaoilAlarmModal.vue'
  import videoImg from '@/assets/videoImg/1.jpg';
  import {    useUserStore  } from '/@/store/modules/user';
  import {    defHttp  } from '/@/utils/http/axios';
  defineProps({
    ...basicProps,
  });
  const chartRef = ref<HTMLDivElement | null>(null);
  const { setOptions: setOptions1 } = useECharts(chartRef as Ref<HTMLDivElement>);
  const chartRef1 = ref<HTMLDivElement | null>(null);
  const { setOptions: setOptions2 } = useECharts(chartRef1 as Ref<HTMLDivElement>);
  
  const { getThemeColor } = useRootSetting();
  const arr1 = ref([]);
  const vals1 = ref([]);
  const arr2 = ref([]);
  const vals2 = ref([]);

  const formRef = ref();
  const queryParam = reactive < any > ({});
  const toggleSearchStatus = ref < boolean > (false);
  const registerModal = ref();
  const userStore = useUserStore();
  // 异步获取树形数据
  const arr = ref([]);
  const fetchTreeData = async () => {
    try {
      // 树菜单
      const data = await defHttp.get({
        url: '/seaoil/seaoilPlatform/tree',
        params: {
          level: 4
        },
      });
      arr.value = data.treeList;
      // 告警趋势图
      const result = await defHttp.get({
        url: '/seaoil/seaoilStatistics/groupAlarmsByTime',
        params: queryParam,
      });
      arr1.value = result;
      for(let i = 0; i < arr1.value.value.length; i++){
        vals1.value.push({
                smooth: true,
                data: arr1.value.value[i].data,
                areaStyle: {},
                type: 'line',
                itemStyle: {
                    color: '#5ab1ef',
                },
            });
      };
      // 告警类型统计
      const result1 = await defHttp.get({
        url: '/seaoil/seaoilStatistics/groupAlarmsByType',
        params: queryParam,
      });
      arr2.value = result1.name;
      vals2.value = result1.value;
    } catch (error) {
      console.error('获取树形数据失败:', error);
    }
  };
  const searchEcharts = async () => {
    try {
      
      // 告警趋势图
      const result = await defHttp.get({
        url: '/seaoil/seaoilStatistics/groupAlarmsByTime',
        params: queryParam,
      });
      arr1.value = result;
      for(let i = 0; i < arr1.value.value.length; i++){
        vals1.value.push({
                smooth: true,
                data: arr1.value.value[i].data,
                areaStyle: {},
                type: 'line',
                itemStyle: {
                    color: '#5ab1ef',
                },
            });
      };
      // 告警类型统计
      const result1 = await defHttp.get({
        url: '/seaoil/seaoilStatistics/groupAlarmsByType',
        params: queryParam,
      });
      arr2.value = result1.name;
      vals2.value = result1.value;
      init1(arr2.value,vals2.value);
    } catch (error) {
      console.error('获取数据失败:', error);
    }
  };
  function onselect(value, node){
    queryParam.nodeLevel = node.level
  };
  const activeKey = ref('tab1');
  
  const tabListTitle = [
    {
      key: 'tab1',
      tab: '报警趋势',
    },
    {
      key: 'tab2',
      tab: '报警类型统计',
    },
  ];
  
  function onTabChange(key) {
    activeKey.value = key;
    init1(arr2.value,vals2.value);
  }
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
      title: '报警数据',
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
      name: "报警数据",
      url: getExportUrl,
      params: queryParam,
    },
    importConfig: {
      url: getImportUrl,
      success: handleSuccess
    },
  });
  const handleinfo = ref('');
  const rowid = ref('');
  const open = ref < boolean > (false);
  const visible = ref < boolean > (false);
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



  function showImagePreview(imgUrl) {
    const image = new Image();
    image.src = imgUrl;
    // image.src = videoImg;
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
      previewImage.src = image.src;
      previewImage.style.maxWidth = '80%';
      previewImage.style.maxHeight = '80%';
      previewContainer.appendChild(previewImage);
      // 点击弹出层，关闭预览
      previewContainer.addEventListener('click', () => {
        document.body.removeChild(previewContainer);
      });
    };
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
      label: '处理',
      onClick: handleEdit1.bind(null, record),
      auth: 'seaoil:seaoil_alarm:edit'
    }];
  }
  const handleOk = (e: MouseEvent) => {
    try {
      const result = defHttp.post({
        url: '/seaoil/seaoilAlarm/handle',
        params: {
          "id": rowid.value,
          "handleInfo": handleinfo.value
        },
      });
      reload();
    } catch (error) {
      console.error('Error fetching data:', error); // 错误处理
    }
    open.value = false;
  };

  function handleEdit1(record) {
    rowid.value = record.id;
    handleinfo.value = record.handleInfo
    open.value = true;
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
      auth: 'seaoil:seaoil_alarm:delete'
    }]
  }

  /**
   * 查询
   */
  function searchQuery() {
    reload();
    searchEcharts();
    arr1.value = [];
    vals1.value = [];
    arr2.value = [];
    vals2.value = [];
  }

  /**
   * 重置
   */
  function searchReset() {
    queryParam.belongPlatform = undefined;
    formRef.value.resetFields();
    selectedRowKeys.value = [];
    arr1.value = [];
    vals1.value = [];
    arr2.value = [];
    vals2.value = [];
    //刷新数据
    reload();
  }
  const init = (parms,vals) => {
    setOptions1({
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          lineStyle: {
            width: 1,
            color: getThemeColor.value,
          },
        },
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: parms.name,
        splitLine: {
          show: true,
          lineStyle: {
            width: 1,
            type: 'solid',
            color: 'rgba(226,226,226,0.5)',
          },
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: [
        {
          type: 'value',
          splitNumber: 4,
          axisTick: {
            show: false,
          },
          splitArea: {
            show: true,
            areaStyle: {
              color: ['rgba(255,255,255,0.2)', 'rgba(226,226,226,0.2)'],
            },
          },
        },
      ],
      grid: { left: '40px', right: '40px', top: '20px', bottom: '20px', containLabel: true },
      series: vals,
    });
  };
  const init1 = (parms,valss) => {
    setOptions2({
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          lineStyle: {
            width: 1,
            color: getThemeColor.value,
          },
        },
      },
      grid: { left: '40px', right: '40px', top: '20px', bottom: '20px', containLabel: true },
      xAxis: {
        type: 'category',
        data: parms,
      },
      yAxis: {
        type: 'value',
        splitNumber: 4,
      },
      series: [
        {
          data: valss,
          type: 'bar',
          barMaxWidth: 80,
          color: getThemeColor.value,
        },
      ],
    });
  };
 watchEffect(() => {
    init(arr1.value,vals1.value);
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
</style>

<template>
  <div style="padding:1%;height: 87vh;overflow: auto;">
    <span title="部门">部门：</span>
    <a-select v-model:value="selectedCategory" style="width: 120px;margin-right: 10px">
      <a-select-option value="请选择">请选择</a-select-option>
      <a-select-option value="0">生产</a-select-option>
      <a-select-option value="1">电气</a-select-option>
      <a-select-option value="2">动力</a-select-option>
      <a-select-option value="3">机械</a-select-option>
      <a-select-option value="4">仪表</a-select-option>
    </a-select>
    <span title="报表类型">报表类型：</span>
    <a-select v-model:value="selectedReportType" style="width: 120px;margin-right: 10px">
      <a-select-option value="请选择">请选择</a-select-option>
      <a-select-option value="0">PUQ报表</a-select-option>
      <a-select-option value="1">日常巡检</a-select-option>
      <a-select-option value="2">巡检记录</a-select-option>
    </a-select>
    <span title="巡检日期">巡检日期：</span>
    <a-date-picker v-model:value="selectedDate"  style="margin-right: 10px"/>
    <a-button type="primary" @click="showReport" style="margin-right: 10px">生成报表</a-button>
    <a-button type="primary" @click="downloadReport">下载报表</a-button>
    <!-- <electricalEquipment ref="electricalRef" :reportdata="reportdata" style="width:84vw;height: 75vh;"></electricalEquipment> -->

    <div v-if="isReportVisible">
            <table class="inspection-table">
              <caption class="trcss">生产部门日常巡检表</caption>
              <thead>
                <tr>
                  <th rowspan="2">检查内容</th>
                  <th rowspan="2">正常参数/单位</th>
                  <th rowspan="2">日 / 月</th>
                  <th colspan="2">白班</th>
                  <th colspan="2">夜班</th>
                </tr>
                <tr>
                  <th>9:00</th>
                  <th>15:00</th>
                  <th>21:00</th>
                  <th>3:00</th>
                </tr>
              </thead>
              <tbody>
                <tr class="trcss">
                  <td colspan="7"><strong>一、工厂风仪表风系统</strong></td>
                </tr>
                <tr>
                  <td>空气压缩机(A/B/C)</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>空压机运行状态</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>公用风压压力(kPa)</td>
                  <td>850-1000</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>仪表风压压力(kPa)</td>
                  <td>850-1000</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>干燥塔运行状态</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
            
                <tr class="trcss">
                  <td colspan="7"><strong>二、原油处理系统</strong></td>
                </tr>
                <tr>
                  <td>P-V-102压力(kPa)</td>
                  <td>150-230</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-V-102温度(℃)</td>
                  <td>65-80</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-V-102水配液位(%)</td>
                  <td>60-100</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-V-102油配液位(%)</td>
                  <td>10-50</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-V-103压力(kPa)</td>
                  <td>150-230</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-V-103温度(℃)</td>
                  <td>65-80</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-V-103水配液位(%)</td>
                  <td>60-100</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-V-103油配液位(%)</td>
                  <td>10-50</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-V-101压力(kPa)</td>
                  <td>50-100</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-V-101液位(%)</td>
                  <td>0-60</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
            
                <tr class="trcss">
                  <td colspan="7"><strong>三、化学药剂模块</strong></td>
                </tr>
                <tr>
                  <td>药剂泵运行状态</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>搅拌器运行状态</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
            
                <tr class="trcss">
                  <td colspan="7"><strong>四、生活污水处理装置</strong></td>
                </tr>
                <tr>
                  <td>控制面板有/无报警</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>气泵工作状态</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>泵出口压力(kPa)</td>
                  <td>10-100</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>粉碎泵工作状态</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
            
                <tr class="trcss">
                  <td colspan="7"><strong>五、收发球器</strong></td>
                </tr>
                <tr>
                  <td>P-PR-101压力(kPa)</td>
                  <td>150-500</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>P-PR-101温度(℃)</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
            
                <tr class="trcss">
                  <td colspan="7"><strong>六、测试流量计槽</strong></td>
                </tr>
                <tr>
                  <td>SPV1026状态</td>
                  <td>O/C</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>原量流量计压力(kPa)</td>
                  <td>1200-500</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>出口口径制造</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
            
                <tr class="trcss">
                  <td colspan="7"><strong>七、注水井</strong></td>
                </tr>
                <tr>
                  <td>公共接块状态</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>单井接块状态</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>井口盘液压油液位(%)</td>
                  <td>50-75</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
            
                <tr class="trcss">
                  <td colspan="7"><strong>八、注水井</strong></td>
                </tr>
                <tr>
                  <td>水端后压力(kPa)</td>
                  <td>950-5000</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>水端开度(inch/%)</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td>变压(kPa)</td>
                  <td>-</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              </tbody>
            </table>
    </div>
  </div>
</template>

<script  lang="ts" setup name="MyPage">
import { ref } from 'vue';
import * as XLSX from 'xlsx';
import { message } from 'ant-design-vue';
import producePUQ from './table/producePUQ.vue';
import produceRecord from './table/produceRecord.vue';
import produceDaily from './table/produceDaily.vue';
import electricalEquipment from './table/electricalEquipment.vue';

// 控制报表是否可见
const isReportVisible = ref(false);

// 表单数据
const selectedCategory = ref('请选择');
const selectedReportType = ref('请选择');
const selectedDate = ref(null);
const show1 = ref(false);
const show2 = ref(false);
const show3 = ref(false);
const electricalRef = ref<InstanceType<typeof ElectricalEquipment> | null>(null)
const reportdata  = ref(null);

// 显示报表
const showReport = () => {
  /* if(selectedCategory.value=="0" && selectedReportType.value=="0"){
    reportdata.value = 'http://127.0.0.1:8073/puq生产报表模版.xlsx';
  }else if(selectedCategory.value=="0" && selectedReportType.value=="1"){
    reportdata.value = 'http://127.0.0.1:8073/平台重要数据巡检记录模版表.xlsx';
  }else if(selectedCategory.value=="0" && selectedReportType.value=="2"){
    reportdata.value = 'http://127.0.0.1:8073/生产部门日常巡检模板表.xlsx';
  }
  console.log(reportdata.value)
  console.log(import.meta.env.VITE_GLOB_HIDE_LAYOUT_TYPES); */

  // 非空校验
  if (selectedCategory.value === '请选择' || selectedReportType.value === '请选择' || !selectedDate.value) {
    console.log(selectedCategory.value)
    console.log(selectedReportType.value)
    console.log(selectedDate.value)
    message.error('请选择部门、报表类型和巡检日期');
    return;
  }
  if(selectedCategory.value=="0" && selectedReportType.value=="0"){
    show1.value = true;
    show2.value = false;
    show3.value = false;
  }else if(selectedCategory.value=="0" && selectedReportType.value=="1"){
    show2.value = true;
    show1.value = false;
    show3.value = false;
  }else if(selectedCategory.value=="0" && selectedReportType.value=="2"){
    show3.value = true;
    show2.value = false;
    show1.value = false;
  }

  // 校验通过，显示报表
  isReportVisible.value = true;
};

// 下载报表
const downloadReport = () => {
  /* if (electricalRef.value && typeof electricalRef.value.getData === 'function') {
      const data = electricalRef.value.getData()
  const link = document.createElement('a');
  link.href = data;
  link.download = '导出的Excel.xlsx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
    } else {
      console.error('未获取到子组件或方法不存在')
    } */
  // 非空校验
  if (selectedCategory.value === '请选择' || selectedReportType.value === '请选择' || !selectedDate.value) {
    message.error('请选择部门、报表类型和巡检日期');
    return;
  }

  try {
    const worksheetData = [
      ['检查内容', '正常参数/单位', '日 / 月', '9:00', '15:00', '21:00', '3:00'],
      ['空气压缩机(A/B/C)', '-', '', '', '', '', ''],
      ['空压机运行状态', '-', '', '', '', '', ''],
      ['公用风压压力(kPa)', '850-1000', '', '', '', '', ''],
      ['仪表风压压力(kPa)', '850-1000', '', '', '', '', ''],
      ['干燥塔运行状态', '-', '', '', '', '', ''],
      ['P-V-102压力(kPa)', '150-230', '', '', '', '', ''],
      ['P-V-102温度(℃)', '65-80', '', '', '', '', ''],
      ['P-V-102水配液位(%)', '60-100', '', '', '', '', ''],
      ['P-V-102油配液位(%)', '0-50', '', '', '', '', ''],
      ['P-V-103压力(kPa)', '150-230', '', '', '', '', ''],
      ['P-V-103温度(℃)', '65-80', '', '', '', '', ''],
      ['P-V-103水配液位(%)', '60-100', '', '', '', '', ''],
      ['P-V-103油配液位(%)', '0-50', '', '', '', '', ''],
      ['P-V-101压力(kPa)', '50-100', '', '', '', '', ''],
      ['P-V-101液位(%)', '0-60', '', '', '', '', ''],
      ['药剂泵运行状态', '-', '', '', '', '', ''],
      ['搅拌器运行状态', '-', '', '', '', '', ''],
      ['控制面板有/无报警指示', '-', '', '', '', '', ''],
      ['气泵工作状态', '-', '', '', '', '', ''],
      ['泵出口压力(kPa)', '10-100kPa', '', '', '', '', ''],
      ['粉碎泵工作状态', '-', '', '', '', '', ''],
      ['P-PR-101压力(kPa)', '150-500', '', '', '', '', ''],
      ['P-PR-101温度', '℃', '', '', '', '', ''],
      ['SPV1026状态', 'O/C', '', '', '', '', ''],
      ['原量流量计压力(kPa)', '200-500', '', '', '', '', ''],
      ['出口口径制造', '-', '', '', '', '', ''],
      ['公共接块状态', '-', '', '', '', '', ''],
      ['单井接块状态', '-', '', '', '', '', ''],
      ['井口盘液压油液位', '50-75%', '', '', '', '', ''],
      ['水端后压力(kPa)', '950-5000kPa', '', '', '', '', ''],
      ['水 端开 度(inch/min)', '%', '', '', '', '', ''],
      ['变压', 'kPa', '', '', '', '', ''],
    ];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

    // 生成 Excel 文件并下载
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '生产部门日常巡检表.xlsx';
    link.click();
    URL.revokeObjectURL(url);

    console.log('报表下载成功');
  } catch (error) {
    console.error('生成报表失败', error);
  }
};
</script>



<style scoped>
.inspection-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}

.inspection-table th,
.inspection-table td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: center;
}

.inspection-table th {
  background-color: #2491fc;
}

.inspection-table caption {
  caption-side: top;
  text-align: center;
  font-size: 1.2em;
  font-weight: bold;
  margin-bottom: 10px;
}
.trcss{
   background-color: #2d4d7a;
}


</style>

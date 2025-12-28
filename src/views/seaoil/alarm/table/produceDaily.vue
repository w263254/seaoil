<template>
  <div class="table-container">
    <div class="table-header">
      <h2>生产部门日常巡检表</h2>
      <button @click="exportToExcel" class="export-btn">下载报表</button>
    </div>
    <table ref="dataTable" class="data-table">
      <thead>
        <tr>
          <th colspan="10">生 产 部 门 日 常 巡 检 表</th>
        </tr>
        <tr>
          <td colspan="2">检 查 内 容</td>
          <td colspan="8">巡 检 时 间</td>
        </tr>
        <tr>
          <td colspan="2">正常参数 /单位</td>
          <td colspan="4">白班</td>
          <td colspan="4">夜班</td>
        </tr>
        <tr>
          <td colspan="2">巡 检 日 期<br>日 / 月</td>
          <td>09:00:00</td>
          <td>15:00:00</td>
          <td>21:00:00</td>
          <td>03:00:00</td>
          <td>09:00:00</td>
          <td>15:00:00</td>
          <td>21:00:00</td>
          <td>03:00:00</td>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in inspectionData" :key="index">
          <td v-if="item.isSection" colspan="10" class="section-title">{{ item.content }}</td>
          <template v-else>
            <td class="item-content">{{ item.content }}</td>
            <td class="parameter">{{ item.parameter }}</td>
            <td v-for="n in 8" :key="n"></td>
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
import { ref } from 'vue';
import * as XLSX from 'xlsx';

export default {
  setup() {
    const inspectionData = ref([
      { isSection: true, content: '一、工厂风仪表风系统' },
      { content: '空气压缩机(A/B/C)', parameter: '' },
      { content: '空压机运行状态', parameter: '' },
      { content: '公用风罐压力(kPa)', parameter: '850-1000' },
      { content: '仪表风罐压力(kPa)', parameter: '850-1000' },
      { content: '干燥塔运行状态', parameter: '' },
      
      { isSection: true, content: '二、原油处理系统' },
      { content: 'P-V-102压力（Kpa）', parameter: '150-230' },
      { content: 'P-V-102温度（℃）', parameter: '65-80' },
      { content: 'P-V-102水腔液位（%）', parameter: '60-100' },
      { content: 'P-V-102油腔液位（%）', parameter: '0-50' },
      { content: 'P-V-103压力（Kpa）', parameter: '150-230' },
      { content: 'P-V-103温度（℃）', parameter: '65-80' },
      { content: 'P-V-103水腔液位（%）', parameter: '60-100' },
      { content: 'P-V-103油腔液位（%）', parameter: '0-50' },
      { content: 'P-V-101压力（Kpa）', parameter: '50-100' },
      { content: 'P-V-101液位（%）', parameter: '0-60' },
      
      { isSection: true, content: '三、化学药剂撬块' },
      { content: '药剂泵运行状态', parameter: '' },
      { content: '搅拌器运行状态', parameter: '' },
      
      { isSection: true, content: '四、生活污水处理装置' },
      { content: '控制面板有/无报警', parameter: '' },
      { content: '气泵工作状态', parameter: '' },
      { content: '泵出口压力（kPa）', parameter: '10-100kPa' },
      
      { isSection: true, content: '五、收发球器' },
      { content: 'P-PR-101压力(kPa)', parameter: '150-500' },
      { content: 'P-PR-101温度', parameter: '℃' },
      
      { isSection: true, content: '六、测试流量计撬' },
      { content: 'SDV1026状态', parameter: 'O/C' },
      { content: '质量流量计压力(kPa)', parameter: '200-500' },
      
      { isSection: true, content: '七、井口控制盘' },
      { content: '井口盘液压油液位', parameter: '50-75%' },
      
      { isSection: true, content: '八、注水井' },
      { content: '水嘴后压力(kPa)', parameter: '950-5000kPa' },
      { content: '水嘴开度(inch/mm)', parameter: '％' },
      { content: '套压', parameter: 'kPa' },
      
      { isSection: true, content: '九、点火盘火炬' },
      { content: '所处状态', parameter: 'ON/OFF' },
      
      { isSection: true, content: '十、电潜泵控制房' },
      { content: '电流/电压显示', parameter: '不过载,欠载' },
      
      { isSection: true, content: '十一、清管球收发撬' },
      { content: '平台出口压力', parameter: 'MPa' },
      { content: '平台出口温度', parameter: '℃' },
      
      { isSection: true, content: '十二、淡水罐淡水泵撬' },
      { content: '淡水罐液位', parameter: 'm' },
      { content: '淡水泵', parameter: 'DUTY A/B' },
      { content: '淡水压力罐压力', parameter: '400-600kPa' },
      
      { isSection: true, content: '十三、造淡机' },
      { content: '循环水泵出口压力', parameter: 'kPa' },
      { content: '蒸发室循环水进口温度', parameter: '50-85℃' },
      { content: '真空度', parameter: '85-95%' },
      { content: '冷凝室温度', parameter: '℃' },
      { content: '流量表读数', parameter: 'M3' },
      
      { isSection: true, content: '十四、气浮选器' },
      { content: 'P-V-201压力', parameter: 'kPa' },
      { content: '射流泵', parameter: 'A/B' },
      { content: '射流泵出口压力', parameter: 'kPa' },
      
      { isSection: true, content: '十五、水力旋流器系统' },
      { content: '污水增压泵', parameter: 'A/B/C/D/F' },
      { content: '旧水力旋流器进口压力', parameter: 'kPa' },
      { content: '旧水力旋流器出口压力', parameter: 'kPa' },
      { content: '新水力旋流器进口压力', parameter: 'kPa' },
      { content: '新水力旋流器出口压力', parameter: 'kPa' },
      
      { isSection: true, content: '十六、开式排放罐' },
      { content: '水室液位', parameter: 'cm' },
      { content: '油室液位', parameter: 'cm' },
      { content: '回收油泵', parameter: '是否启动' },
      { content: '泵出口压力(kPa)', parameter: '200-500kPa' },
      
      { isSection: true, content: '十七、闭式排放罐撬' },
      { content: '闭式罐液位', parameter: '<80%' },
      { content: '闭式罐温度', parameter: '℃' },
      { content: 'P-P-104', parameter: 'A/B/C' },
      
      { isSection: true, content: '十八、外输泵橇' },
      { content: '外输泵', parameter: 'DUTY A/B/C' },
      { content: '泵进口压力(kPa)', parameter: '80-150' },
      { content: '泵出口压力(MPa)', parameter: '4.5-6.0' },
      { content: '泵出口回流阀状态', parameter: 'O/C' },
      
      { isSection: true, content: '十九、柴油罐泵橇' },
      { content: '柴油罐贮油量(罐液位）', parameter: 'm' },
      { content: '柴油泵进出口阀状态', parameter: 'O/C' },
      
      { isSection: true, content: '二十、燃料气处理系统' },
      { content: '平台进口压力（MPa）', parameter: '0.7-1.5' },
      { content: 'P-V-109压力（MPa）', parameter: '0.7-1.5' },
      { content: 'P-V-109温度(℃)', parameter: '15-32' },
      { content: 'P-V-109液位', parameter: 'cm' },
      { content: 'P-V-110压力（MPa）', parameter: '0.4-0.6' },
      { content: 'P-V-110液位', parameter: 'cm' },
      { content: 'P-V-111压力（MPa）', parameter: '1.1-1.6' },
      { content: 'P-V-111温度(℃)', parameter: '20-42' },
      { content: 'P-V-111液位', parameter: 'cm' },
      
      { isSection: true, content: '二十一、燃料气压缩机' },
      { content: '燃料气压缩机', parameter: 'A/B ON DUTY' },
      { content: '进口压力(kPa)', parameter: '400-480' },
      { content: '出口压力（MPa）', parameter: '1.2-1.50' },
      { content: '气缸温度(℃)', parameter: '<115' },
      { content: '润滑油压力(PSI)', parameter: '55-75' },
      { content: '润滑油液位', parameter: '50-75%' },
      { content: '润滑油储罐液位', parameter: '10-90%' },
      
      { isSection: true, content: '二十二、燃料气风冷器' },
      { content: '风冷器', parameter: 'A/B/C ON DUTY' },
      { content: '出口温度(℃)', parameter: '20-40' },
      { content: '出口压力（MPa）', parameter: '1.2-1.4' },
      
      { isSection: true, content: '二十三、燃料气用户' },
      { content: '燃料气流量', parameter: 'M3/H' },
      { content: '小用户压力（MPa）', parameter: '0.18-0.30' },
      
      { isSection: true, content: '二十四、海水提升泵' },
      { content: '海水提升泵', parameter: 'A/B/C DUTY' },
      { content: '电流', parameter: 'A' },
      { content: '泵出口压力', parameter: '0.6-1.1MPa' },
      { content: '消防环网压力', parameter: '0.8-1.0MPa' },
      
      { isSection: true, content: '二十五、粗过滤器' },
      { content: '粗过滤器反洗方式', parameter: 'A/M/OFF' },
      { content: '粗过滤器进口压力', parameter: '0.6-1.1MPa' },
      { content: '粗过滤器压差', parameter: 'kPa' },
      
      { isSection: true, content: '二十六、污水回注系统设备部分' },
      { content: '注水泵', parameter: 'A/B' },
      { content: '频率(Hz)', parameter: 'Hz' },
      { content: '电流(A)', parameter: '100-200A' },
      { content: '电压(V)', parameter: '300-465' },
      { content: '泵进口压力(kPa)', parameter: '200-450' },
      { content: '泵出口压力(PSI)', parameter: '1000PSI' }
    ]);

    const dataTable = ref(null);

    const exportToExcel = () => {
      try {
        // 创建工作簿
        const wb = XLSX.utils.book_new();
        
        // 准备数据
        const data = [];
        
        // 添加标题行
        data.push(['生 产 部 门 日 常 巡 检 表', '', '', '', '', '', '', '', '', '']);
        
        // 添加表头行
        data.push(['检 查 内 容', '正常参数 /单位', '巡 检 时 间', '', '', '', '', '', '', '']);
        data.push(['', '', '白班', '', '', '夜班', '', '', '', '']);
        data.push(['巡 检 日 期', '日 / 月', '09:00:00', '15:00:00', '21:00:00', '03:00:00', '09:00:00', '15:00:00', '21:00:00', '03:00:00']);
        
        // 添加数据行
        inspectionData.value.forEach(item => {
          if (item.isSection) {
            // 章节标题行
            data.push([item.content, '', '', '', '', '', '', '', '', '']);
          } else {
            // 普通数据行
            data.push([item.content, item.parameter, '', '', '', '', '', '', '', '']);
          }
        });
        
        // 创建工作表
        const ws = XLSX.utils.aoa_to_sheet(data);
        
        // 设置列宽
        const colWidths = [
          { wch: 30 }, // 检查内容列
          { wch: 15 }, // 参数列
          { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, // 白班时间
          { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }  // 夜班时间
        ];
        ws['!cols'] = colWidths;
        
        // 合并单元格
        ws['!merges'] = [
          // 标题行合并
          { s: { r: 0, c: 0 }, e: { r: 0, c: 9 } },
          // 表头行合并
          { s: { r: 1, c: 2 }, e: { r: 1, c: 9 } },
          { s: { r: 2, c: 2 }, e: { r: 2, c: 5 } },
          { s: { r: 2, c: 6 }, e: { r: 2, c: 9 } },
          // 章节标题行合并
        ];
        
        // 添加章节标题的合并
        let currentRow = 4; // 从第5行开始是数据
        inspectionData.value.forEach(item => {
          if (item.isSection) {
            ws['!merges'].push({ s: { r: currentRow, c: 0 }, e: { r: currentRow, c: 9 } });
          }
          currentRow++;
        });
        
        // 添加工作表到工作簿
        XLSX.utils.book_append_sheet(wb, ws, '生产部门日常巡检表');
        
        // 导出Excel文件
        XLSX.writeFile(wb, '生产部门日常巡检表.xlsx');
        
        console.log('Excel文件导出成功');
      } catch (error) {
        console.error('导出Excel时出错:', error);
        alert('导出Excel时出错，请重试');
      }
    };

    return {
      inspectionData,
      dataTable,
      exportToExcel,
    };
  },
};
</script>

<style scoped>
.table-container {
  font-family: Arial, sans-serif;
  margin: 20px;
  overflow-x: auto;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

h2 {
  color: #ddd;
  margin: 0;
}

.export-btn {
  background-color: #3498db;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}

.export-btn:hover {
  background-color: #2980b9;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
  color: #2c3e50;
  table-layout: fixed;
  font-size: 12px;
}

.data-table th,
.data-table td {
  border: 1px solid #bdc3c7;
  padding: 8px 4px;
  text-align: center;
  vertical-align: middle;
}

.data-table th {
  background-color: #ecf0f1;
  font-weight: bold;
}

.data-table tr:nth-child(even) {
  background-color: #f9f9f9;
}

.section-title {
  font-weight: bold;
  background-color: #e8f4f8;
  text-align: left;
  padding: 10px 8px;
}

.item-content {
  text-align: left;
  padding: 6px 8px;
}

.parameter {
  background-color: #f8f9fa;
  font-size: 11px;
}

/* 表头样式 */
.data-table thead tr:first-child th {
  background-color: #2c3e50;
  color: white;
  font-size: 16px;
  padding: 12px 8px;
}

.data-table thead tr:nth-child(2) td,
.data-table thead tr:nth-child(3) td {
  background-color: #d4e6f1;
  font-weight: bold;
}

.data-table thead tr:last-child td {
  background-color: #e8f4f8;
  font-weight: bold;
}
</style>

<template>
  <div class="table-container">
    <div class="table-header">
      <h2>中底层重要数据巡检记录表</h2>
      <button @click="exportToExcel" class="export-btn">下载报表</button>
    </div>
    <table ref="dataTable" class="data-table">
      <thead>
        <tr>
          <th colspan="7">中底层重要数据巡检记录表</th>
        </tr>
        <tr>
          <td v-for="n in 4" :key="n"></td>
          <td>DATE:</td>
          <td v-for="n in 2" :key="n"></td>
        </tr>
        <tr>
          <td class="diagonal-cell">
            <span class="top-left">设备</span>
            <span class="bottom-right">时间</span>
          </td>
          <td>08:00:00</td>
          <td>10:00:00</td>
          <td>12:00:00</td>
          <td>14:00:00</td>
          <td>16:00:00</td>
          <td>18:00:00</td>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in tableData" :key="index">
          <td>{{ row.name }}</td>
          <td v-for="n in 6" :key="n"></td>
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
    const tableData = ref([
      { name: 'B平台上岸海管压力(kPa)' },
      { name: 'B平台上岸海管混合温度(℃)' },
      { name: '生活污水处理装置运行状况' },
      { name: '外输猪笼压力(kPa)' },
      { name: '外输猪笼温度(℃)' },
      { name: '电潜泵房各井的电流和电压状况' },
      { name: '井口控制盘状态' },
      { name: '井口采油树运行状态' },
      { name: 'P-V-102压力(kPa)' },
      { name: 'P-V-102温度(摄氏度)' },
      { name: 'P-V-102水液位(%)' },
      { name: 'P-V-102油液位(%)' },
      { name: 'P-V-103压力(kPa)' },
      { name: 'P-V-103温度(摄氏度)' },
      { name: 'P-V-103水液位(%)' },
      { name: 'P-V-103油液位(%)' },
      { name: 'P-V-105液位（%)' },
      { name: '工厂风罐压力(kPa)' },
      { name: '仪表风罐压力(kPa)' },
      { name: '淡水缓冲罐压力（kpa）' },
      { name: 'P-K-101进口压力(kPa)' },
      { name: 'P-K-101,1#,2#气缸温度(℃)' },
      { name: '' },
      { name: 'PUQ海管出口压力(kPa)' },
      { name: '射流泵出口压力（kPa）' },
      { name: '燃气海管上岸压力(kPa)' },
      { name: 'E-P-101进出口压力(kPa)' },
      { name: '' },
      { name: 'P-V-106液位(%)' },
      { name: '粗过滤器压力（kpa）' },
      { name: 'P-V-109罐压力' },
      { name: 'P-V-109罐液位（cm）' },
      { name: 'P-V-110罐压力' },
      { name: 'P-V-110罐液位（cm）' },
      { name: 'P-V-111罐压力' },
      { name: 'P-V-111罐液位（cm）' },
      { name: 'P-V-201罐压力（kpa）' },
      { name: 'P-V-101压力（kpa）' },
      { name: 'P-V-101液位（%）' },
      { name: '旧水力旋流器出口压力(kPa)' },
      { name: '新水力旋流器出口压力(kPa)' },
    ]);

    const dataTable = ref(null);

    const exportToExcel = () => {
      try {
        // 创建工作簿
        const wb = XLSX.utils.book_new();
        
        // 准备数据
        const data = [];
        
        // 添加标题行（合并单元格）
        data.push(['中底层重要数据巡检记录表', '', '', '', '', '', '']);
        
        // 添加日期行
        data.push(['', '', '', '', 'DATE:', '', '']);
        
        // 添加表头行
        data.push(['设备/时间', '08:00:00', '10:00:00', '12:00:00', '14:00:00', '16:00:00', '18:00:00']);
        
        // 添加数据行
        tableData.value.forEach(row => {
          data.push([row.name, '', '', '', '', '', '']);
        });
        
        // 创建工作表
        const ws = XLSX.utils.aoa_to_sheet(data);
        
        // 设置列宽
        const colWidths = [
          { wch: 35 }, // 第一列宽一些，容纳设备名称
          { wch: 12 }, { wch: 12 }, { wch: 12 }, 
          { wch: 12 }, { wch: 12 }, { wch: 12 }
        ];
        ws['!cols'] = colWidths;
        
        // 合并单元格
        ws['!merges'] = [
          // 合并标题行
          { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } },
        ];
        
        // 添加工作表到工作簿
        XLSX.utils.book_append_sheet(wb, ws, '巡检记录表');
        
        // 导出Excel文件
        XLSX.writeFile(wb, '中底层重要数据巡检记录表.xlsx');
        
        console.log('Excel文件导出成功');
      } catch (error) {
        console.error('导出Excel时出错:', error);
        alert('导出Excel时出错，请重试');
      }
    };

    return {
      tableData,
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

.data-table tr:hover {
  background-color: #f9f9f9;
}

.diagonal-cell {
  position: relative;
  min-width: 120px;
  height: 60px;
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

.diagonal-cell::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    to top right,
    transparent 49%,
    black 49%,
    black 51%,
    transparent 51%
  );
  pointer-events: none;
}

.top-left {
  position: absolute;
  bottom: 5px;
  left: 5px;
}

.bottom-right {
  position: absolute;
  top: 5px;
  right: 5px;
}
</style>

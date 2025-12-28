<template>
  <div class="table-container">
    <div class="table-header">
      <h2>PUQ生产报表</h2>
      <button @click="exportToExcel" class="export-btn">下载报表</button>
    </div>
    <table ref="dataTable" class="data-table">
      <thead>
        <tr>
          <th colspan="21">PUQ C.C.R 生产报表</th>
        </tr>
        <tr>
          <td colspan="3">生产井数据</td>
          <td v-for="n in 14" :key="n"></td>
          <td colspan="4">日期：</td>
        </tr>
        <tr>
          <td colspan="3">井号</td>
          <td v-for="well in wellHeaders" :key="well" colspan="1">{{ well }}</td>
        </tr>
      </thead>
      <tbody>
        <template v-for="(row, index) in tableData" :key="index">
          <!-- 井口压力 - 参数和单位都占据两行一列 -->
          <tr v-if="row.parameter === '井口压力'">
            <td rowspan="2" class="parameter-name">{{ row.parameter }}</td>
            <td rowspan="2" class="parameter-unit">{{ row.unit }}</td>
            <td>{{ row.time }}</td>
            <td v-for="n in 18" :key="n"></td>
          </tr>
          <tr v-if="row.parameter === '井口压力'">
            <td>{{ row.time2 }}</td>
            <td v-for="n in 18" :key="n"></td>
          </tr>
          
          <!-- 井口温度 - 参数和单位都占据两行一列 -->
          <tr v-if="row.parameter === '井口温度'">
            <td rowspan="2" class="parameter-name">{{ row.parameter }}</td>
            <td rowspan="2" class="parameter-unit">{{ row.unit }}</td>
            <td>{{ row.time }}</td>
            <td v-for="n in 18" :key="n"></td>
          </tr>
          <tr v-if="row.parameter === '井口温度'">
            <td>{{ row.time2 }}</td>
            <td v-for="n in 18" :key="n"></td>
          </tr>
          
          <!-- 电潜泵电压 - 参数和单位都占据两行一列 -->
          <tr v-if="row.parameter === '电潜泵电压'">
            <td rowspan="2" class="parameter-name">{{ row.parameter }}</td>
            <td rowspan="2" class="parameter-unit">{{ row.unit }}</td>
            <td>{{ row.time }}</td>
            <td v-for="n in 18" :key="n"></td>
          </tr>
          <tr v-if="row.parameter === '电潜泵电压'">
            <td>{{ row.time2 }}</td>
            <td v-for="n in 18" :key="n"></td>
          </tr>
          
          <!-- 电潜泵电流 - 参数和单位都占据两行一列 -->
          <tr v-if="row.parameter === '电潜泵电流'">
            <td rowspan="2" class="parameter-name">{{ row.parameter }}</td>
            <td rowspan="2" class="parameter-unit">{{ row.unit }}</td>
            <td>{{ row.time }}</td>
            <td v-for="n in 18" :key="n"></td>
          </tr>
          <tr v-if="row.parameter === '电潜泵电流'">
            <td>{{ row.time2 }}</td>
            <td v-for="n in 18" :key="n"></td>
          </tr>
          
          <!-- 单行数据（参数和单位不跨行） -->
          <tr v-else-if="row.parameter && !row.hasTwoRows">
            <td class="parameter-name">{{ row.parameter }}</td>
            <td class="parameter-unit">{{ row.unit }}</td>
            <td>{{ row.time }}</td>
            <td v-for="n in 18" :key="n"></td>
          </tr>
          
          <!-- 章节标题 -->
          <tr v-else-if="row.isSection">
            <td :colspan="18" class="section-title">{{ row.title }}</td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>

<script>
import { ref } from 'vue';
import * as XLSX from 'xlsx';

export default {
  setup() {
    const wellHeaders = ref([
      'A2', 'A3', 'A4', 'A5', 'A6c', 'A7', 'A8', 'A9', 'A10', 'A11bc', 
      'A12b', 'A13', 'A14', 'A15', 'A16d', 'A17', 'A21', 'A22'
    ]);

    const tableData = ref([
      { 
        parameter: '井口压力', 
        unit: 'Mpa', 
        time: '06:00',
        time2: '18:00',
        hasTwoRows: true 
      },
      { 
        parameter: '井口温度', 
        unit: 'OC', 
        time: '06:00',
        time2: '18:00',
        hasTwoRows: true 
      },
      { 
        parameter: '电潜泵电压', 
        unit: 'V', 
        time: '06:00',
        time2: '18:00',
        hasTwoRows: true 
      },
      { 
        parameter: '电潜泵电流', 
        unit: 'A', 
        time: '06:00',
        time2: '18:00',
        hasTwoRows: true 
      },
      { parameter: '井底流压', unit: 'Mpa', time: '18:00' },
      { parameter: '电机频率', unit: 'HZ', time: '18:00' },
      { parameter: '电机温度', unit: '℃', time: '18:00' },
      { parameter: '套压', unit: 'Mpa', time: '18:00' }
    ]);

    const dataTable = ref(null);

    const exportToExcel = () => {
      try {
        // 创建工作簿
        const wb = XLSX.utils.book_new();
        
        // 准备数据
        const data = [];
        
        // 添加标题行
        const titleRow = ['PUQ C.C.R 生产报表'];
        for (let i = 1; i < 39; i++) titleRow.push('');
        data.push(titleRow);
        
        // 添加生产井数据行
        const productionRow = ['生产井数据', '', ''];
        for (let i = 0; i < 35; i++) productionRow.push('');
        productionRow.push('日期：', '');
        data.push(productionRow);
        
        // 添加井号行
        const wellRow = ['井号', '', ''];
        wellHeaders.value.forEach(well => {
          wellRow.push(well);
          wellRow.push('');
        });
        data.push(wellRow);
        
        // 添加数据行
        tableData.value.forEach(item => {
          if (item.isSection) {
            // 章节标题行
            const sectionRow = [item.title];
            for (let i = 1; i < 39; i++) sectionRow.push('');
            data.push(sectionRow);
          } else if (item.hasTwoRows) {
            // 两行数据（如井口压力）- 参数和单位跨两行
            const row1 = [item.parameter, item.unit, item.time];
            for (let i = 0; i < 35; i++) row1.push('');
            data.push(row1);
            
            const row2 = ['', '', item.time2];
            for (let i = 0; i < 35; i++) row2.push('');
            data.push(row2);
          } else {
            // 单行数据
            const paramRow = [item.parameter, item.unit, item.time];
            for (let i = 0; i < 35; i++) paramRow.push('');
            data.push(paramRow);
          }
        });
        
        // 创建工作表
        const ws = XLSX.utils.aoa_to_sheet(data);
        
        // 设置列宽
        const colWidths = [
          { wch: 15 }, { wch: 8 }, { wch: 8 } // 前3列
        ];
        // 为每个井号设置2列（井号和空列）
        for (let i = 0; i < 36; i++) {
          colWidths.push({ wch: 6 });
        }
        ws['!cols'] = colWidths;
        
        // 合并单元格
        ws['!merges'] = [
          // 标题行合并
          { s: { r: 0, c: 0 }, e: { r: 0, c: 38 } },
          // 生产井数据行合并
          { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } },
          { s: { r: 1, c: 37 }, e: { r: 1, c: 38 } },
        ];
        
        // 添加井号的合并
        wellHeaders.value.forEach((well, index) => {
          ws['!merges'].push({ s: { r: 2, c: 3 + index * 2 }, e: { r: 2, c: 3 + index * 2 + 1 } });
        });
        
        // 添加两行数据的合并（参数和单位跨两行）
        let currentRow = 3;
        tableData.value.forEach(item => {
          if (item.isSection) {
            ws['!merges'].push({ s: { r: currentRow, c: 0 }, e: { r: currentRow, c: 38 } });
            currentRow++;
          } else if (item.hasTwoRows) {
            // 合并参数名称单元格（跨两行）
            ws['!merges'].push({ s: { r: currentRow, c: 0 }, e: { r: currentRow + 1, c: 0 } });
            // 合并单位单元格（跨两行）
            ws['!merges'].push({ s: { r: currentRow, c: 1 }, e: { r: currentRow + 1, c: 1 } });
            currentRow += 2;
          } else {
            currentRow++;
          }
        });
        
        // 添加工作表到工作簿
        XLSX.utils.book_append_sheet(wb, ws, 'PUQ生产报表');
        
        // 导出Excel文件
        XLSX.writeFile(wb, 'PUQ生产报表.xlsx');
        
        console.log('Excel文件导出成功');
      } catch (error) {
        console.error('导出Excel时出错:', error);
        alert('导出Excel时出错，请重试');
      }
    };

    return {
      wellHeaders,
      tableData,
      dataTable,
      exportToExcel,
    };
  },
};
</script>

<style scoped>
/* 参数名称样式 - 水平排列 */
.parameter-name {
  text-align: center;
  vertical-align: middle;
  font-weight: bold;
  background-color: #f8f9fa;
}

/* 单位样式 - 水平排列 */
.parameter-unit {
  text-align: center;
  vertical-align: middle;
  background-color: #f1f3f4;
}

/* 其他样式保持不变 */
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
  font-size: 11px;
}

.data-table th,
.data-table td {
  border: 1px solid #bdc3c7;
  padding: 6px 3px;
  text-align: center;
  vertical-align: middle;
  height: 30px;
}

.data-table th {
  background-color: #ecf0f1;
  font-weight: bold;
}

.data-table tr:nth-child(even) {
  background-color: #f9f9f9;
}

.data-table tr:hover {
  background-color: #f1f1f1;
}

.section-title {
  font-weight: bold;
  background-color: #e8f4f8;
  text-align: left;
  padding: 8px;
}

.data-table thead tr:first-child th {
  background-color: #2c3e50;
  color: white;
  font-size: 14px;
  padding: 10px 6px;
}

.data-table thead tr:nth-child(2) td {
  background-color: #d4e6f1;
  font-weight: bold;
  text-align: left;
}

.data-table thead tr:nth-child(3) td {
  background-color: #e8f4f8;
  font-weight: bold;
}

@media (max-width: 1200px) {
  .table-container {
    margin: 10px;
  }
  
  .data-table {
    font-size: 10px;
  }
  
  .data-table th,
  .data-table td {
    padding: 4px 2px;
  }
}
</style>

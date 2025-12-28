<template>
  <div class="gas-monitor">
    <div class="gas-header">
      <div class="concentration-row">
        <span class="concentration-label">CH<sub>4</sub>浓度</span>
        <span class="concentration-label">SO<sub>2</sub>浓度</span>
        <span class="concentration-label">H<sub>2</sub>S浓度</span>
      </div>
      <div class="value-row">
        <span class="concentration-value">
          <span class="hou">{{ currentConcentrations.CH4 }}</span>
          <span class="unit">%LEL</span>
        </span>
        <span class="concentration-value">
          <span class="hou">{{ currentConcentrations.SO2 }}</span>
          <span class="unit">%LEL</span>
        </span>
        <span class="concentration-value">
          <span class="hou">{{ currentConcentrations.H2S }}</span>
          <span class="unit">%LEL</span>
        </span>
      </div>
    </div>
    <div class="gas-content">
      <div ref="gasChart" class="gas-chart"></div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import * as echarts from 'echarts';
import { ElMessage } from 'element-plus';

export default {
  name: 'GasMonitor',
  setup() {
    const gasChart = ref(null);
    let chartInstance = null;
    let timer = null;

    const currentConcentrations = ref({
      CH4: '0.00',
      SO2: '0.00',
      H2S: '0.00'
    });
    
    const selectedGas = ref('CH4');
    const warningLevels = ref({
      CH4: '10.00',
      SO2: '8.00',
      H2S: '6.00'
    });

    const baseData = {
      CH4: 5,
      SO2: 4,
      H2S: 3
    };

    const getRandomData = (base) => {
      return Math.round((base + Math.random() * 6 - 3) * 100) / 100;
    };

    const updateWarningLines = () => {
      const newValue = parseFloat(warningLevels.value[selectedGas.value]);
      if (isNaN(newValue)) {
        ElMessage({
          message: '请输入有效的数值',
          type: 'warning',
          duration: 2000
        });
      }
    };

    const updateChartData = () => {
      const now = new Date();
      const time = now.toTimeString().split(' ')[0];
      
      if (chartInstance) {
        const option = chartInstance.getOption();
        const maxDataPoints = 20;
        
        const newValues = {
          CH4: getRandomData(baseData.CH4),
          SO2: getRandomData(baseData.SO2),
          H2S: getRandomData(baseData.H2S)
        };

        Object.keys(newValues).forEach(gas => {
          currentConcentrations.value[gas] = newValues[gas].toFixed(2);
          if (newValues[gas] > parseFloat(warningLevels.value[gas])) {
            ElMessage({
              message: `警告：${gas}气体浓度已超出警戒值`,
              type: 'error',
              duration: 3000
            });
          }
        });

        // 更新时间轴
        const times = [...option.xAxis[0].data];
        times.shift();
        times.push(time);

        // 更新数据系列
        const newSeries = option.series.map((series, index) => {
          const gas = ['CH4', 'SO2', 'H2S'][index];
          const data = [...series.data];
          if (data.length >= maxDataPoints) {
            data.shift();
          }
          data.push(newValues[gas]);
          return {
            ...series,
            data: data
          };
        });

        chartInstance.setOption({
          xAxis: {
            data: times
          },
          series: newSeries
        });
      }
    };

    const initGasChart = () => {
      if (!gasChart.value) return;
      
      chartInstance = echarts.init(gasChart.value);
      
      const initialTime = new Date();
      const times = Array.from({length: 20}, (_, i) => {
        const time = new Date(initialTime - (19 - i) * 1000);
        return time.toTimeString().split(' ')[0];
      });

      const option = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['CH4浓度', 'SO2浓度', 'H2S浓度'],
          textStyle: {
            color: '#00ffff',
            fontSize: 12
          },
          itemWidth: 15,
          itemHeight: 10,
          top: '0px',
          right: '4%',
          orient: 'horizontal'
        },
        grid: {
          top: '10%',
          left: '2%',
          right: '4%',
          bottom: '2%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: times,
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed',
              color: 'rgba(0,255,255,0.1)'
            }
          },
          axisLabel: {
            show: true,
            color: '#00ffff',
            interval: 4,
            fontSize: 10
          }
        },
        yAxis: {
          type: 'value',
          name: '%LEL',
          nameTextStyle: {
            fontSize: 10
          },
          nameGap: 10,
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed',
              color: 'rgba(0,255,255,0.1)'
            }
          },
          axisLabel: {
            color: '#00ffff',
            fontSize: 10
          }
        },
        series: [
          {
            name: 'CH4浓度',
            type: 'line',
            smooth: true,
            data: Array(20).fill(baseData.CH4),
            lineStyle: { color: '#00ffff', width: 2 }
          },
          {
            name: 'SO2浓度',
            type: 'line',
            smooth: true,
            data: Array(20).fill(baseData.SO2),
            lineStyle: { color: '#ff9900', width: 2 }
          },
          {
            name: 'H2S浓度',
            type: 'line',
            smooth: true,
            data: Array(20).fill(baseData.H2S),
            lineStyle: { color: '#ff3366', width: 2 }
          }
        ]
      };
      
      chartInstance.setOption(option);
      
      // 添加窗口大小变化的监听
      window.addEventListener('resize', () => {
        chartInstance && chartInstance.resize();
      });
    };

    onMounted(() => {
      initGasChart();
      timer = setInterval(updateChartData, 1000);
    });

    onBeforeUnmount(() => {
      if (timer) clearInterval(timer);
      if (chartInstance) chartInstance.dispose();
    });

    return {
      gasChart,
      currentConcentrations,
      selectedGas,
      warningLevels,
      updateWarningLines
    };
  }
}
</script>

<style scoped>
.gas-monitor {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.gas-header {
  padding: 0px 0 5px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.concentration-row {
  display: flex;
  justify-content: space-around;
  font-size: 14px;
}

.concentration-label {
  color: rgb(68, 71, 56);
  font-weight: 800;
  width: 80px;
  text-align: center;
}

.concentration-label sub {
  font-weight: 800;
  font-size: 10px;
}

.value-row {
  display: flex;
  justify-content: space-around;
  font-size: 14px;
  margin-top: -10px;
}

.concentration-value {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 80px;
}

.hou {
  color: #0066cc;
  font-weight: bold;
  font-size: 16px;
  min-width: 45px;
  text-align: right;
}

.unit {
  color: rgb(68, 71, 56);
  font-weight: bold;
  font-size: 12px;
}

.warning-line {
  margin: 5px 0;
}

.warning-inputs {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-right: 10px;
}

.gas-content {
  flex: 1;
  min-height: 0;
  padding: 10px;
}

.gas-chart {
  width: 100%;
  height: 100%;
}

:deep(.el-select .el-input__wrapper) {
  background-color: transparent;
  box-shadow: 0 0 0 1px rgba(0, 255, 255, 0.3);
}

:deep(.el-input .el-input__wrapper) {
  background-color: transparent;
  box-shadow: 0 0 0 1px rgba(0, 255, 255, 0.3);
}

:deep(.el-input__inner) {
  color: #00ffff;
}

:deep(.el-select-dropdown__item) {
  color: #00ffff;
}

:deep(.el-select-dropdown__item.selected) {
  color: #00ffff;
  font-weight: bold;
}
</style> 
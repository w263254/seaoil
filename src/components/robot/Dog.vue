<template>
  <div class="monitor-system" :style="{ backgroundImage: `url(${require('@/assets/img/bg.png')}),url(${require('@/assets/img/add_Bg_style4.png')})` }">
    <div class="content-wrapper">
      <!-- 左侧面板 -->
      <div class="left-panel">
        <!-- 异常处理 -->
        <div class="panel-box">
          <h2>异常处理</h2>
          <div class="status-grid">
            <div class="status-item">
              <div class="status-label">总异常数</div>
              <div class="number">{{ exceptionData.total }}</div>
              <div class="trend" :class="{ up: exceptionData.trends.total.up }">
                环比 {{ exceptionData.trends.total.value }}%{{ exceptionData.trends.total.up ? '↑' : '↓' }}
              </div>
            </div>
            <div class="status-item">
              <div class="status-label">已处理</div>
              <div class="number">{{ exceptionData.handled }}</div>
              <div class="trend" :class="{ up: exceptionData.trends.handled.up }">
                环比 {{ exceptionData.trends.handled.value }}%{{ exceptionData.trends.handled.up ? '↑' : '↓' }}
              </div>
            </div>
            <div class="status-item">
              <div class="status-label">处理中</div>
              <div class="number">{{ exceptionData.handling }}</div>
              <div class="trend" :class="{ up: exceptionData.trends.handling.up }">
                环比 {{ exceptionData.trends.handling.value }}%{{ exceptionData.trends.handling.up ? '↑' : '↓' }}
              </div>
            </div>
            <div class="status-item">
              <div class="status-label">逾期</div>
              <div class="number">{{ exceptionData.overdue }}</div>
              <div class="trend" :class="{ up: exceptionData.trends.overdue.up }">
                环比 {{ exceptionData.trends.overdue.value }}%{{ exceptionData.trends.overdue.up ? '↑' : '↓' }}
              </div>
            </div>
          </div>
        </div>

        <!-- 巡检计划 (原运行状态) -->
        <div class="panel-box">
          <h2>运行状态</h2>
          <div class="plan-content">
            <div class="plan-row">
              <span class="label">当前状态：</span>
              <span class="status">空闲</span>
            </div>
            <div class="plan-row">
              <span class="label">巡检计划：</span>
              <el-select v-model="selectedPlan" placeholder="请选择巡检计划">
                <el-option label="巡检计划一" value="1" />
                <el-option label="巡检计划二" value="2" />
                <el-option label="巡检计划三" value="3" />
              </el-select>
            </div>
            <div class="plan-row">
              <span class="label">巡检频率：</span>
              <el-select v-model="selectedFrequency" placeholder="请选择巡检频率">
                <el-option label="每小时" value="1h" />
                <el-option label="每两小时" value="2h" />
                <el-option label="每四小时" value="4h" />
                <el-option label="每天" value="1d" />
              </el-select>
            </div>
            <div class="button-row">
              <el-button class="execute-btn">执行计划</el-button>
              <el-button class="cancel-btn">取消计划</el-button>
            </div>
          </div>
        </div>

        <!-- 雷达地图 -->
        <div class="panel-box">
          <h2>雷达地图</h2>
          <div class="radar-map">
            <img src="@/assets/img/222.png" alt="radar" class="radar-image" />
          </div>
        </div>
      </div>

      <!-- 中央视频区域 -->
      <div class="center-panel">
        <div class="video-box panel-box">
          <h2>云台画面</h2>
          <div class="video-content">
            <div class="black-screen">黑幕显示</div>
          </div>
        </div>
        
        <!-- 控制面板 -->
        <div class="control-panel panel-box">
          <h2>控制面板</h2>
          <div class="control-content">
            <ControlPanel />
          </div>
        </div>
      </div>

      <!-- 右侧面板 -->
      <div class="right-panel">
        <!-- 仪表检测 -->
        <div class="panel-box instrument-panel">
          <h2>仪表检测</h2>
          <div class="instrument-container">
            <InstrumentTable />
          </div>
        </div>

        <!-- 声音故障监测 -->
        <div class="panel-box">
          <h2>声音监测</h2>
          <div class="sound-monitor">
            <div class="sound-chart" ref="soundChartRef"></div>
          </div>
        </div>

        <!-- 气体检测 -->
        <div class="panel-box gas-panel">
          <h2>气体检测</h2>
          <div class="gas-monitor-container">
            <GasMonitor />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue';
import GasMonitor from './GasMonitor.vue';
import InstrumentTable from './InstrumentTable.vue';
import ControlPanel from './ControlPanel.vue';
import * as echarts from 'echarts';

export default {
  name: 'DogPage',
  components: {
    GasMonitor,
    InstrumentTable,
    ControlPanel
  },
  setup() {
    const videoRef = ref(null);
    let timer = null;
    const selectedPlan = ref('');
    const selectedFrequency = ref('');

    // 异常数据的响应式引用
    const exceptionData = ref({
      total: 14,
      handled: 10,
      handling: 3,
      overdue: 1,
      trends: {
        total: { value: 2, up: true },
        handled: { value: 3, up: false },
        handling: { value: 3, up: false },
        overdue: { value: 3, up: false }
      }
    });

    // 更新异常数据的函数
    const updateExceptionData = () => {
      exceptionData.value = {
        total: Math.floor(Math.random() * 20) + 10,
        handled: Math.floor(Math.random() * 15) + 5,
        handling: Math.floor(Math.random() * 5) + 1,
        overdue: Math.floor(Math.random() * 3),
        trends: {
          total: { value: Math.floor(Math.random() * 5) + 1, up: Math.random() > 0.5 },
          handled: { value: Math.floor(Math.random() * 5) + 1, up: Math.random() > 0.5 },
          handling: { value: Math.floor(Math.random() * 5) + 1, up: Math.random() > 0.5 },
          overdue: { value: Math.floor(Math.random() * 5) + 1, up: Math.random() > 0.5 }
        }
      };
    };

    // 添加声音检测相关的响应式数据
    const soundLevel = ref(45);
    const soundThreshold = ref(85);
    
    // 计算声音状态
    const soundStatus = computed(() => {
      if (soundLevel.value > soundThreshold.value) {
        return { text: '异常', class: 'status-warning' };
      }
      return { text: '正常', class: 'status-normal' };
    });

    const soundChartRef = ref(null);
    let soundChart = null;
    const soundData = ref([]);
    const timeData = ref([]);
    
    // 初始化数据
    const initSoundData = () => {
      const now = new Date();
      let baseValue = 45;  // 初始基准值
      
      for (let i = 0; i < 100; i++) {
        timeData.value.push(new Date(now - (99 - i) * 1000));
        
        // 生成初始数据
        const variation = (Math.random() * 1.2 - 0.6);  // 与更新时相同的波动
        baseValue = Math.max(30, Math.min(75, baseValue + variation));
        soundData.value.push(baseValue);
      }
    };

    // 更新图表选项
    const updateSoundChart = () => {
      if (!soundChart) return;
      
      const option = {
        grid: {
          top: 25,
          left: 10,
          right: 10,
          bottom: 10,
          containLabel: true
        },
        tooltip: {
          trigger: 'axis',
          formatter: function(params) {
            const time = new Date(params[0].value[0]).toLocaleTimeString();
            return `${time}<br/>声音: ${params[0].value[1]} dB`;
          }
        },
        xAxis: {
          type: 'time',
          splitLine: {
            show: false
          },
          axisLabel: {
            color: '#fff',
            fontSize: 10
          }
        },
        yAxis: {
          type: 'value',
          name: 'dB',
          nameTextStyle: {
            color: '#fff',
            fontSize: 10
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.1)'
            }
          },
          axisLabel: {
            color: '#fff',
            fontSize: 10,
            padding: [0, 5]
          }
        },
        series: [{
          name: '声音',
          type: 'line',
          showSymbol: false,
          data: soundData.value.map((value, index) => [timeData.value[index], value]),
          lineStyle: {
            color: '#00ffff',
            width: 2
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
              offset: 0,
              color: 'rgba(0,255,255,0.3)'
            }, {
              offset: 1,
              color: 'rgba(0,255,255,0)'
            }])
          },
          markLine: {
            silent: true,
            lineStyle: {
              color: '#F56C6C',
              type: 'dashed'
            },
            data: [{
              yAxis: soundThreshold.value,
              label: {
                formatter: '阈值线',
                color: '#fff',
                position: 'insideEndTop'
              }
            }]
          }
        }]
      };
      
      soundChart.setOption(option);
    };

    // 更新数据
    const updateData = () => {
      const now = new Date();
      
      // 移除第一个数据点
      timeData.value.shift();
      soundData.value.shift();
      
      // 添加新的数据点
      timeData.value.push(now);
      
      // 获取上一个值
      const lastValue = soundData.value[soundData.value.length - 1] || 45;
      
      // 波动事件概率（1%概率）
      if (Math.random() < 0.01) {
        // 波动时产生较大变化
        const targetValue = Math.floor(Math.random() * 35) + 35;  // 35-70范围内的目标值
        soundLevel.value = lastValue + (targetValue - lastValue) * 0.3;  // 渐进式变化，每次变化差值的30%
      } else {
        // 正常状态下的波动
        const variation = (Math.random() * 1.2 - 0.6);  // -0.6 到 0.6 之间的波动
        soundLevel.value = lastValue + variation;
      }
      
      // 确保值在合理范围内
      soundLevel.value = Math.max(30, Math.min(75, soundLevel.value));
      
      soundData.value.push(soundLevel.value);
      
      soundChart.setOption({
        series: [{
          data: soundData.value.map((value, index) => [timeData.value[index], value])
        }]
      });
    };

    onMounted(() => {
      // 视频播放器已移除，现在显示黑幕
      
      // 添加异常数据更新定时器
      timer = setInterval(updateExceptionData, 3000); // 每3秒更新一次
      
      setInterval(() => {
        soundLevel.value = Math.floor(Math.random() * 100) + 30; // 30-130 dB
      }, 2000);

      if (soundChartRef.value) {
        soundChart = echarts.init(soundChartRef.value);
        initSoundData();
        updateSoundChart();
        
        // 每秒更新数据
        setInterval(updateData, 1000);
      }
    });

    onBeforeUnmount(() => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (soundChart) {
        soundChart.dispose();
      }
    });

    return {
      videoRef,
      selectedPlan,
      selectedFrequency,
      exceptionData,
      soundLevel,
      soundThreshold,
      soundStatus,
      soundChartRef,
      updateSoundChart
    };
  }
}
</script>

<style scoped>
.monitor-system {
  background-repeat: repeat,no-repeat;
  width: 100%;
  min-height: 100vh;
  background-size: cover;
  padding: 0;
  box-sizing: border-box;
  color: #fff;
  font-family: "Microsoft YaHei", "SimHei", "PingFang SC", "Heiti SC", sans-serif;
}

.content-wrapper {
  display: flex;
  gap: 15px;
  height: 100vh;
  padding: 10px;
  box-sizing: border-box;
}

.left-panel, .right-panel {
  width: 450px;
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 10px;
}

.center-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  min-width: 600px;
}

.panel-box {
  background: url('../../assets/img/hdbj.png') no-repeat center center;
  background-size: 100% 100%;
  padding: 15px;
  border-radius: 4px;
  box-sizing: border-box;
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
}

/* 调整各个面板的flex比例 */
.left-panel .panel-box:first-child,
.right-panel .panel-box:first-child {
  flex: 0.8;
}

.left-panel .panel-box:nth-child(2),
.right-panel .panel-box:nth-child(2) {
  flex: 1;
}

.left-panel .panel-box:last-child,
.right-panel .panel-box:last-child {
  flex: 1.2;
}

/* 视频区域和控制面板的flex比例 */
.video-box {
  flex: 2;
}

.control-panel {
  flex: 1;
}

/* 内容区域自适应 */
.video-content,
.control-content,
.instrument-container,
.sound-monitor,
.gas-monitor-container,
.radar-map {
  flex: 1;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

/* 移除固定高度 */
.instrument-panel,
.gas-panel {
  height: auto;
}

/* 确保所有内容都能正确显示 */
.status-grid,
.plan-content,
.radar-map,
.video-content,
.control-content,
.instrument-container,
.sound-monitor,
.gas-monitor-container {
  height: 100%;
  width: 100%;
}

/* 通用标题样式 */
.panel-box h2 {
  color: #00ffff;
  font-size: 18px;
  margin-bottom: 15px;
  padding-bottom: 10px;
  position: relative;
  font-family: "Microsoft YaHei";
  font-weight: bold;
}

/* 异常处理标题 */
.left-panel .panel-box:nth-child(1) h2 {
  padding-left: 5%;
  margin-top: -9px;
  font-size: 20px;
}

/* 运行状态标题 */
.left-panel .panel-box:nth-child(2) h2 {
  padding-left: 5%;
  margin-top: -9px;
  font-size: 20px;
}

/* 雷达地图标题 */
.left-panel .panel-box:nth-child(3) h2 {
  padding-left: 5%;
  margin-top: -7px;
  font-size: 20px;
}

/* 仪表检测标题 */
.right-panel .panel-box:nth-child(1) h2 {
  padding-left: 5%;
  margin-top: -7px;
  font-size: 20px;
  margin-bottom: 10px;  /* 减小标题底部间距 */
}

/* 声音监测标题 */
.right-panel .panel-box:nth-child(2) h2 {
  padding-left: 5%;
  margin-top: -8px;
  font-size: 20px;
}

/* 气体检测标题 */
.right-panel .panel-box:nth-child(3) h2 {
  padding-left: 5%;
  margin-top: -4px;
  font-size: 20px;
}

/* 云台画面标题 */
.video-box h2 {
  padding-left: 45%;
  margin-top: 5px;
  font-size: 25px;
}

/* 控制面板标题 */
.control-panel h2 {
  padding-left: 45%;
  margin-top: -10px;
  font-size: 25px;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.status-item {
  background: rgba(0,0,0,0.3);
  padding: 15px;
  border-radius: 5px;
  text-align: center;
}

.number {
  font-size: 24px;
  color: #00ffff;
  margin: 10px 0;
}

.trend {
  font-size: 12px;
}

.trend.up {
  color: #ff4d4f;  /* 上升趋势显示红色 */
}

.trend:not(.up) {
  color: #52c41a;  /* 下降趋势显示绿色 */
}

.direction-pad {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 5px;
  margin: 20px;
}

.dir-btn, .cam-btn {
  width: 40px;
  height: 40px;
  background: rgba(0,255,255,0.1);
  border: 1px solid rgba(0,255,255,0.3);
  color: #fff;
  border-radius: 5px;
  cursor: pointer;
}

.gauges {
  display: flex;
  justify-content: space-around;
  margin: 20px 0;
}

.gauge {
  text-align: center;
}

.gauge-label {
  color: #00ffff;
  margin-bottom: 5px;
}

.meter-content, .gas-content {

}

.meter-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.gas-indicators {
  display: flex;
  justify-content: space-around;
  margin-top: 10px;
}

.gas-type {
  color: #00ffff;
  padding: 5px 10px;
  background: rgba(0,0,0,0.3);
  border-radius: 3px;
}

.right-panel {
  right: -10px;  /* 移除这个属性 */
}

/* 左侧面板的三个模块使用 pumiddbott.png */
.left-panel .panel-box {
  background: url('../../assets/img/pumiddbott.png') no-repeat center center;
  background-size: 100% 100%;
}

/* 右侧面板的三个模块使用 pumiddbott.png */
.right-panel .panel-box {
  background: url('../../assets/img/pumiddbott.png') no-repeat center center;
  background-size: 100% 100%;
}

/* 确保控制面板保持使用 purightmidd.png */
.control-panel.panel-box {
  background: url('../../assets/img/purightmidd.png') no-repeat center center;
  background-size: 100% 100%;
}

.video-content {
  width: 100%;
  height: 450px;  /* 增加视频高度 */
  background: #000;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto;
}

.black-screen {
  width: 100%;
  height: 100%;
  background-color: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 18px;
  font-weight: bold;
  border-radius: 4px;
}

.video-box {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.gas-content {
  height: calc(100% - 80px);
  padding: 10px;
}

.gas-chart {
  width: 100%;
  height: 100%;
}

.gas-header {
  margin: 10px 0;
  text-align: center;
}

.warning-line {
  margin: 10px;
  text-align: right;
}

.qian {
  color: rgb(68, 71, 56);
  font-weight: bold;
  margin-left: 10px;
}

.hou {
  color: blue;
  font-weight: bold;
}

.redColor {
  color: red;
  margin-right: 10px;
}

.gas-header {
  margin: 10px 0;
  text-align: center;
}

.concentration-row {
  display: flex;
  justify-content: space-around;
  margin-top: 0;
}

.warning-line {
  margin: 10px;
  text-align: right;
}

.warning-title {
  font-size: 16px;
  color: #00ffff;
  margin-bottom: 10px;
}

.warning-inputs {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  align-items: center;
}

.warning-select {
  width: 120px;
}

.warning-input-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 覆盖 element-plus 默认样式 */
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

:deep(.el-button) {
  background-color: transparent;
  border-color: #00ffff;
  color: #00ffff;
}

:deep(.el-button:hover) {
  background-color: rgba(0, 255, 255, 0.1);
  border-color: #00ffff;
  color: #00ffff;
}

.gas-monitor-container {
  height: calc(100% - 40px); /* 减去标题高度 */
  width: 100%;
}

.panel-box {
  height: 100%;
  width: 100%;
  /* 保留面板的背景和边框样式 */
}

.gas-panel {
  height: 400px;
}

.instrument-panel {
  height: 280px;
  margin-top: 0px;
  padding: 10px;  /* 减小内边距 */
}

.instrument-container {
  height: calc(100% - 30px);
  width: 100%;
  overflow: hidden;
  padding: 1;  /* 移除内边距 */
}

h2 {
  /* ... 现有样式 ... */
}

.control-content {
  height: calc(100% - 30px);
  width: 100%;
}

.radar-map {
  width: 100%;
  height: calc(100% - 30px);  /* 减去标题高度 */
  display: flex;
  justify-content: center;
  align-items: center;
}

.radar-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.plan-content {
  padding: 15px;
  color: #fff;
}

.plan-row {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.label {
  width: 90px;
  color: #00ffff;
}

.status {
  color: #fff;
}

:deep(.el-select) {
  width: 200px;
}

:deep(.el-select .el-input__wrapper) {
  background-color: transparent;
  box-shadow: 0 0 0 1px rgba(0, 255, 255, 0.3);
}

:deep(.el-select .el-input__inner) {
  color: #fff;
}

.button-row {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
}

.execute-btn {
  background-color: #67C23A;
  border: none;
  color: #fff;
}

.execute-btn:hover {
  background-color: #85ce61;
}

.cancel-btn {
  background-color: #909399;
  border: none;
  color: #fff;
}

.cancel-btn:hover {
  background-color: #a6a9ad;
}

:deep(.el-select-dropdown__item) {
  color: #606266;
}

:deep(.el-select-dropdown__item.selected) {
  color: #00ffff;
}

.sound-monitor {
  height: calc(100% - 30px);
  display: flex;
  flex-direction: column;
}

.sound-chart {
  width: 100%;
  height: 100%;
}

.threshold-settings {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 10px;
  gap: 10px;
}

.threshold-label {
  color: #00ffff;
}

.unit {
  color: #fff;
}
</style> 


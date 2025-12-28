<template>
  <div class="dashboard-gauges">
    <div class="gauge-container">
      <div ref="speedGauge" class="gauge-chart"></div>
      
      <div class="direction-buttons">
        <div class="button-row">
          <el-button class="dir-btn"><el-icon><TopLeft /></el-icon></el-button>
          <el-button class="dir-btn"><el-icon><Top /></el-icon></el-button>
          <el-button class="dir-btn"><el-icon><TopRight /></el-icon></el-button>
        </div>
        <div class="button-row">
          <el-button class="dir-btn"><el-icon><Back /></el-icon></el-button>
          <el-button class="dir-btn center-btn"><el-icon><Rank /></el-icon></el-button>
          <el-button class="dir-btn"><el-icon><Right /></el-icon></el-button>
        </div>
        <div class="button-row">
          <el-button class="dir-btn"><el-icon><BottomLeft /></el-icon></el-button>
          <el-button class="dir-btn"><el-icon><Bottom /></el-icon></el-button>
          <el-button class="dir-btn"><el-icon><BottomRight /></el-icon></el-button>
        </div>
      </div>

      <div ref="powerGauge" class="gauge-chart"></div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts/core'
import { TooltipComponent } from 'echarts/components'
import { GaugeChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
import { Back, Right, TopRight, TopLeft, BottomRight, BottomLeft, Top, Bottom, Rank } from '@element-plus/icons-vue'

echarts.use([TooltipComponent, GaugeChart, CanvasRenderer])

export default {
  name: 'DashboardGauges',
  components: {
    Back,
    Right,
    TopRight,
    TopLeft,
    BottomRight,
    BottomLeft,
    Top,
    Bottom,
    Rank
  },
  setup() {
    const speedGauge = ref(null)
    const powerGauge = ref(null)
    let speedChart = null
    let powerChart = null
    let timer = null

    const initCharts = async () => {
      await nextTick()
      
      if (!speedGauge.value || !powerGauge.value) return

      try {
        speedChart = echarts.init(speedGauge.value)
        powerChart = echarts.init(powerGauge.value)

        const speedOption = {
          series: [{
            name: '速度',
            type: 'gauge',
            min: 0,
            max: 10,
            radius: '100%',
            center: ['55%', '55%'],
            title: {
              show: true,
              offsetCenter: [0, '-30%'],
              color: '#00ffff',
              fontSize: 14
            },
            axisLine: {
              lineStyle: {
                width: 18,
                color: [
                  [0.3, '#67e0e3'],
                  [0.7, '#37a2da'],
                  [1, '#fd666d']
                ]
              }
            },
            pointer: {
              itemStyle: {
                color: 'auto'
              }
            },
            axisTick: {
              distance: -20,
              length: 6,
              lineStyle: {
                color: '#fff',
                width: 1
              }
            },
            splitLine: {
              distance: -20,
              length: 20,
              lineStyle: {
                color: '#fff',
                width: 2
              }
            },
            axisLabel: {
              color: '#00ffff',
              distance: 25,
              fontSize: 12
            },
            detail: {
              valueAnimation: true,
              formatter: '{value}m/s',
              color: '#00ffff',
              fontSize: 20,
              offsetCenter: [0, '70%']
            },
            data: [{
              value: 5,
              name: '速度'
            }]
          }]
        }

        const powerOption = {
          series: [{
            name: '电量',
            type: 'gauge',
            radius: '100%',
            center: ['45%', '55%'],
            progress: {
              show: true
            },
            detail: {
              valueAnimation: true,
              formatter: '{value}%',
              color: '#00ffff',
              fontSize: 20,
              offsetCenter: [0, '70%']
            },
            title: {
              show: true,
              offsetCenter: [0, '40%'],
              color: '#00ffff',
              fontSize: 14
            },
            data: [{
              value: 50,
              name: '电量'
            }]
          }]
        }

        speedChart.setOption(speedOption)
        powerChart.setOption(powerOption)

        timer = setInterval(() => {
          speedChart?.setOption({
            series: [{
              data: [{
                value: +(Math.random() * 10).toFixed(2),
                name: '速度'
              }]
            }]
          })
          powerChart?.setOption({
            series: [{
              data: [{
                value: +(Math.random() * 100).toFixed(2),
                name: '电量'
              }]
            }]
          })
        }, 2000)

      } catch (error) {
        console.error('Chart initialization error:', error)
      }
    }

    onMounted(() => {
      initCharts()
      window.addEventListener('resize', () => {
        speedChart?.resize()
        powerChart?.resize()
      })
    })

    onUnmounted(() => {
      if (timer) clearInterval(timer)
      window.removeEventListener('resize', () => {
        speedChart?.resize()
        powerChart?.resize()
      })
      speedChart?.dispose()
      powerChart?.dispose()
    })

    return {
      speedGauge,
      powerGauge
    }
  }
}
</script>

<style scoped>
.dashboard-gauges {
  width: 100%;
  height: 100%;
  background: transparent;
}

.gauge-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-around;
  align-items: center;
  background: transparent;
  padding: 0 0px;
}

.gauge-chart {
  width: 35%;
  height: 100%;
  background: transparent;
}

.direction-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0px;
  margin: 0 30px;
}

.button-row {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.dir-btn {
  width: 40px;
  height: 40px;
  padding: 8px;
  background: transparent;
  border: 1px solid #00ffff;
  color: #00ffff;
}

.dir-btn:hover {
  background: rgba(0, 255, 255, 0.1);
}

.center-space {
  width: 40px;
  height: 40px;
}

:deep(.el-icon) {
  font-size: 16px;
}

.center-btn {
  background: rgba(0, 255, 255, 0.1);
}

.center-btn:hover {
  background: rgba(0, 255, 255, 0.2);
}
</style> 
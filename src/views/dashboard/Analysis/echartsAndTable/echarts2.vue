<template>
    <div ref="chartRef">
    </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, ref } from 'vue';
import * as echarts from 'echarts';

export default defineComponent({
  setup() {
    const chartRef = ref<HTMLDivElement | null>(null);

    onMounted(() => {
      if (chartRef.value) {
        const chart = echarts.init(chartRef.value);
        const option = {
          title: {
              text: '在线设备状态',
              textStyle: { // 添加 textStyle 属性
                color: '#fff', // 设置标题颜色为白色
              },
              left: 'left'
            },
            grid: {
                    top: '10%',    // 调整上边距
                    bottom: '10%', // 调整下边距
                    left: '1%',   // 调整左边距
                    right: '5%'   // 调整右边距
                  },
          xAxis: {
            type: 'category',
            data: [],
          },
          yAxis: {
            type: 'value',
          },
          series: [
            {
              data: [],
              type: 'line',
            },
          ],
        };
        chart.setOption(option);
      }
    });

    return {
      chartRef,
    };
  },
});
</script>

<style scoped>
</style>

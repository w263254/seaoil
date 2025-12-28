<template>
    <div ref="chartRef">
    </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, ref,watchEffect } from 'vue';
import * as echarts from 'echarts';
  import { defHttp } from '/@/utils/http/axios';
  const arr = ref([]);
  const vals = ref([]);

export default defineComponent({
  setup() {
    const chartRef = ref<HTMLDivElement | null>(null);
    // 定义一个初始化方法
    const initializeData = async () => {
      try {
        const result = await defHttp.get({
          url: '/seaoil/seaoilStatistics/groupAlarmsByDevice',
          params: {},
        });
        arr.value = result.name;
        vals.value = result.value;
      } catch (error) {
        console.error('Error fetching data:', error); // 错误处理
      }
    };

    onMounted(() => {
      initializeData();
      
    });
    const init = (parms,valss) => {
      if (chartRef.value) {
        const chart = echarts.init(chartRef.value);
        const option = {
          // backgroundColor: "#001029",
          title: {
              text: '告警设备统计',
              textStyle: { // 添加 textStyle 属性
                color: '#fff', // 设置标题颜色为白色
              },
              left: 'left'
            },
            grid: {
                    top: '20%',    // 调整上边距
                    bottom: '15%', // 调整下边距
                    left: '10%',   // 调整左边距
                    right: '5%'   // 调整右边距
                  },
          xAxis: {
            type: 'category',
            data: parms,
            axisLabel: { // 添加 axisLabel 属性
              textStyle: { // 设置文字样式
                color: '#fff', // 设置文字颜色为白色
              },
            },
          },
          yAxis: {
            type: 'value',
          },
          series: [
            {
              data: valss,
              type: 'line',
      smooth: true
            },
          ],
        };
        chart.setOption(option);
      }
    };
  watchEffect(() => {
    init(arr.value,vals.value);
  });

    return {
      chartRef,
    };
  },
});
</script>

<style scoped>
</style>

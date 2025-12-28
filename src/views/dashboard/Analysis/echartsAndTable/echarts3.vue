<template>
    <div ref="chartRef"></div>
</template>

<script lang="ts" setup>
  import { onMounted, ref, Ref, watchEffect } from 'vue';
  import { useECharts } from '/@/hooks/web/useECharts';
  import { basicProps } from './props';
  import { useRootSetting } from '/@/hooks/setting/useRootSetting';
  import { defHttp } from '/@/utils/http/axios';
  const arr = ref([]);
  const vals = ref([]);
  
  // 定义一个初始化方法
  const initializeData = async () => {
    try {
      const result = await defHttp.get({
        url: '/seaoil/seaoilStatistics/groupAlarmsByType',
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

  defineProps({
    ...basicProps,
  });

  const chartRef = ref<HTMLDivElement | null>(null);
  const { setOptions } = useECharts(chartRef as Ref<HTMLDivElement>);
  const { getThemeColor } = useRootSetting();
  const init = (parms,valss) => {
    setOptions({
          title: {
              text: '告警类型统计',
              left: 'left'
            },
            // backgroundColor: "#001029",
      tooltip: {
        trigger: 'axis',
      },
      // grid: { left: '1%', right: '1%', top: '2  %', bottom: '0', containLabel: true },
      grid: {
              top: '20%',    // 调整上边距
              bottom: '10%', // 调整下边距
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
        splitNumber: 4,
      },
      series: [
        {
          data: valss,
          type: 'bar',
          barMaxWidth: 30,
          color: getThemeColor.value,
        },
      ],
    });
  };
  watchEffect(() => {
    init(arr.value,vals.value);
  });
</script>

<style scoped>

</style>

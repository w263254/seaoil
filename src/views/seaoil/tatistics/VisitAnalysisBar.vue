<template>
  <div ref="chartRef" :style="{ height, width }"></div>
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
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          lineStyle: {
            width: 1,
            color: getThemeColor.value,
          },
        },
      },
      grid: { left: '1%', right: '1%', top: '2  %', bottom: 0, containLabel: true },
      xAxis: {
        type: 'category',
        data: parms,
      },
      yAxis: {
        type: 'value',
        splitNumber: 4,
      },
      series: [
        {
          data: valss,
          type: 'bar',
          barMaxWidth: 80,
          color: getThemeColor.value,
        },
      ],
    });
  };
  watchEffect(() => {
    init(arr.value,vals.value);
  });
</script>

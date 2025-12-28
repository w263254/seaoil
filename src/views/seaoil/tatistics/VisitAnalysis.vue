<template>
  <div ref="chartRef" :style="{ height, width }"></div>
</template>
<script lang="ts" setup>
  import { onMounted, ref, Ref, watchEffect } from 'vue';
  import { useECharts } from '/@/hooks/web/useECharts';
  import { basicProps } from './props';
  import { useRootSetting } from '/@/hooks/setting/useRootSetting';
  import { defHttp } from '/@/utils/http/axios';
  defineProps({
    ...basicProps,
  });
  const chartRef = ref<HTMLDivElement | null>(null);
  const { setOptions } = useECharts(chartRef as Ref<HTMLDivElement>);

  const { getThemeColor } = useRootSetting();
  const arr = ref([]);
  const vals = ref([]);
  
  // 定义一个初始化方法
  const initializeData = async () => {
    try {
      const result = await defHttp.get({
        url: '/seaoil/seaoilStatistics/groupAlarmsByTime',
        params: {},
      });
      arr.value = result;
      for(let i = 0; i < arr.value.value.length; i++){
        vals.value.push({
                smooth: true,
                data: arr.value.value[i].data,
                areaStyle: {},
                type: 'line',
                itemStyle: {
                    color: '#5ab1ef',
                },
            });
      };
    } catch (error) {
      console.error('Error fetching data:', error); // 错误处理
    }
  };
  
    onMounted(() => {
        initializeData();
      });
  const init = (parms,vals) => {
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
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: parms.name,
        splitLine: {
          show: true,
          lineStyle: {
            width: 1,
            type: 'solid',
            color: 'rgba(226,226,226,0.5)',
          },
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: [
        {
          type: 'value',
          splitNumber: 4,
          axisTick: {
            show: false,
          },
          splitArea: {
            show: true,
            areaStyle: {
              color: ['rgba(255,255,255,0.2)', 'rgba(226,226,226,0.2)'],
            },
          },
        },
      ],
      grid: { left: '1%', right: '1%', top: '2  %', bottom: 0, containLabel: true },
      series: vals,
    });
  };
  watchEffect(() => {
    init(arr.value,vals.value);
  });
</script>

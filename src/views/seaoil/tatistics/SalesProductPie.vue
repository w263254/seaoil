<template>
  <Card title="告警类型" :loading="loading">
    <div ref="chartRef" :style="{ width, height }"></div>
  </Card>
</template>
<script lang="ts" setup>
  import { Ref, ref, watch,onMounted,toRaw } from 'vue';
  import { Card } from 'ant-design-vue';
  import { useECharts } from '/@/hooks/web/useECharts';
  import { defHttp } from '/@/utils/http/axios';
  const arr = ref([]);
  
  // 定义一个初始化方法
  const initializeData = async () => {
    try {
      const result = await defHttp.get({
        url: '/seaoil/seaoilStatistics/groupAlarmsByTypeBi',
        params: {},
      });
      arr.value = result
      return arr.value;
    } catch (error) {
      console.error('Error fetching data:', error); // 错误处理
    }
  };

  const props = defineProps({
    loading: Boolean,
    width: {
      type: String as PropType<string>,
      default: '100%',
    },
    height: {
      type: String as PropType<string>,
      default: '300px',
    },
  });

  const chartRef = ref<HTMLDivElement | null>(null);
  const { setOptions } = useECharts(chartRef as Ref<HTMLDivElement>);
  watch(
    () => props.loading,
    () => {
      if (props.loading) {
        return;
      }
      initializeData()
        .then(data => {
          // data 是 Proxy 对象
          let dataArr = toRaw(data);
          setOptions({
            tooltip: {
              trigger: 'item',
            },
          
            series: [
              {
                name: '名称',
                type: 'pie',
                radius: '80%',
                center: ['50%', '50%'],
                color: ['#5ab1ef', '#b6a2de', '#67e0e3', '#2ec7c9'],
                data: dataArr.sort(function (a, b) {
                  return a.value - b.value;
                }),
                roseType: 'radius',
                animationType: 'scale',
                animationEasing: 'exponentialInOut',
                animationDelay: function () {
                  return Math.random() * 400;
                },
              },
            ],
          });
        }
      );
      
    },
    { immediate: true }
  );
</script>

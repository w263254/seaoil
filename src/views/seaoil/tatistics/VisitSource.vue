<template>
  <Card title="告警级别" :loading="loading">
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
        url: '/seaoil/seaoilStatistics/groupAlarmsByLevel',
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
            legend: {
              bottom: '1%',
              left: 'center',
            },
            series: [
              {
                color: ['green', 'blue', 'orange', 'red'],
                name: '访问来源',
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                itemStyle: {
                  borderRadius: 10,
                  borderColor: '#fff',
                  borderWidth: 2,
                },
                label: {
                  show: false,
                  position: 'center',
                },
                emphasis: {
                  label: {
                    show: true,
                    fontSize: '12',
                    fontWeight: 'bold',
                  },
                },
                labelLine: {
                  show: false,
                },
                data: dataArr,
                animationType: 'scale',
                animationEasing: 'exponentialInOut',
                animationDelay: function () {
                  return Math.random() * 100;
                },
              },
            ],
          });
        })
        .catch(error => {
          console.error("获取数据时发生错误:", error);
        });

      
    },
    { immediate: true }
  );
</script>

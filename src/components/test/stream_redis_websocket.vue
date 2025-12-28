<template>
  <div class="p-4">
    <h2 class="text-xl font-bold mb-2">🚨 实时告警监听</h2>

    <button
      @click="sendTestAlarm"
      class="mb-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
    >
      发送测试告警
    </button>

    <ul class="list-disc pl-4 text-sm text-gray-700">
      <li v-for="(alarm, index) in alarms" :key="index">
        [{{ alarm.event_time }}] {{ alarm.type }} - {{ alarm.severity }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useSTOMPWebSocket } from '@/utils/useSTOMPWebSocket'

const alarms = ref([])

const { connect, disconnect, send } = useSTOMPWebSocket({
  topic: '/topic/alarm/fire_gas_linkage_video',
  sendPath: '/app/alarm/leak',
  onMessage: (msg) => {
    console.log('🚨 告警: ', msg)
    alarms.value.unshift(msg)
  }
})

const sendTestAlarm = () => {
  const testAlarm = {
    type: 'leak',
    severity: '中',
    liquidLevel: '42cm',
    liquidType: 'water',
    deviceId: 'sensor-front',
    timestamp: new Date().toISOString(),
  }
  send(testAlarm)
  console.log('🛎 已发送测试告警:', testAlarm)
}

onMounted(() => connect())
onUnmounted(() => disconnect())
</script>

<style scoped>
ul {
  max-height: 200px;
  overflow-y: auto;
}
</style>

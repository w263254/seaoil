<template>
  <div class="instrument-monitor">
    <div class="instrument-content" ref="tableContainer">
      <el-table
        :data="displayData"
        style="width: 100%"
        :row-class-name="tableRowClassName"
        :header-cell-style="{ 
          background: 'transparent',
          color: 'rgb(68, 71, 56)',
          fontWeight: '800',
          padding: '4px 0'
        }"
        :cell-style="{ 
          background: 'transparent', 
          color: '#00ffff',
          padding: '1px 0'
        }"
      >
        <el-table-column prop="reading" label="仪表读数" width="120" />
        <el-table-column label="记录时间" width="125">
          <template #default="scope">
            <div class="time-cell">
              <div>{{ scope.row.date }}</div>
              <div>{{ scope.row.time }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="图片" width="80">
          <template #default="scope">
            <el-image
              v-if="scope && scope.row"
              style="width: 35px; height: 35px"
              :src="scope.row.image"
              :preview-src-list="[scope.row.image]"
              fit="cover"
            />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag 
              v-if="scope && scope.row"
              :type="scope.row.status"
              size="small"
            >
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'

export default {
  name: 'InstrumentTable',
  setup() {
    // 生成随机图片路径的函数
    const getRandomImage = () => {
      const randomNum = Math.floor(Math.random() * 6) + 1  // 生成1-6的随机数
      return require(`@/assets/img/${randomNum}.jpg`)
    }

    const tableData = [
      {
        reading: '0.85 MPa',
        date: '2024-01-20',
        time: '10:30:00',
        image: getRandomImage(),
        status: 'danger'
      },
      {
        reading: '0.62 MPa',
        date: '2024-01-20',
        time: '10:25:00',
        image: getRandomImage(),
        status: 'warning'
      },
      {
        reading: '0.45 MPa',
        date: '2024-01-20',
        time: '10:20:00',
        image: getRandomImage(),
        status: 'info'
      },
      {
        reading: '0.30 MPa',
        date: '2024-01-20',
        time: '10:15:00',
        image: getRandomImage(),
        status: 'success'
      },
      {
        reading: '0.78 MPa',
        date: '2024-01-20',
        time: '10:10:00',
        image: getRandomImage(),
        status: 'danger'
      },
      {
        reading: '0.56 MPa',
        date: '2024-01-20',
        time: '10:05:00',
        image: getRandomImage(),
        status: 'warning'
      },
      {
        reading: '0.42 MPa',
        date: '2024-01-20',
        time: '10:00:00',
        image: getRandomImage(),
        status: 'info'
      },
      {
        reading: '0.28 MPa',
        date: '2024-01-20',
        time: '09:55:00',
        image: getRandomImage(),
        status: 'success'
      },
      {
        reading: '0.82 MPa',
        date: '2024-01-20',
        time: '09:50:00',
        image: getRandomImage(),
        status: 'danger'
      },
      {
        reading: '0.58 MPa',
        date: '2024-01-20',
        time: '09:45:00',
        image: getRandomImage(),
        status: 'warning'
      }
    ]

    const displayData = ref([...tableData])
    let timer = null
    const scrollSpeed = 2000

    const autoScroll = () => {
      timer = setInterval(() => {
        const firstItem = displayData.value.shift()
        // 更新移动到末尾的项的图片
        firstItem.image = getRandomImage()
        displayData.value.push(firstItem)
      }, scrollSpeed)
    }

    onMounted(() => {
      autoScroll()
    })

    onUnmounted(() => {
      if (timer) {
        clearInterval(timer)
      }
    })

    const tableRowClassName = ({ row }) => {
      return row ? `${row.status}-row` : ''
    }

    const getStatusText = (status) => {
      const statusMap = {
        danger: '危险',
        warning: '警告',
        info: '注意',
        success: '正常'
      }
      return statusMap[status] || status
    }

    return {
      displayData,
      tableRowClassName,
      getStatusText
    }
  }
}
</script>

<style scoped>
.instrument-monitor {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.instrument-content {
  flex: 1;
  min-height: 0;
  padding: 0;
}

.time-cell {
  display: flex;
  flex-direction: column;
  gap: 1px;
  font-size: 12px;
  line-height: 1.1;
  padding-left: 0;
}

:deep(.el-table) {
  height: 100% !important;
}

:deep(.el-table__inner-wrapper) {
  height: 100% !important;
}

:deep(.el-table__body-wrapper) {
  height: calc(100% - 32px) !important;
  overflow-y: hidden !important; /* 隐藏滚动条 */
}

:deep(.el-table) {
  --el-table-border-color: transparent;
  --el-table-text-color: #00ffff;
  --el-table-header-text-color: rgb(68, 71, 56);
  --el-table-header-bg-color: transparent;
  --el-table-bg-color: transparent;
  background: transparent !important;
}

:deep(.el-table::before),
:deep(.el-table::after) {
  display: none;
}

:deep(.el-table__inner-wrapper::before) {
  display: none;
}

:deep(.el-table td.el-table__cell),
:deep(.el-table th.el-table__cell.is-leaf) {
  border: none !important;
  padding-left: 2px !important;
  padding-right: 2px !important;
}

:deep(.el-table .danger-row) {
  --el-table-tr-bg-color: rgba(245, 108, 108, 0.1);
  color: #ff4444 !important;
}

:deep(.el-table .warning-row) {
  --el-table-tr-bg-color: rgba(230, 162, 60, 0.1);
  color: #ff9900 !important;
}

:deep(.el-table .info-row) {
  --el-table-tr-bg-color: rgba(144, 147, 153, 0.1);
  color: #00ffff !important;
}

:deep(.el-table .success-row) {
  --el-table-tr-bg-color: rgba(103, 194, 58, 0.1);
  color: #00ff00 !important;
}

:deep(.el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) {
  background-color: rgba(0, 255, 255, 0.1) !important;
}

:deep(.el-tag) {
  border: none;
}

:deep(.el-tag--danger) {
  background-color: rgba(245, 108, 108, 0.2);
  color: #ff4444;
}

:deep(.el-tag--warning) {
  background-color: rgba(230, 162, 60, 0.2);
  color: #ff9900;
}

:deep(.el-tag--info) {
  background-color: rgba(144, 147, 153, 0.2);
  color: #00ffff;
}

:deep(.el-tag--success) {
  background-color: rgba(103, 194, 58, 0.2);
  color: #00ff00;
}

:deep(.el-table__row) {
  height: 35px;
  transition: all 0.3s ease-in-out; /* 添加过渡效果 */
}

:deep(.el-table__header-row) {
  height: 32px;
}

:deep(.el-table__cell) {
  padding: 0 !important;
}

:deep(.el-table__body-wrapper::-webkit-scrollbar) {
  width: 4px;  /* 设置滚动条宽度 */
}

:deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: rgba(0, 255, 255, 0.2);  /* 设置滚动条颜色 */
  border-radius: 2px;
}

:deep(.el-table__body-wrapper::-webkit-scrollbar-track) {
  background: transparent;  /* 设置滚动条轨道颜色 */
}
</style> 
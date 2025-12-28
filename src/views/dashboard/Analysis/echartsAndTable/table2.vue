<template>
  <div>
    <a-table :dataSource="dataSource" :columns="columns1" size="small" :pagination="false" :scroll="{ y: 210 }" >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <a @click="onDelete(record)">查看</a>
        </template>
      </template>
    </a-table>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { defHttp } from '/@/utils/http/axios';
import haiyouImage from '@/assets/loginmini/icon/haiyou.png';
import videoImg from '@/assets/videoImg/1.jpg';

export default {
  setup() {
    const dataSource = ref([]);
    const columns = ref([]);
    const columns1 = ref([
      {
        title: '报警设备',
        dataIndex: 'cameraNo_dictText',
        ellipsis: true,
      },
      {
        title: '点位',
        dataIndex: 'belongPoint_dictText',
      },
      {
        title: '报警类型',
        dataIndex: 'alarmType_dictText',
      },
      {
        title: '时间',
        dataIndex: 'createTime',
        ellipsis: true,
      },
      {
        title: '操作',
        dataIndex: 'action',
        width:50,
        key: 'action',
      },
    ]);

    const ws = ref(null);
    const messages = ref([]);
    const connectionStatus = ref('未连接');
    
    // 使用环境变量中的WebSocket地址
    const wsServiceHost = import.meta.env.VITE_wsService || 'localhost:8086';
    const wsUrl = `ws://localhost:8086/websocket/testuser?id=alarm`;
    
    const maxReconnectAttempts = 10; // 最大重连次数
    let reconnectAttempts = 0; // 当前重连次数
    const reconnectInterval = 5000; // 重试间隔，单位：毫秒
    let reconnectTimer = null;
    let isConnecting = false;
    
    const onDelete = (record) => {
      console.log('查看报警详情:', record);
      
      // 如果有报警图片，显示图片预览
      if (record.alarmImg) {
        const image = new Image();
        image.src = record.alarmImg;
        image.onload = () => {
          // 创建弹出层
          const previewContainer = document.createElement('div');
          previewContainer.style.position = 'fixed';
          previewContainer.style.top = '0';
          previewContainer.style.bottom = '0';
          previewContainer.style.left = '0';
          previewContainer.style.right = '0';
          previewContainer.style.backgroundColor = 'rgba(0,0,0,0.8)';
          previewContainer.style.display = 'flex';
          previewContainer.style.justifyContent = 'center';
          previewContainer.style.alignItems = 'center';
          previewContainer.style.zIndex = '9999';
          document.body.appendChild(previewContainer);
          
          // 在弹出层中添加图片
          const previewImage = document.createElement('img');
          previewImage.src = image.src;
          previewImage.style.maxWidth = '80%';
          previewImage.style.maxHeight = '80%';
          previewImage.style.objectFit = 'contain';
          previewContainer.appendChild(previewImage);
          
          // 点击弹出层，关闭预览
          previewContainer.addEventListener('click', () => {
            document.body.removeChild(previewContainer);
          });
        };
        
        image.onerror = () => {
          console.warn('图片加载失败:', record.alarmImg);
          // 如果图片加载失败，显示默认图片或提示
          const previewContainer = document.createElement('div');
          previewContainer.style.position = 'fixed';
          previewContainer.style.top = '0';
          previewContainer.style.bottom = '0';
          previewContainer.style.left = '0';
          previewContainer.style.right = '0';
          previewContainer.style.backgroundColor = 'rgba(0,0,0,0.8)';
          previewContainer.style.display = 'flex';
          previewContainer.style.justifyContent = 'center';
          previewContainer.style.alignItems = 'center';
          previewContainer.style.zIndex = '9999';
          previewContainer.style.color = 'white';
          previewContainer.innerHTML = '<div>图片加载失败</div>';
          document.body.appendChild(previewContainer);
          
          previewContainer.addEventListener('click', () => {
            document.body.removeChild(previewContainer);
          });
        };
      } else {
        // 如果没有图片，显示报警详细信息
        console.log('报警记录详情:', record);
        // 这里可以添加显示详细信息的弹窗逻辑
      }
    };
    
    // 连接WebSocket的函数
    const connect = () => {
      // 自己编写防止重复链接
      if(reconnectAttempts >= maxReconnectAttempts){
        console.log(`目前连接次数${reconnectAttempts},已经达到最大重复连接次数${maxReconnectAttempts}`)
        connectionStatus.value = '重连失败';
        return
      }
      // 防止重复连接
      if (isConnecting || (ws.value && ws.value.readyState === WebSocket.OPEN)) {
        return;
      }
      
      isConnecting = true;
      connectionStatus.value = '连接中...';
      reconnectAttempts+=1;
      // 关闭现有连接
      if (ws.value) {
        ws.value.close();
      }
      
      try {
        ws.value = new WebSocket(wsUrl);
        
        ws.value.onopen = () => {
          console.log('报警WebSocket连接成功');
          isConnecting = false;
          connectionStatus.value = '已连接';
          reconnectAttempts = 0;
          
          if (reconnectTimer) {
            clearTimeout(reconnectTimer);
            reconnectTimer = null;
          }
        };
        
        ws.value.onmessage = (event) => {
          console.log('收到报警消息:', event.data);
          if(event.data !== "连接成功") {
            // 收到新报警，刷新数据
            initializeData();
          }
        };
        
        ws.value.onclose = () => {
          console.log('报警WebSocket连接关闭，准备重连');
          isConnecting = false;
          connectionStatus.value = '已断开';
          if (reconnectAttempts < maxReconnectAttempts) {
            if (!reconnectTimer) {
              reconnectTimer = setTimeout(() => {
                console.log('尝试重连报警WebSocket...');
                connect();
              }, reconnectInterval);
            }
          }else {
            console.log(`已达到最大重连次数${maxReconnectAttempts}，停止自动重连`);
          }
        };
        
        ws.value.onerror = (error) => {
          console.error('报警WebSocket错误:', error);
          isConnecting = false;
          connectionStatus.value = '连接错误';
        };
      } catch (error) {
        console.error('创建WebSocket连接失败:', error);
        isConnecting = false;
      }
    };
    
    const initializeData = async () => {
      try {
        const result = await defHttp.get({
          url: '/seaoil/seaoilAlarm/list',
          params: {
            column: "createTime",
            order: "desc"
          },
        });
        dataSource.value = result.records;
        console.log('报警数据加载成功，数量:', result.records.length);
      } catch (error) {
        console.error('获取报警数据失败:', error);
      }
    };
    
    const disconnectWebSocket = () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      if (ws.value) {
        ws.value.close();
        ws.value = null;
      }
    };
    
    onMounted(() => {
      initializeData();
      connect();
    });
    
    onBeforeUnmount(() => {
      disconnectWebSocket();
    });

    return {
      dataSource,
      columns,
      columns1,
      onDelete,
    };
  },
};
</script>

<style scoped>
/* 可以添加一些样式来美化查看链接 */
:deep(.ant-table-tbody) a {
  color: #1890ff;
  text-decoration: none;
}

:deep(.ant-table-tbody) a:hover {
  color: #40a9ff;
  text-decoration: underline;
}
</style>

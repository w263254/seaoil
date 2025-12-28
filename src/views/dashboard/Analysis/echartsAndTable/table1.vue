<template>
    <div>
      <a-table id="my-table" :dataSource="dataSource" :columns="columns" size="small" :pagination="false" :scroll="{ y: 210 }" >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a @click="onLook(record)">查看</a>
          </template>
        </template>
      </a-table>
    <a-modal v-model:open="dsvisible" title="巡检抓拍" @ok="handleOk" width='80%'>
      <div class="image-grid">
        <div v-for="(image, index) in images" :key="index" class="image-item">
          <img style="width:200px;height:200px;" :src="image" @click="amplify(image)"/>
        </div>
      </div>
    </a-modal>
    </div>
    
</template>

<script>
import { ref,onMounted } from 'vue';
import { defHttp } from '/@/utils/http/axios';
import { message  } from 'ant-design-vue';
import videoImg1 from '@/assets/videoImg/1.jpg';
  import videoImg2 from '@/assets/videoImg/2.jpg';
  import videoImg3 from '@/assets/videoImg/3.jpg';
  import videoImg4 from '@/assets/videoImg/4.jpg';
  import videoImg5 from '@/assets/videoImg/5.jpg';
  import videoImg6 from '@/assets/videoImg/6.jpg';
  import videoImg7 from '@/assets/videoImg/7.jpg';
 export default {
   setup() {
     const dataSource = ref([]);
     const dsvisible = ref(false);
     const images = ref([]);
 
     const columns = ref([
             {
               title: '巡检名称',
               dataIndex: 'patrolName',
               ellipsis: true,
             },
             {
               title: '时间',
               dataIndex: 'createTime',
               key: 'createTime',
             },
             {
               title: '内容',
               dataIndex: 'inscontent',
               key: 'inscontent',
                ellipsis: true,
             },
             {
               title: '操作',
               dataIndex: 'action',
               key: 'action',
             },
           ]);
     const initializeData = async () => {
       try {
         const result = await defHttp.get({
           url: '/seaoil/seaoilInsrecord/list',
           params: {column:"createTime",order:"desc"},
         });
         dataSource.value = result.records;
       } catch (error) {
         console.error('Error fetching data:', error); // 错误处理
       }
     };
    const onLook = (key) => {
      initImgData(key.patrolid);
      dsvisible.value = true;
    };
    const initImgData = async (taskid) => {
      try {
        const result = await defHttp.get({
          url: '/seaoil/seaoilInsrecord/getImgByTaskId',
          params: {taskid:taskid},
        });
        // images.value = result;
        images.value = [videoImg1,videoImg2,videoImg3,videoImg4,videoImg5,videoImg6,videoImg7,videoImg1,videoImg7];
      } catch (error) {
        console.error('Error fetching data:', error); // 错误处理
      }
    };
    const amplify = (key) => {
      const image = new Image();
      // image.src = key.alarmImg;
      image.src = key;
      image.onload = () => {
        // 创建弹出层
        const previewContainer = document.createElement('div');
        previewContainer.style.position = 'fixed';
        previewContainer.style.top = 0;
        previewContainer.style.bottom = 0;
        previewContainer.style.left = 0;
        previewContainer.style.right = 0;
        previewContainer.style.backgroundColor = 'rgba(0,0,0,0.8)';
        previewContainer.style.display = 'flex';
        previewContainer.style.justifyContent = 'center';
        previewContainer.style.alignItems = 'center';
        previewContainer.style.zIndex = '9999999';
        document.body.appendChild(previewContainer);
        // 在弹出层中添加图片
        const previewImage = document.createElement('img');
        previewImage.src = key;
        previewImage.style.maxWidth = '80%';
        previewImage.style.maxHeight = '80%';
        previewContainer.appendChild(previewImage);
        // 点击弹出层，关闭预览
        previewContainer.addEventListener('click', () => {
          document.body.removeChild(previewContainer);
        });
      };
    };
 
     onMounted(() => {
       initializeData();
     });
 
     return {
       dataSource,
       columns,
       dsvisible,
       amplify,
       images,
       onLook
     };
   },
 };
 </script>

<style scoped>
  .image-grid {
    display: grid;
    grid-template-columns: repeat(8, 1fr); /* 每行5列 */
    gap: 10px; /* 可选：设置图片之间的间距 */
  }
</style>

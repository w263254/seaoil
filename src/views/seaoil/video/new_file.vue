<template>
  <div>
    <a-col :md="14" :sm="24">
      <a-card :bordered="false" title="监控节点" style="height: 83vh;overflow: auto;float:left;width:16vw;z-index: 5000;background-color: #0f274f;margin: 2%;color: #ffffff;">
        <div style="padding-left:16px; margin-top: 5px;margin-top: 5px;">
          <a-tree
              class="draggable-tree"
              style="background-color: #0f274f;color: #fff;"
              draggable
              block-node
              :tree-data="treeData1"
              @select="onselect"
            />
        </div>
      </a-card>
    </a-col>
    <a-col :md="24" :sm="10">
      <a-row :gutter="[0,5]">
        <a-col>
          <a-card>
            <div>
                <div style="width:49%;height: 38vh;float:left;background-color:gray;margin:3px;">
                   <iframe src="http://10.147.17.22:8080/HW" width="100%;" height="100%;"  frameborder="0" v-if="display1" />
                </div>
                <div style="width:49%;height: 38vh;float:left;background-color:gray;margin:3px;">
                   <iframe src="http://10.147.17.22:8080/KJG" width="100%;" height="100%;"  frameborder="0" v-if="display2" />
                </div>
                <div style="width:49%;height: 38vh;float:left;background-color:gray;margin:3px;"></div>
                <div style="width:49%;height: 38vh;float:left;background-color:gray;margin:3px;"></div>
            </div>
            <div style="width: 98.8%;background: #303030;margin-left: 7px;height: 30px;float:left;">
              <a-space  style="margin-top: 4px;margin-right: 5px;float: right;">
                    <a-button @click="cellCount = 1;cellCountEvent(1)" :disabled="videoBottonDisabled" size="small">1</a-button>
                    <a-button @click="cellCount = 4;cellCountEvent(4)" :disabled="videoBottonDisabled" size="small">4</a-button>
                    <a-button @click="cellCount = 6;cellCountEvent(6)" :disabled="videoBottonDisabled" size="small">6</a-button>
                    <a-button @click="cellCount = 9;cellCountEvent(9)" :disabled="videoBottonDisabled" size="small">9</a-button>
                    <!-- <a-button @click="cellCount = 16;cellCountEvent(16)" :disabled="videoBottonDisabled" size="small">16</a-button> -->
              </a-space>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </a-col>
  </div>
</template>

<script>
export default {
  data() {
    return {
      display1:true,
      display2:true,
      treeData1:[
    {
      title: '惠州26-6平台1',
      key: '0-0',
      children: [
        {
          title: '点位一',
          key: '0-0-0',
          disabled: false,
          children: [
            { title: '红外摄像机', key: '0-0-0-0', disableCheckbox: true },
          ],
        },
        {
          title: '点位二',
          key: '0-0-1',
          children: [{ key: '0-0-1-0', title: '可见光摄像机' }],
        },
      ],
    },
  ]
    };
  },
   methods: {
      onselect(param1, param2) {
        if (param2.node.dataRef.title.includes("红外摄像机")) {
          this.display1 = true;
        }
        if (param2.node.dataRef.title.includes("可见光摄像机")) {
          this.display2 = true;
        }
      },
      cellCountEvent(count) {
        // 处理 cellCount 事件的逻辑
      }
    },
  mounted() {
  },
  beforeDestroy() {
  },
};
</script>

<style>
.video-js {
  width: 100%;
  height: 100%;
}
</style>

<template>
  <div>
    <a-col :md="14" :sm="24">
      <a-card :bordered="false" title="监控节点" style="height: 83vh;overflow: auto;float:left;width:16vw;z-index: 2;background-color: #0f274f;margin: 2%;color: #ffffff;">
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
                <!-- <div style="width:49%;height: 38vh;float:left;background-color:gray;margin:3px;">
                   <iframe src="http://10.147.17.22:8080/HW" width="100%;" height="100%;"  frameborder="0" v-if="display1" />
                </div>
                <div style="width:49%;height: 38vh;float:left;background-color:gray;margin:3px;">
                   <iframe src="http://10.147.17.22:8080/KJG" width="100%;" height="100%;"  frameborder="0" v-if="display2" />
                </div>
                <div style="width:49%;height: 38vh;float:left;background-color:gray;margin:3px;"></div>
                <div style="width:49%;height: 38vh;float:left;background-color:gray;margin:3px;"></div> -->
                <div class="cell-player">
                    <div :class="cellClass(i)" v-for="i in cellCount" :key="i">
                        <div @click="setVideo(i)" class="customVidel" :id="'borderId' + i" v-if="cellCount != 6">
                             <div class="video-head closeTb" style="z-index: 999;">
                               <a href="javascript:void(0);" :id="'videoId' + i"  v-on:click="test2(i);" :class="'videoId' + i + '  closeX'" >✖</a>
                             </div>
                             <div class="videoCustomWH" :id="'videoIdf' + i" >
                               <div class="videoCustomWH" style="height: 50%;" :id="'videoIds' + i">
                               </div>
                             </div>
                        </div>
                        <div @click="setVideo(i)" class="customVidel" :id="'borderId' + i" v-if="cellCount == 6 && i != 2 && i != 3">
                             <div class="video-head closeTb" style="z-index: 999;">
                               <a href="javascript:void(0);" :id="'videoId' + i"  v-on:click="test2(i);" :class="'videoId' + i + '  closeX'" >✖</a>
                             </div>
                             <div class="videoCustomWH" :id="'videoIdf' + i">
                               <div class="videoCustomWH" style="height: 50%;" :id="'videoIds' + i">
                               </div>
                             </div>
                        </div>
                        <template v-if="cellCount == 6 && i == 2">
                            <div class="cell-player-6-2-cell">
                                <div @click="setVideo(i)" class="customVidel" :id="'borderId' + i">
                                     <div class="video-head closeTb" style="z-index: 999;">
                                       <a href="javascript:void(0);" :id="'videoId' + i"  v-on:click="test2(i);" :class="'videoId' + i + '  closeX'" >✖</a>
                                     </div>
                                     <div class="videoCustomWH" :id="'videoIdf' + i">
                                       <div class="videoCustomWH" style="height: 50%;" :id="'videoIds' + i">
                                       </div>
                                     </div>
                                </div>
                                <div @click="setVideo(i+1)" class="customVidel" :id="'borderId' + (i + 1)">
                                     <div class="video-head closeTb" style="z-index: 999;">
                                       <a href="javascript:void(0);" :id="'videoId' + (i + 1)"  v-on:click="test2(i + 1);" :class="'videoId' + (i + 1) + '  closeX'" >✖</a>
                                     </div>
                                     <div class="videoCustomWH" :id="'videoIdf' + (i + 1)">
                                       <div class="videoCustomWH" :id="'videoIds' + (i + 1)">
                                       </div>
                                     </div>
                                </div>
                            </div>
                        </template>
                    </div>
                </div>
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
  import { h, onMounted, ref,createApp  } from 'vue';
  import jessibucaPlayer from '@/components/common/jessibuca.vue'
export default {
  components: {
    jessibucaPlayer
  },
  data() {
    return {
        cellCount: 4,
        ezPlayrList:[],
        treeData1:[
    {
      title: '海油一号平台',
      key: '0-0',
      children: [
        {
          title: '点位一',
          key: '0-0-0',
          disabled: false,
          children: [
            { title: '一号可见光摄像机', key: '0-0-0-0', disableCheckbox: true },
            { title: '三号可见光摄像机', key: '0-0-0-1' },
          ],
        },
        {
          title: '点位二',
          key: '0-0-1',
          children: [{ key: '0-0-1-0', title: '二号可见光摄像机' }],
        },
      ],
    },
  ],
        clickVideo:1,
        videoBottonDisabled:false,
        bodyStyle1:{"height": "63vh","padding":"0px !important"},
        expandedKeys: ['0-0-0', '0-0-1'],
        autoExpandParent: true,
        checkedKeys: ['0-0-0'],
        selectedKeys: [],
        dataList:[],
        treeData:[],
        nvrTreeData:[],
        ROBOT_STATE_RES: 30012,
        ANALYSIS_RESULT_RES:30014,
        videoWindowConf:[2,2],
        webSocket:null,
        imgDataList:[],
        urlList:{
        },
        dataSource4:[],
        columns4:[],
        ipagination4:{},
        visible:false,
        deviceIp:""
      };
  },
    created() {
      this.ezPlayrList =  new Array(0,0,0,0)
    },
   methods: {
      /* onselect(param1, param2) {
        if (param2.node.dataRef.title.includes("一号可见光摄像机")) {
          this.display1 = true;
        }
        if (param2.node.dataRef.title.includes("二号可见光摄像机")) {
          this.display2 = true;
        }
      }, */
      onselect(selectedKeys, info) {
        if (info.node.dataRef.title.includes("一号可见光摄像机")) {
          this.initEZopen(0 ,"videoIdf"+1 ,"videoIds"+1,"123132","ws://101.37.91.115:18085/rtp/340200000013200000012_340200000013200000011.live.flv")
        }
        /* if(info.node.dataRef.nodeLevel==3){
          
          // 通知设备上传媒体流
          getAction('/sentry/stCameraWvp/sendDevicePush?deviceNo='+info.node.dataRef.value,null).then((res)=>{
             
          })
          this.getDeviceByNo(info.node.dataRef.value);
          this.selectedKeys = selectedKeys;
          getAction('/sentry/stEvent/imgDataList?num=4&no='+info.node.dataRef.value,null).then((res)=>{
             this.imgDataList = res.result
          })
          
          // 获取最新告警信息列表
          getAction('/sentry/stEvent/descListPage',{"pageNo":this.ipagination4.current,"pageSize":this.ipagination4.pageSize,"deviceNo":info.node.dataRef.value}).then((res)=>{
             if(res.success==true){
               this.dataSource4 = res.result.records;
               this.ipagination4.pageSize = res.result.size;
               this.ipagination4.total = res.result.total;
             }
          })
        }else{
          this.$message.warning('请选择设备节点查看',3,);
        } */
      },
      setVideo(id){
        var idDom = document.getElementById("borderId"+id);
        switch (this.cellCount) {
            case 1:
                break;
            case 4:
                idDom.setAttribute("class","setVideoBorder");
                this.clickVideo = id
                for(var i=1;i <= 4;i++){
                  if(i != id){
                    var idDom2 = document.getElementById("borderId"+i);
                    idDom2.setAttribute("class","customVidel");
                  }
                }
                break;
            case 6:
                idDom.setAttribute("class","setVideoBorder");
                this.clickVideo = id
                for(var i =1;i <= 6;i++){
                  if(i != id){
                    var idDom2 = document.getElementById("borderId"+i);
                    idDom2.setAttribute("class","customVidel");
                  }
                }
                break;
            case 9:
                idDom.setAttribute("class","setVideoBorder");
                this.clickVideo = id
                for(var i =1;i <= 9;i++){
                  if(i != id){
                    var idDom2 = document.getElementById("borderId"+i);
                    idDom2.setAttribute("class","customVidel");
                  }
                }
                break;
            case 16:
                idDom.setAttribute("class","setVideoBorder");
                this.clickVideo = id
                for(var i =1;i <= 16;i++){
                  if(i != id){
                    var idDom2 = document.getElementById("borderId"+i);
                    idDom2.setAttribute("class","customVidel");
                  }
                }
                break;
            default:
                break;
        }
        
      },
      cellCountEvent(length){
        let that = this
        //设置按钮为禁用, 3秒后打开. 按钮点击太快, 流的播放停止会异常, 会占用萤石云播放通道
          this.videoBottonDisabled = true
        setTimeout(function(){
          that.videoBottonDisabled = false
        },500)
        this.clickVideo = null
        this.ezPlayrList.forEach((item,index) => {
          if(item != 0){
            //停止播放
            this.stop(that.ezPlayrList[index])
            let parent = document.getElementById("videoIdf"+(index+1));
            //删除播放窗口的DOM, ID为窗口num数,因此索引要加1. -wrap为播放是自动拼接的ID字符
            var child = document.getElementById("videoIds"+(index+1));
            parent.removeChild(child);
            //删除完后重新添加新的DOM
            var objE = document.createElement("div");
            objE.innerHTML = '<div class="videoCustomWH" id="'+ 'videoIds'+(index+1) +'"></div>';
            parent.appendChild(objE.childNodes[0])
            
            //将之前正在播放的设备重新set到新窗口
            this.setEZopen(index,"videoIdf"+(index + 1) ,"videoIds"+(index + 1),item.accessToken,item.url)
          }
        })
        
        //修改数组长度
        switch (length) {
            case 1:
                if(this.ezPlayrList.length > 1){
                  this.ezPlayrList.splice(length, this.ezPlayrList.length - length)
                }
                break;
            case 4:
                if(this.ezPlayrList.length >= 4){
                  this.ezPlayrList.splice(length, this.ezPlayrList.length - length)
                }else{
                  let a = 4 -this.ezPlayrList.length
                  for(var i=0;i < a;i++){
                    this.ezPlayrList.push(0)
                  }
                }
                break;
            case 6:
                if(this.ezPlayrList.length >= 6){
                  this.ezPlayrList.splice(length, this.ezPlayrList.length - length)
                }else{
                  let a = 6 -this.ezPlayrList.length
                  for(var i=0;i < a;i++){
                    this.ezPlayrList.push(0)
                  }
                }
                break;
            case 9:
                if(this.ezPlayrList.length >= 9){
                  this.ezPlayrList.splice(length, this.ezPlayrList.length - length)
                }else{
                  let a = 9 -this.ezPlayrList.length
                  for(var i=0;i < a;i++){
                    this.ezPlayrList.push(0)
                  }
                }
                break;
            case 16:
                if(this.ezPlayrList.length >= 16){
                  this.ezPlayrList.splice(length, this.ezPlayrList.length - length)
                }else{
                  let a = 16 -this.ezPlayrList.length
                  for(var i=0;i < a;i++){
                    this.ezPlayrList.push(0)
                  }
                }
                break;
            default:
                break;
        }
      },
      cellClass(index) {
        switch (this.cellCount) {
            case 1:
                return ['cell-player-1']
            case 4:
                return ['cell-player-4']
            case 6:
                if (index == 1)
                    return ['cell-player-6-1']
                if (index == 2)
                    return ['cell-player-6-2']
                if (index == 3)
                    return ['cell-player-6-none']
                return ['cell-player-6']
            case 9:
                return ['cell-player-9']
            case 16:
                return ['cell-player-16']
            default:
                break;
        }
      },
       test2(id){
         //根据播放窗口num和list索引停止播放
         this.stop(this.ezPlayrList[id - 1])
         this.$message.info('已停止', 2);
         //修改播放对象为0, 代码改窗口已解除占用, 可重新播放到改窗口
         this.ezPlayrList[id - 1] = 0;
         let parent = document.getElementById("videoIdf"+id);
         //删除播放窗口的DOM, ID为窗口num数. -wrap为播放是自动拼接的ID字符
         var child = document.getElementById("videoIds"+id );
         parent.removeChild(child);
         //删除完后重新添加新的DOM
         var objE = document.createElement("div");
         objE.innerHTML = '<div class="videoCustomWH" id="'+ 'videoIds'+id +'"></div>';
         parent.appendChild(objE.childNodes[0])
       },
       async setEZopen(num,idf,ids,token,url){
         let that = this
         setTimeout(function(){
           that.initEZopen(num,idf ,ids,token,url)
         },500)
       },
       //树点击,获取摄像机地址播放
        getDeviceByNo(deviceNo){
         let that = this
         getAction('/sentry/stCameraWvp/getDeviceByNo',{"deviceNo":deviceNo}).then((res)=>{
           if(res.result){
             if(that.clickVideo != null){
               that.initEZopen(that.clickVideo -1 ,"videoIdf"+that.clickVideo ,"videoIds"+that.clickVideo,res.result.cameraAccesstoken,res.result.cameraUrl)
             }
           }else{
             this.$message.warning('该设备未关联监控设备!', 2);
           }
            
         })
       },
        initEZopen(num,fid,id,accessToken,url){
          var width = document.getElementById(fid).clientWidth;
          var height =document.getElementById(fid).clientHeight;
          const EASYOPENDemo = createApp({
          render: () =>
            h(jessibucaPlayer, {
              videoUrl: "ws://101.37.91.115:18085/rtp/340200000013200000012_340200000013200000011.live.flv",
              fid:fid,
              width: width,
              height: height*2,
              ids: id,
            }),
        });
        EASYOPENDemo.mount('#' + id);
          this.ezPlayrList[num] = EASYOPENDemo
          this.clickVideo = null
          
          var idDom2 = document.getElementById("borderId"+ fid.split('videoIdf')[1]);
          idDom2.setAttribute("class","customVidel");
          this.stop(this.ezPlayrList[num])
          this.play(this.ezPlayrList[num])
        },
        stop(playrItem){
          let parent = document.getElementById(playrItem.fid);
          //删除播放窗口的DOM, ID为窗口num数. -wrap为播放是自动拼接的ID字符
          var child = document.getElementById(playrItem.id );
          parent.removeChild(child);
          //删除完后重新添加新的DOM
          var objE = document.createElement("div");
          objE.innerHTML = '<div class="videoCustomWH" id="'+ playrItem.id+'"></div>';
          parent.appendChild(objE.childNodes[0])
          
          var childNew = document.getElementById(playrItem.id);
          childNew.setAttribute("class","videoCustomWH");
          childNew.style.width = "100%"
          childNew.style.height = "100%"
        },
        play(playrItem){
          let parent = document.getElementById(playrItem.id);
          parent.setAttribute("class","videoCustomWH");
          parent.style.width = "100%"
          parent.style.height = "100%"
          var objE = document.createElement("div");
          objE.innerHTML = playrItem.domHtml;
          parent.appendChild(objE.childNodes[0])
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

<style scoped>
.overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.7); /* 半透明背景 */
    z-index: 999; /* 确保覆盖在其他元素上 */
}
  #components-affix-demo-target.scrollable-container {
    height: 85vh;
    overflow-y: scroll;
  }
  #components-affix-demo-target .background {
    padding-top: 0px;
    height: 61vh;
  }
  .setVideoBorder{
      background-color: black;
      height: 100%;
      color: white;
      text-align: center;
      border: 2px #9b9c9d solid;
      position: relative;
    }
  .video-head{
      position: absolute;
      top: 0;
      right: 0;
      width: auto;
      z-index: 999;
      display: none; 
    }
   .customVidel:hover .video-head,
    .setVideoBorder:hover .video-head{
          display: block; /* 鼠标悬停时显示关闭按钮 */
    }
  .videoCustomWH{
      height: 100%;
      width: 100%;
      z-index: 1;
      background: #1a1a1a;
    }
  .cell-tool {
      height: 40px;
      line-height: 30px;
      padding: 0 7px;
  }
  .cell-player {
      cursor: pointer;
      flex: 1;
      display: flex;
      flex-wrap: wrap;
      /* justify-content: space-between; */
      margin-left: 7px;
      margin-top: 3px;
  }
  .cell-player-4 {
      width: 49.78%;
      height: 29.25vh !important;
      box-sizing: border-box;
  }
  .cell-player-1 {
      width: 99.51%;
      height: 58.5vh !important;
      box-sizing: border-box;
  }
  .cell-player-6-1 {
      width: 66.34%;
      height: 39vh  !important;
      box-sizing: border-box;
  }
  .cell-player-6-2 {
      width: 33.17%;
      height: 19.5vh !important;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
  }
  .cell-player-6-none {
      display: none;
  }
  .cell-player-6-2-cell {
      width: 100%;
      height: 19.5vh !important;
      box-sizing: border-box;
  }
  .cell-player-6 {
      width: 33.17%;
      height: 19.5vh !important;
      box-sizing: border-box;
  }
  .cell-player-9 {
      width: 33.17%;
      height: 19.5vh  !important;
      box-sizing: border-box;
  }
  .cell-player-16 {
      width: 24.8775%;
      height: 14vh !important;
      box-sizing: border-box;
  }
  .cell {
      display: flex;
      flex-direction: column;
      height: 100vh;
  }
   .customVidel{
        background-color: black;
        height: 100%;
        border: 1px solid #5c5c5c;
        color: white;
        text-align: center;
        position: relative;
    }
  .tdStyle{
    padding: 0;margin: 0;line-height: 0;overflow:hidden;
  }
  .closeX{
      position: absolute;
      right: 5px;
            top: 5px;
      font-size: 17px;
      z-index: 2;
      }
  .moniterDisplay {
    background-color: #000000;
  }
  
  .videoId {
    background-color: #000000;
  }
  .imgStyle{
    height: 20vh;
    width: 18vw;
  }
  .ant-carousel >>> .slick-slide {
    text-align: center;
    height: 180px;
    width: 186px;
    line-height: 180px;
    background: #5e82c6;
    overflow: hidden;
  }
  .ant-carousel >>> .custom-slick-arrow {
    width: 25px;
    height: 25px;
    font-size: 25px;
    color: #000;
    /* background-color: rgba(31, 45, 61, 0.11); */
    opacity: 0.8;
  }
  .ant-carousel >>> .custom-slick-arrow:first-child {
    left: -30px;
  }
  .ant-carousel >>> .custom-slick-arrow:last-child {
    right: -30px;
  }
  .ant-carousel >>> .custom-slick-arrow:before {
    display: none;
  }
  .ant-carousel >>> .custom-slick-arrow:hover {
    opacity: 1;
  }
  .ant-carousel >>> .slick-slide h3 {
    color: #fff;
  }
</style>

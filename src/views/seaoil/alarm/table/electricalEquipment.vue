<template>
    <vue-office-excel
        :src="excel"
        style="height: 100vh;"
        @rendered="renderedHandler"
        @error="errorHandler"
    />
</template>

<script>
//引入VueOfficeExcel组件
import VueOfficeExcel from '@vue-office/excel'
//引入相关样式
import '@vue-office/excel/lib/index.css'

export default {
    components: {
        VueOfficeExcel
    },
    props: {
      reportdata: String,
    },
    watch: {
      reportdata(newVal) {
        // 在这里处理接收到的新数据
        this.excel = newVal;
        console.log(newVal)
      },
    },
    data() {
        return {
            excel: ''//设置文档地址,            
        }
    },
    methods: {
        renderedHandler() {
            console.log("渲染完成")
        },
        errorHandler() {
            console.log("渲染失败")
        },
        downloadExcel() {
          // 直接用原始文件地址实现下载
          const url = this.excel;
          const link = document.createElement('a');
          link.href = url;
          link.download = '导出的Excel.xlsx';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        },
        getData() {
            return this.excel;
        },
    }
}
</script>

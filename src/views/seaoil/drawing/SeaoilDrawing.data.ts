import {BasicColumn} from '/@/components/Table';
import {FormSchema} from '/@/components/Table';
import { rules} from '/@/utils/helper/validator';
import { render } from '/@/utils/common/renderUtils';
import { getWeekMonthQuarterYear } from '/@/utils';
//列表数据
export const columns: BasicColumn[] = [
  {
    title: '名称',
    align: "center",
    dataIndex: 'name'
  },
  {
    title: '图纸',
    align: "center",
    dataIndex: 'imgurl',
    slots: {customRender: "imgSlot"},
    customRender: render.renderAlarmImg
  },
  {
    title: '坐标',
    align: "center",
    dataIndex: 'localtionsGroup'
  }
];

// 高级查询数据
export const superQuerySchema = {
  name: {title: '名称',order: 0,view: 'text', type: 'string',},
  localtionsGroup: {title: '编号',order: 1,view: 'text', type: 'string',},
  imgurl: {title: '类型',order: 2,view: 'text', type: 'text',}
};

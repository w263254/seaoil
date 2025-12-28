import {BasicColumn} from '/@/components/Table';
import {FormSchema} from '/@/components/Table';
import { rules} from '/@/utils/helper/validator';
import { render } from '/@/utils/common/renderUtils';
import { getWeekMonthQuarterYear } from '/@/utils';
//列表数据
export const columns: BasicColumn[] = [
  {
    title: '点位名称',
    align: "center",
    dataIndex: 'name'
  },
  {
    title: '点位编号',
    align: "center",
    dataIndex: 'no'
  },
  {
    title: '所属平台',
    align: "center",
    dataIndex: 'belongPlatform_dictText'
  },
];

// 高级查询数据
export const superQuerySchema = {
  name: {title: '点位名称',order: 0,view: 'text', type: 'string',},
  no: {title: '点位编号',order: 1,view: 'text', type: 'string',},
  belongPlatform: {title: '所属平台',order: 2,view: 'text', type: 'string',},
};

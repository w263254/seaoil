import {BasicColumn} from '/@/components/Table';
import {FormSchema} from '/@/components/Table';
import { rules} from '/@/utils/helper/validator';
import { render } from '/@/utils/common/renderUtils';
import { getWeekMonthQuarterYear } from '/@/utils';
//列表数据
export const columns: BasicColumn[] = [
  {
    title: '计划名称',
    align: "center",
    dataIndex: 'name'
  },
  {
    title: '巡检项总数',
    align: "center",
    dataIndex: 'insSum'
  },
  {
    title: '巡检状态',
    align: "center",
    dataIndex: 'insStatus_dictText'
  },
  {
    title: '巡检类型',
    align: "center",
    dataIndex: 'insType_dictText'
  },
  {
    title: '巡检区域',
    align: "center",
    dataIndex: 'insArea_dictText'
  },
  {
    title: '巡检项目',
    align: "center",
    dataIndex: 'insProject_dictText'
  },
  /* {
    title: '巡检人员',
    align: "center",
    dataIndex: 'insPeople'
  }, */
  {
    title: '开始时间',
    align: "center",
    dataIndex: 'startTime'
  },
  {
    title: '结束时间',
    align: "center",
    dataIndex: 'endTime'
  },
  {
    title: '备注',
    align: "center",
    dataIndex: 'note'
  },
];

// 高级查询数据
export const superQuerySchema = {
  name: {title: '计划名称',order: 2,view: 'text', type: 'string',},
  insSum: {title: '巡检项总数',order: 3,view: 'number', type: 'number',},
  insStatus: {title: '巡检状态',order: 4,view: 'text', type: 'string',},
  insType: {title: '巡检类型',order: 5,view: 'text', type: 'string',},
  insArea: {title: '巡检区域',order: 6,view: 'text', type: 'string',},
  insProject: {title: '巡检项目',order: 7,view: 'text', type: 'string',},
  insPeople: {title: '巡检人员',order: 8,view: 'text', type: 'string',},
  startTime: {title: '开始时间',order: 9,view: 'date', type: 'string',},
  endTime: {title: '结束时间',order: 10,view: 'datetime', type: 'string',},
  note: {title: '备注',order: 11,view: 'text', type: 'string',},
};

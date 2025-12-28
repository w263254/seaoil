import {BasicColumn} from '/@/components/Table';
import {FormSchema} from '/@/components/Table';
import { rules} from '/@/utils/helper/validator';
import { render } from '/@/utils/common/renderUtils';
import { getWeekMonthQuarterYear } from '/@/utils';
//列表数据
export const columns: BasicColumn[] = [
  {
    title: '所属点位',
    align: "center",
    dataIndex: 'belongPoint_dictText'
  },
  {
    title: '名称',
    align: "center",
    dataIndex: 'name'
  },
  {
    title: '编号',
    align: "center",
    dataIndex: 'no'
  },
  {
    title: '类型',
    align: "center",
    dataIndex: 'type_dictText'
  },
  {
    title: '厂家',
    align: "center",
    dataIndex: 'manufacturer'
  },
  {
    title: '型号',
    align: "center",
    dataIndex: 'iotModel'
  },
  {
    title: '识别地址',
    align: "center",
    dataIndex: 'identifyAddress'
  },
  {
    title: '状态',
    align: "center",
    dataIndex: 'status_dictText'
  },
];

// 高级查询数据
export const superQuerySchema = {
  name: {title: '名称',order: 0,view: 'text', type: 'string',},
  no: {title: '编号',order: 1,view: 'text', type: 'string',},
  type: {title: '类型',order: 2,view: 'number', type: 'number',},
  manufacturer: {title: '厂家',order: 3,view: 'text', type: 'string',},
  iotModel: {title: '型号',order: 4,view: 'text', type: 'string',},
  belongPoint: {title: '所属点位',order: 5,view: 'text', type: 'string',},
  identifyAddress: {title: '识别地址',order: 6,view: 'text', type: 'string',},
  status: {title: '状态',order: 7,view: 'number', type: 'number',},
};

import {BasicColumn} from '/@/components/Table';
import {FormSchema} from '/@/components/Table';
import { rules} from '/@/utils/helper/validator';
import { render } from '/@/utils/common/renderUtils';
import { getWeekMonthQuarterYear } from '/@/utils';
//列表数据
export const columns: BasicColumn[] = [
  {
    title: '所属平台',
    align: "center",
    dataIndex: 'belongPlatform_dictText'
  },
  {
    title: '所属点位',
    align: "center",
    dataIndex: 'belongPoint_dictText'
  },
  {
    title: '所属NVR',
    align: "center",
    dataIndex: 'belongNvr_dictText'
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
    title: '型号',
    align: "center",
    dataIndex: 'cameraModel'
  },
  {
    title: '状态',
    align: "center",
    dataIndex: 'status_dictText'
  },
  {
    title: 'IP',
    align: "center",
    dataIndex: 'cameraIp'
  },
  {
    title: '端口',
    align: "center",
    dataIndex: 'cameraPort'
  }
];

// 高级查询数据
export const superQuerySchema = {
  name: {title: '名称',order: 0,view: 'text', type: 'string',},
  no: {title: '编号',order: 1,view: 'text', type: 'string',},
  type: {title: '类型',order: 2,view: 'number', type: 'number',},
  cameraModel: {title: '型号',order: 3,view: 'text', type: 'string',},
  status: {title: '状态',order: 4,view: 'number', type: 'number',},
  belongPlatform: {title: '所属平台',order: 5,view: 'text', type: 'string',},
  belongPoint: {title: '所属点位',order: 6,view: 'text', type: 'string',},
  belongNvr: {title: '所属NVR',order: 7,view: 'text', type: 'string',},
  cameraSerialNumber: {title: '应用名',order: 8,view: 'text', type: 'string',},
  cameraChannel: {title: '流ID',order: 9,view: 'text', type: 'string',},
  cameraIp: {title: 'IP',order: 10,view: 'text', type: 'string',},
  cameraPort: {title: '端口',order: 11,view: 'text', type: 'string',},
  account: {title: '账户',order: 12,view: 'text', type: 'string',},
  password: {title: '密码',order: 13,view: 'text', type: 'string',},
  cameraUrl: {title: '摄像机路径',order: 14,view: 'textarea', type: 'string',},
  lng: {title: '经度',order: 15,view: 'text', type: 'string',},
  lat: {title: '纬度',order: 16,view: 'text', type: 'string',},
  videoChannelId: {title: '视频通道编码ID',order: 17,view: 'text', type: 'string',},
  svipUserName: {title: 'SIP用户名',order: 18,view: 'text', type: 'string',},
};

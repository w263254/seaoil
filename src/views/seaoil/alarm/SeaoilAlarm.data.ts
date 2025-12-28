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
    title: '报警设备',
    align: "center",
    dataIndex: 'cameraNo_dictText'
  },
  {
    title: '报警类型',
    align: "center",
    width: 100,
    dataIndex: 'alarmType_dictText'
  },
  {
    title: '报警级别',
    align: "center",
    width: 100,
    dataIndex: 'alarmLevel_dictText'
  },
  {
    title: '报警状态',
    align: "center",
    width: 100,
    dataIndex: 'status_dictText'
  },
  {
    title: '报警时间',
    align: "center",
    dataIndex: 'alarmTime'
  },
  {
    title: '报警图片',
    align: "center",
    dataIndex: 'alarmImg',
    slots: {customRender: "imgSlot"},
    customRender: render.renderAlarmImg
  },
  {
    title: '处理结果',
    align: "center",
    dataIndex: 'handleInfo'
  },
  /* {
    title: '告警视频',
    align: "center",
    dataIndex: 'alarmVideo'
  }, */
];

// 高级查询数据
export const superQuerySchema = {
  type: {title: '告警类型',order: 1,view: 'number', type: 'number',},
  level: {title: '告警级别',order: 2,view: 'number', type: 'number',},
  alarmTime: {title: '告警时间',order: 3,view: 'datetime', type: 'string',},
  status: {title: '告警状态',order: 4,view: 'number', type: 'number',},
  alarmImg: {title: '告警图片',order: 5,view: 'text', type: 'string',},
  alarmVideo: {title: '告警视频',order: 6,view: 'text', type: 'string',},
  belongPlatform: {title: '所属平台',order: 7,view: 'text', type: 'string',},
  belongPoint: {title: '所属点位',order: 8,view: 'text', type: 'string',},
  cameraNo: {title: '告警设备',order: 9,view: 'text', type: 'string',},
};

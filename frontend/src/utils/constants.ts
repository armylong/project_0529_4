export const STATUS_LABELS: Record<string, string> = {
  pending: '待处理',
  meaning_edited: '已编辑',
  confirmed: '已确认',
  conflict: '有冲突',
  published: '已发布',
};

export const STATUS_COLORS: Record<string, string> = {
  pending: 'gray',
  meaning_edited: 'blue',
  confirmed: 'green',
  conflict: 'red',
  published: 'violet',
};

export const CONFIRMATION_STATUS_LABELS: Record<string, string> = {
  pending: '待确认',
  confirmed: '已确认',
  rejected: '已拒绝',
  returned: '已退回',
};

export const CONFIRMATION_STATUS_COLORS: Record<string, string> = {
  pending: 'yellow',
  confirmed: 'green',
  rejected: 'red',
  returned: 'orange',
};

export const MERGE_CHOICE_LABELS: Record<string, string> = {
  keep_original: '保留原版本',
  use_candidate: '使用新版本',
  manual_merge: '手动合并',
};

export const SOURCE_SYSTEMS = [
  '订单管理系统',
  '用户中心',
  '商品中心',
  '支付系统',
  '库存系统',
  '物流系统',
  '营销系统',
  '数据分析平台',
  '风控系统',
  '财务系统',
];

export const OWNER_TEAMS = [
  '订单业务组',
  '用户中心组',
  '商品中心组',
  '支付系统组',
  '库存系统组',
  '物流系统组',
  '营销系统组',
  '数据分析组',
  '风控系统组',
  '财务系统组',
  '数据治理组',
];

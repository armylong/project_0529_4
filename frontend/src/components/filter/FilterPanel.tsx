import { Paper, Title, Stack, Text, Group, Badge, Button, TextInput, Select } from '@mantine/core';
import { useState } from 'react';

interface FilterPanelProps {
  onFilter: (filters: FilterValues) => void;
}

export interface FilterValues {
  sourceSystem?: string;
  status?: string;
  search?: string;
}

export function FilterPanel({ onFilter }: FilterPanelProps) {
  const [filters, setFilters] = useState<FilterValues>({});

  const handleApply = () => {
    onFilter(filters);
  };

  const handleReset = () => {
    setFilters({});
    onFilter({});
  };

  return (
    <Paper p="md" withBorder>
      <Stack gap="md">
        <Title order={5}>筛选条件</Title>
        
        <TextInput
          label="搜索"
          placeholder="输入表名或字段名..."
          value={filters.search || ''}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />

        <Select
          label="来源系统"
          placeholder="选择来源系统"
          value={filters.sourceSystem || null}
          onChange={(value) => setFilters({ ...filters, sourceSystem: value || undefined })}
          data={[
            { value: '订单管理系统', label: '订单管理系统' },
            { value: '用户中心', label: '用户中心' },
            { value: '商品中心', label: '商品中心' },
            { value: '支付系统', label: '支付系统' },
            { value: '库存系统', label: '库存系统' },
            { value: '物流系统', label: '物流系统' },
            { value: '营销系统', label: '营销系统' },
            { value: '数据分析平台', label: '数据分析平台' },
            { value: '风控系统', label: '风控系统' },
            { value: '财务系统', label: '财务系统' },
          ]}
          clearable
        />

        <Select
          label="状态"
          placeholder="选择状态"
          value={filters.status || null}
          onChange={(value) => setFilters({ ...filters, status: value || undefined })}
          data={[
            { value: 'pending', label: '待处理' },
            { value: 'meaning_edited', label: '已编辑' },
            { value: 'confirmed', label: '已确认' },
            { value: 'conflict', label: '有冲突' },
            { value: 'published', label: '已发布' },
          ]}
          clearable
        />

        <Group grow>
          <Button variant="light" onClick={handleReset}>
            重置
          </Button>
          <Button onClick={handleApply}>应用</Button>
        </Group>
      </Stack>
    </Paper>
  );
}

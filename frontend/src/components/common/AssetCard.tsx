import { Paper, Text, Group, Badge, Stack } from '@mantine/core';
import type { FieldAsset } from '@/types/domain';
import { STATUS_COLORS, STATUS_LABELS } from '@/utils/constants';

interface AssetCardProps {
  asset: FieldAsset;
  status: string;
  onClick?: () => void;
  selected?: boolean;
}

export function AssetCard({ asset, status, onClick, selected }: AssetCardProps) {
  return (
    <Paper
      p="sm"
      withBorder
      style={{
        cursor: onClick ? 'pointer' : 'default',
        backgroundColor: selected ? '#e3f2fd' : undefined,
      }}
      onClick={onClick}
    >
      <Stack gap="xs">
        <Group justify="space-between">
          <Text size="sm" fw={500} lineClamp={1}>
            {asset.columnDisplayName}
          </Text>
          <Badge color={STATUS_COLORS[status]} size="sm">
            {STATUS_LABELS[status]}
          </Badge>
        </Group>
        <Text size="xs" c="dimmed" lineClamp={1}>
          {asset.tableDisplayName}
        </Text>
        <Group gap="xs">
          <Text size="xs" c="dimmed">
            {asset.sourceSystem}
          </Text>
          <Text size="xs" c="dimmed">
            •
          </Text>
          <Text size="xs" c="dimmed">
            使用评分: {asset.usageScore}
          </Text>
        </Group>
      </Stack>
    </Paper>
  );
}

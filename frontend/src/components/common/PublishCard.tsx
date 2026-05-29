import { Paper, Text, Group, Badge, Stack } from '@mantine/core';
import type { PublishRecord } from '@/types/domain';

interface PublishCardProps {
  record: PublishRecord;
  onClick?: () => void;
}

export function PublishCard({ record, onClick }: PublishCardProps) {
  return (
    <Paper
      p="sm"
      withBorder
      style={{ cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
    >
      <Stack gap="xs">
        <Group justify="space-between">
          <Text size="sm" fw={500}>
            {record.publishNo}
          </Text>
          <Badge size="sm">{record.includedAssetKeys.length} 个字段</Badge>
        </Group>
        <Text size="xs" c="dimmed" lineClamp={2}>
          {record.releaseNote}
        </Text>
        <Group gap="xs">
          <Text size="xs" c="dimmed">
            {record.publishedBy}
          </Text>
          <Text size="xs" c="dimmed">
            •
          </Text>
          <Text size="xs" c="dimmed">
            {new Date(record.publishedAt).toLocaleString('zh-CN')}
          </Text>
        </Group>
      </Stack>
    </Paper>
  );
}

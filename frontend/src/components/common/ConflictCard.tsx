import { Paper, Text, Group, Badge, Stack } from '@mantine/core';
import type { ConflictMerge } from '@/types/domain';
import { MERGE_CHOICE_LABELS } from '@/utils/constants';

interface ConflictCardProps {
  conflict: ConflictMerge;
  onResolve?: () => void;
}

export function ConflictCard({ conflict, onResolve }: ConflictCardProps) {
  const isResolved = conflict.resolvedAt !== null;

  return (
    <Paper
      p="sm"
      withBorder
      style={{ borderColor: isResolved ? undefined : '#ff6b6b' }}
    >
      <Stack gap="xs">
        <Group justify="space-between">
          <Text size="sm" fw={500}>
            {conflict.assetKey}
          </Text>
          <Badge color={isResolved ? 'green' : 'red'} size="sm">
            {isResolved ? '已解决' : '待处理'}
          </Badge>
        </Group>
        <Text size="xs" c="dimmed" lineClamp={2}>
          {conflict.conflictReason}
        </Text>
        {conflict.mergeChoice && (
          <Text size="xs" c="dimmed">
            处理方式: {MERGE_CHOICE_LABELS[conflict.mergeChoice]}
          </Text>
        )}
        {!isResolved && onResolve && (
          <Text
            size="xs"
            c="blue"
            style={{ cursor: 'pointer' }}
            onClick={onResolve}
          >
            点击解决冲突
          </Text>
        )}
      </Stack>
    </Paper>
  );
}

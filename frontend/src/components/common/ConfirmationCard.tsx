import { Paper, Text, Group, Badge, Stack, Button } from '@mantine/core';
import type { ConfirmationTask } from '@/types/domain';
import { CONFIRMATION_STATUS_COLORS, CONFIRMATION_STATUS_LABELS } from '@/utils/constants';

interface ConfirmationCardProps {
  task: ConfirmationTask;
  onConfirm?: () => void;
  onReject?: () => void;
  onReturn?: () => void;
}

export function ConfirmationCard({ task, onConfirm, onReject, onReturn }: ConfirmationCardProps) {
  return (
    <Paper p="sm" withBorder>
      <Stack gap="xs">
        <Group justify="space-between">
          <Text size="sm" fw={500}>
            {task.assetKey}
          </Text>
          <Badge color={CONFIRMATION_STATUS_COLORS[task.status]} size="sm">
            {CONFIRMATION_STATUS_LABELS[task.status]}
          </Badge>
        </Group>
        <Text size="xs" c="dimmed">
          负责团队: {task.ownerTeam}
        </Text>
        <Text size="xs" c="dimmed">
          负责人: {task.assigneeNo}
        </Text>
        {task.status === 'pending' && (
          <Group gap="xs" mt="xs">
            <Button size="xs" color="green" onClick={onConfirm}>
              确认
            </Button>
            <Button size="xs" color="orange" variant="light" onClick={onReturn}>
              退回
            </Button>
            <Button size="xs" color="red" variant="light" onClick={onReject}>
              拒绝
            </Button>
          </Group>
        )}
      </Stack>
    </Paper>
  );
}

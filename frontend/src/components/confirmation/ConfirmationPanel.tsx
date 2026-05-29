import { useState } from 'react';
import {
  Paper,
  Title,
  Text,
  Button,
  Stack,
  Group,
  Badge,
  Textarea,
  Divider,
  Box,
  Loader,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { ConfirmationTask } from '@/types/domain';
import { confirmationApi } from '@/services/api';

interface ConfirmationPanelProps {
  task: ConfirmationTask | null;
  onConfirmed: () => void;
}

const statusColors: Record<string, string> = {
  pending: 'yellow',
  confirmed: 'green',
  rejected: 'red',
  returned: 'orange',
};

const statusLabels: Record<string, string> = {
  pending: '待确认',
  confirmed: '已确认',
  rejected: '已拒绝',
  returned: '已退回',
};

export function ConfirmationPanel({ task, onConfirmed }: ConfirmationPanelProps) {
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConfirm = async (status: 'confirmed' | 'rejected' | 'returned') => {
    if (!task) return;

    setLoading(true);
    try {
      await confirmationApi.confirm(task.assetKey, {
        status,
        confirmComment: comment || undefined,
      });

      notifications.show({
        title: '操作成功',
        message: status === 'confirmed' ? '字段已确认' : `字段已${statusLabels[status]}`,
        color: status === 'confirmed' ? 'green' : 'orange',
      });

      onConfirmed();
      setComment('');
    } catch (error) {
      notifications.show({
        title: '操作失败',
        message: error instanceof Error ? error.message : '未知错误',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!task) {
    return (
      <Paper p="md" withBorder>
        <Text c="dimmed" ta="center">
          暂无确认任务
        </Text>
      </Paper>
    );
  }

  return (
    <Paper p="md" withBorder>
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={5}>确认任务</Title>
          <Badge color={statusColors[task.status]}>{statusLabels[task.status]}</Badge>
        </Group>

        <Divider />

        <Group>
          <Text size="sm" c="dimmed">
            负责团队: {task.ownerTeam}
          </Text>
          <Text size="sm" c="dimmed">
            负责人: {task.assigneeNo}
          </Text>
        </Group>

        <Text size="sm" c="dimmed">
          请求时间: {new Date(task.requestedAt).toLocaleString('zh-CN')}
        </Text>

        {task.confirmedAt && (
          <Text size="sm" c="dimmed">
            确认时间: {new Date(task.confirmedAt).toLocaleString('zh-CN')}
          </Text>
        )}

        {task.confirmComment && (
          <Box>
            <Text size="sm" fw={500}>
              确认意见:
            </Text>
            <Text size="sm" c="dimmed">
              {task.confirmComment}
            </Text>
          </Box>
        )}

        {task.status === 'pending' && (
          <>
            <Divider />

            <Textarea
              label="确认意见"
              placeholder="可选：填写确认意见..."
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <Group grow>
              <Button
                color="green"
                onClick={() => handleConfirm('confirmed')}
                loading={loading}
              >
                确认通过
              </Button>
              <Button
                color="orange"
                variant="light"
                onClick={() => handleConfirm('returned')}
                loading={loading}
              >
                退回修改
              </Button>
              <Button
                color="red"
                variant="light"
                onClick={() => handleConfirm('rejected')}
                loading={loading}
              >
                拒绝
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Paper>
  );
}

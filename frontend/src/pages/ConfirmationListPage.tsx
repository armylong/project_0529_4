import { useEffect, useState } from 'react';
import { Container, Title, Stack, Paper, Text, Group, Badge, Loader, ScrollArea, Button } from '@mantine/core';
import { ConfirmationCard } from '@/components/common/ConfirmationCard';
import { confirmationApi } from '@/services/api';
import type { ConfirmationTask } from '@/types/domain';

export function ConfirmationListPage() {
  const [tasks, setTasks] = useState<ConfirmationTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const data = await confirmationApi.getAll({ limit: 100 });
      setTasks(data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (assetKey: string) => {
    try {
      await confirmationApi.confirm(assetKey, { status: 'confirmed', confirmComment: '确认通过' });
      loadTasks();
    } catch (error) {
      console.error('Failed to confirm:', error);
    }
  };

  const handleReject = async (assetKey: string) => {
    try {
      await confirmationApi.confirm(assetKey, { status: 'rejected', confirmComment: '拒绝' });
      loadTasks();
    } catch (error) {
      console.error('Failed to reject:', error);
    }
  };

  const handleReturn = async (assetKey: string) => {
    try {
      await confirmationApi.confirm(assetKey, { status: 'returned', confirmComment: '需要修改' });
      loadTasks();
    } catch (error) {
      console.error('Failed to return:', error);
    }
  };

  if (loading) {
    return (
      <Container size="lg" py="xl">
        <Group justify="center">
          <Loader size="lg" />
        </Group>
      </Container>
    );
  }

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status !== 'pending');

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <Title order={2}>确认中心</Title>
          <Badge size="lg">{pendingTasks.length} 待处理</Badge>
        </Group>

        <Paper p="md" withBorder>
          <Title order={4} mb="md">
            待确认任务
          </Title>
          <ScrollArea h={400}>
            <Stack gap="xs">
              {pendingTasks.length === 0 ? (
                <Text c="dimmed" ta="center">
                  暂无待确认任务
                </Text>
              ) : (
                pendingTasks.map(task => (
                  <ConfirmationCard
                    key={task.assetKey}
                    task={task}
                    onConfirm={() => handleConfirm(task.assetKey)}
                    onReject={() => handleReject(task.assetKey)}
                    onReturn={() => handleReturn(task.assetKey)}
                  />
                ))
              )}
            </Stack>
          </ScrollArea>
        </Paper>

        <Paper p="md" withBorder>
          <Title order={4} mb="md">
            已处理任务
          </Title>
          <ScrollArea h={300}>
            <Stack gap="xs">
              {completedTasks.length === 0 ? (
                <Text c="dimmed" ta="center">
                  暂无已处理任务
                </Text>
              ) : (
                completedTasks.map(task => (
                  <ConfirmationCard key={task.assetKey} task={task} />
                ))
              )}
            </Stack>
          </ScrollArea>
        </Paper>
      </Stack>
    </Container>
  );
}

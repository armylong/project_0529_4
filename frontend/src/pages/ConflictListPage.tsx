import { useEffect, useState } from 'react';
import { Container, Title, Stack, Paper, Text, Group, Badge, Loader, ScrollArea } from '@mantine/core';
import { ConflictCard } from '@/components/common/ConflictCard';
import { conflictApi } from '@/services/api';
import type { ConflictMerge } from '@/types/domain';

export function ConflictListPage() {
  const [conflicts, setConflicts] = useState<ConflictMerge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConflicts();
  }, []);

  const loadConflicts = async () => {
    try {
      const data = await conflictApi.getAll({ resolved: false });
      setConflicts(data);
    } catch (error) {
      console.error('Failed to load conflicts:', error);
    } finally {
      setLoading(false);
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

  const unresolvedConflicts = conflicts.filter(c => !c.resolvedAt);
  const resolvedConflicts = conflicts.filter(c => c.resolvedAt);

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <Title order={2}>冲突合并器</Title>
          <Badge size="lg" color="red">
            {unresolvedConflicts.length} 待处理
          </Badge>
        </Group>

        <Paper p="md" withBorder>
          <Title order={4} mb="md">
            待处理冲突
          </Title>
          <ScrollArea h={400}>
            <Stack gap="xs">
              {unresolvedConflicts.length === 0 ? (
                <Text c="dimmed" ta="center">
                  暂无待处理冲突
                </Text>
              ) : (
                unresolvedConflicts.map(conflict => (
                  <ConflictCard key={conflict.assetKey} conflict={conflict} />
                ))
              )}
            </Stack>
          </ScrollArea>
        </Paper>

        <Paper p="md" withBorder>
          <Title order={4} mb="md">
            已解决冲突
          </Title>
          <ScrollArea h={300}>
            <Stack gap="xs">
              {resolvedConflicts.length === 0 ? (
                <Text c="dimmed" ta="center">
                  暂无已解决冲突
                </Text>
              ) : (
                resolvedConflicts.map(conflict => (
                  <ConflictCard key={conflict.assetKey} conflict={conflict} />
                ))
              )}
            </Stack>
          </ScrollArea>
        </Paper>
      </Stack>
    </Container>
  );
}

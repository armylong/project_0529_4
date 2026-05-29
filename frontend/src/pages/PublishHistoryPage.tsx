import { useEffect, useState } from 'react';
import { Container, Title, Stack, Paper, Text, Group, Badge, Loader, ScrollArea } from '@mantine/core';
import { PublishCard } from '@/components/common/PublishCard';
import { publishApi } from '@/services/api';
import type { PublishRecord } from '@/types/domain';

export function PublishHistoryPage() {
  const [records, setRecords] = useState<PublishRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const data = await publishApi.getAll({ limit: 100 });
      setRecords(data);
    } catch (error) {
      console.error('Failed to load records:', error);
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

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <Title order={2}>发布历史</Title>
          <Badge size="lg">{records.length} 条记录</Badge>
        </Group>

        <Paper p="md" withBorder>
          <ScrollArea h={600}>
            <Stack gap="xs">
              {records.length === 0 ? (
                <Text c="dimmed" ta="center">
                  暂无发布记录
                </Text>
              ) : (
                records.map(record => (
                  <PublishCard key={record.publishNo} record={record} />
                ))
              )}
            </Stack>
          </ScrollArea>
        </Paper>
      </Stack>
    </Container>
  );
}

import { useEffect, useState } from 'react';
import { Container, Title, Stack, Grid, Paper, Text, Group, Badge, Loader } from '@mantine/core';
import { StatCard } from '@/components/common/StatCard';
import { assetApi } from '@/services/api';
import type { CompletenessStats } from '@/types/domain';

export function DashboardPage() {
  const [stats, setStats] = useState<CompletenessStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await assetApi.getCompleteness();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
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

  if (!stats) {
    return (
      <Container size="lg" py="xl">
        <Text c="dimmed" ta="center">
          无法加载统计数据
        </Text>
      </Container>
    );
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Title order={2}>完整率仪表盘</Title>

        <Grid>
          <Grid.Col span={3}>
            <StatCard title="总字段数" value={stats.totalAssets} color="gray" />
          </Grid.Col>
          <Grid.Col span={3}>
            <StatCard title="已释义" value={stats.meaningCompleted} color="blue" />
          </Grid.Col>
          <Grid.Col span={3}>
            <StatCard title="已确认" value={stats.confirmedCount} color="green" />
          </Grid.Col>
          <Grid.Col span={3}>
            <StatCard title="已发布" value={stats.publishedCount} color="violet" />
          </Grid.Col>
        </Grid>

        <Paper p="md" withBorder>
          <Stack gap="md">
            <Title order={4}>加权完整率</Title>
            <Group justify="space-between">
              <Text size="xl" fw={700}>
                {stats.weightedCompleteness.toFixed(1)}%
              </Text>
              <Badge size="lg" color={stats.weightedCompleteness > 80 ? 'green' : 'orange'}>
                {stats.weightedCompleteness > 80 ? '良好' : '需改进'}
              </Badge>
            </Group>
          </Stack>
        </Paper>

        <Grid>
          <Grid.Col span={6}>
            <Paper p="md" withBorder>
              <Title order={5} mb="md">
                按系统统计
              </Title>
              <Stack gap="xs">
                {Object.entries(stats.bySourceSystem).map(([system, data]) => (
                  <Group key={system} justify="space-between">
                    <Text size="sm">{system}</Text>
                    <Text size="sm" c="dimmed">
                      {data.completed} / {data.total}
                    </Text>
                  </Group>
                ))}
              </Stack>
            </Paper>
          </Grid.Col>
          <Grid.Col span={6}>
            <Paper p="md" withBorder>
              <Title order={5} mb="md">
                按团队统计
              </Title>
              <Stack gap="xs">
                {Object.entries(stats.byOwnerTeam).map(([team, data]) => (
                  <Group key={team} justify="space-between">
                    <Text size="sm">{team}</Text>
                    <Text size="sm" c="dimmed">
                      {data.completed} / {data.total}
                    </Text>
                  </Group>
                ))}
              </Stack>
            </Paper>
          </Grid.Col>
        </Grid>
      </Stack>
    </Container>
  );
}

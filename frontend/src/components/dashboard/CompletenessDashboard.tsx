import { useEffect, useState } from 'react';
import {
  Paper,
  Title,
  Text,
  Stack,
  Group,
  Progress,
  Grid,
  Box,
  Loader,
} from '@mantine/core';
import type { CompletenessStats } from '@/types/domain';
import { assetApi } from '@/services/api';

export function CompletenessDashboard() {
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
      <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
        <Loader size="lg" />
      </Box>
    );
  }

  if (!stats) {
    return (
      <Paper p="md" withBorder>
        <Text c="dimmed">无法加载统计数据</Text>
      </Paper>
    );
  }

  const meaningRate = stats.totalAssets > 0 ? (stats.meaningCompleted / stats.totalAssets) * 100 : 0;
  const confirmRate = stats.meaningCompleted > 0 ? (stats.confirmedCount / stats.meaningCompleted) * 100 : 0;
  const publishRate = stats.confirmedCount > 0 ? (stats.publishedCount / stats.confirmedCount) * 100 : 0;

  return (
    <Paper p="md" withBorder>
      <Stack gap="md">
        <Title order={4}>完整率仪表盘</Title>

        <Group grow>
          <Box>
            <Text size="sm" c="dimmed">
              总字段数
            </Text>
            <Text size="xl" fw={700}>
              {stats.totalAssets}
            </Text>
          </Box>
          <Box>
            <Text size="sm" c="dimmed">
              已释义
            </Text>
            <Text size="xl" fw={700} c="blue">
              {stats.meaningCompleted}
            </Text>
          </Box>
          <Box>
            <Text size="sm" c="dimmed">
              已确认
            </Text>
            <Text size="xl" fw={700} c="green">
              {stats.confirmedCount}
            </Text>
          </Box>
          <Box>
            <Text size="sm" c="dimmed">
              已发布
            </Text>
            <Text size="xl" fw={700} c="violet">
              {stats.publishedCount}
            </Text>
          </Box>
        </Group>

        <Box>
          <Group justify="space-between" mb="xs">
            <Text size="sm">加权完整率</Text>
            <Text size="sm" fw={500}>
              {stats.weightedCompleteness.toFixed(1)}%
            </Text>
          </Group>
          <Progress value={stats.weightedCompleteness} size="lg" color="violet" />
        </Box>

        <Grid>
          <Grid.Col span={4}>
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                释义进度
              </Text>
              <Progress value={meaningRate} size="sm" color="blue" />
              <Text size="xs" c="dimmed" mt="xs">
                {meaningRate.toFixed(1)}%
              </Text>
            </Box>
          </Grid.Col>
          <Grid.Col span={4}>
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                确认进度
              </Text>
              <Progress value={confirmRate} size="sm" color="green" />
              <Text size="xs" c="dimmed" mt="xs">
                {confirmRate.toFixed(1)}%
              </Text>
            </Box>
          </Grid.Col>
          <Grid.Col span={4}>
            <Box>
              <Text size="xs" c="dimmed" mb="xs">
                发布进度
              </Text>
              <Progress value={publishRate} size="sm" color="violet" />
              <Text size="xs" c="dimmed" mt="xs">
                {publishRate.toFixed(1)}%
              </Text>
            </Box>
          </Grid.Col>
        </Grid>

        <Box>
          <Text size="sm" fw={500} mb="xs">
            按系统统计
          </Text>
          <Stack gap="xs">
            {Object.entries(stats.bySourceSystem).map(([system, data]) => (
              <Group key={system} justify="space-between">
                <Text size="xs">{system}</Text>
                <Text size="xs" c="dimmed">
                  {data.completed} / {data.total}
                </Text>
              </Group>
            ))}
          </Stack>
        </Box>
      </Stack>
    </Paper>
  );
}

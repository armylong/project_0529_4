import { Paper, Text, Group, Progress, Stack } from '@mantine/core';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  progress?: number;
  color?: string;
}

export function StatCard({ title, value, subtitle, progress, color = 'blue' }: StatCardProps) {
  return (
    <Paper p="md" withBorder>
      <Stack gap="xs">
        <Text size="sm" c="dimmed">
          {title}
        </Text>
        <Text size="xl" fw={700} c={color}>
          {value}
        </Text>
        {subtitle && (
          <Text size="xs" c="dimmed">
            {subtitle}
          </Text>
        )}
        {progress !== undefined && (
          <Progress value={progress} size="sm" color={color} />
        )}
      </Stack>
    </Paper>
  );
}

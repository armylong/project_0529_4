import { Paper, Text, Stack, Badge, Group } from '@mantine/core';
import type { MeaningVersion } from '@/types/domain';

interface VersionCardProps {
  version: MeaningVersion;
  isLatest?: boolean;
}

export function VersionCard({ version, isLatest }: VersionCardProps) {
  return (
    <Paper p="sm" withBorder>
      <Stack gap="xs">
        <Group justify="space-between">
          <Text size="sm" fw={500}>
            版本 {version.versionNo}
          </Text>
          {isLatest && (
            <Badge size="sm" color="blue">
              最新
            </Badge>
          )}
        </Group>
        <Text size="xs" lineClamp={3}>
          {version.meaningText}
        </Text>
        {version.businessFormula && (
          <Text size="xs" c="dimmed">
            公式: {version.businessFormula}
          </Text>
        )}
        {version.exampleSentence && (
          <Text size="xs" c="dimmed">
            示例: {version.exampleSentence}
          </Text>
        )}
        <Group gap="xs">
          <Text size="xs" c="dimmed">
            {version.editedBy}
          </Text>
          <Text size="xs" c="dimmed">
            •
          </Text>
          <Text size="xs" c="dimmed">
            {new Date(version.editedAt).toLocaleString('zh-CN')}
          </Text>
        </Group>
      </Stack>
    </Paper>
  );
}

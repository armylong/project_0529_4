import { useEffect, useState } from 'react';
import {
  Paper,
  Title,
  Text,
  Stack,
  Timeline,
  Badge,
  Box,
  Loader,
  Group,
} from '@mantine/core';
import { IconGitCommit, IconCheck, IconX, IconEdit } from '@tabler/icons-react';
import type { MeaningVersion, ConfirmationTask } from '@/types/domain';
import { meaningApi, confirmationApi } from '@/services/api';

interface VersionTimelineProps {
  assetKey: string | null;
}

export function VersionTimeline({ assetKey }: VersionTimelineProps) {
  const [versions, setVersions] = useState<MeaningVersion[]>([]);
  const [confirmation, setConfirmation] = useState<ConfirmationTask | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (assetKey) {
      loadData(assetKey);
    }
  }, [assetKey]);

  const loadData = async (key: string) => {
    setLoading(true);
    try {
      const [versionData, taskData] = await Promise.all([
        meaningApi.getVersions(key),
        confirmationApi.getByAssetKey(key).catch(() => null),
      ]);
      setVersions(versionData);
      setConfirmation(taskData);
    } catch (error) {
      console.error('Failed to load timeline:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!assetKey) {
    return (
      <Paper p="md" withBorder>
        <Text c="dimmed" ta="center">
          请选择一个字段查看版本时间线
        </Text>
      </Paper>
    );
  }

  if (loading) {
    return (
      <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
        <Loader size="lg" />
      </Box>
    );
  }

  return (
    <Paper p="md" withBorder>
      <Stack gap="md">
        <Title order={4}>版本时间线</Title>

        <Timeline active={versions.length} bulletSize={24} lineWidth={2}>
          {versions.map((version, index) => (
            <Timeline.Item
              key={`${version.assetKey}-${version.versionNo}`}
              bullet={<IconEdit size={12} />}
              title={`版本 ${version.versionNo}`}
            >
              <Group mb="xs">
                <Text size="sm" c="dimmed">
                  {version.editedBy}
                </Text>
                <Text size="xs" c="dimmed">
                  {new Date(version.editedAt).toLocaleString('zh-CN')}
                </Text>
              </Group>
              <Text size="sm" lineClamp={2}>
                {version.meaningText}
              </Text>
              {index === 0 && confirmation && (
                <Badge
                  size="sm"
                  color={confirmation.status === 'confirmed' ? 'green' : confirmation.status === 'rejected' ? 'red' : 'yellow'}
                  mt="xs"
                >
                  {confirmation.status === 'confirmed' ? '已确认' : confirmation.status === 'rejected' ? '已拒绝' : '待确认'}
                </Badge>
              )}
            </Timeline.Item>
          ))}

          {confirmation && confirmation.status === 'confirmed' && (
            <Timeline.Item
              bullet={<IconCheck size={12} />}
              title="确认通过"
              color="green"
            >
              <Text size="sm" c="dimmed">
                {confirmation.ownerTeam} - {confirmation.assigneeNo}
              </Text>
              <Text size="xs" c="dimmed">
                {new Date(confirmation.confirmedAt!).toLocaleString('zh-CN')}
              </Text>
              {confirmation.confirmComment && (
                <Text size="sm" mt="xs">
                  {confirmation.confirmComment}
                </Text>
              )}
            </Timeline.Item>
          )}

          {confirmation && confirmation.status === 'rejected' && (
            <Timeline.Item
              bullet={<IconX size={12} />}
              title="已拒绝"
              color="red"
            >
              <Text size="sm" c="dimmed">
                {confirmation.ownerTeam} - {confirmation.assigneeNo}
              </Text>
              <Text size="xs" c="dimmed">
                {new Date(confirmation.confirmedAt!).toLocaleString('zh-CN')}
              </Text>
              {confirmation.confirmComment && (
                <Text size="sm" mt="xs">
                  {confirmation.confirmComment}
                </Text>
              )}
            </Timeline.Item>
          )}
        </Timeline>

        {versions.length === 0 && (
          <Text c="dimmed" ta="center">
            暂无版本历史
          </Text>
        )}
      </Stack>
    </Paper>
  );
}

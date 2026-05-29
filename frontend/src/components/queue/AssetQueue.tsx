import { useEffect } from 'react';
import { Box, Text, Badge, Group, Stack, ScrollArea, Loader, Paper } from '@mantine/core';
import { IconDatabase } from '@tabler/icons-react';
import type { AssetWithStatus } from '@/types/domain';

interface AssetQueueProps {
  assets: AssetWithStatus[];
  selectedAssetKey: string | null;
  onSelect: (assetKey: string) => void;
  loading: boolean;
}

const statusColors: Record<string, string> = {
  pending: 'gray',
  meaning_edited: 'blue',
  confirmed: 'green',
  conflict: 'red',
  published: 'violet',
};

const statusLabels: Record<string, string> = {
  pending: '待处理',
  meaning_edited: '已编辑',
  confirmed: '已确认',
  conflict: '有冲突',
  published: '已发布',
};

export function AssetQueue({ assets, selectedAssetKey, onSelect, loading }: AssetQueueProps) {
  if (loading) {
    return (
      <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Loader size="lg" />
      </Box>
    );
  }

  return (
    <ScrollArea h={600}>
      <Stack gap="xs">
        {assets.map(asset => (
          <Paper
            key={asset.assetKey}
            p="sm"
            withBorder
            style={{
              cursor: 'pointer',
              backgroundColor: selectedAssetKey === asset.assetKey ? '#e3f2fd' : undefined,
            }}
            onClick={() => onSelect(asset.assetKey)}
          >
            <Group justify="space-between" mb="xs">
              <Group gap="xs">
                <IconDatabase size={16} />
                <Text size="sm" fw={500} lineClamp={1}>
                  {asset.columnDisplayName}
                </Text>
              </Group>
              <Badge color={statusColors[asset.status]} size="sm">
                {statusLabels[asset.status]}
              </Badge>
            </Group>
            <Text size="xs" c="dimmed" lineClamp={1}>
              {asset.tableDisplayName}
            </Text>
            <Group gap="xs" mt="xs">
              <Text size="xs" c="dimmed">
                使用评分: {asset.usageScore}
              </Text>
              {asset.hasConflict && (
                <Badge color="red" size="xs">
                  冲突
                </Badge>
              )}
            </Group>
          </Paper>
        ))}
      </Stack>
    </ScrollArea>
  );
}

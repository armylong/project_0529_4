import { useEffect, useState } from 'react';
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
  Checkbox,
  ScrollArea,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { PublishRecord } from '@/types/domain';
import { publishApi } from '@/services/api';

export function PublishPreview() {
  const [publishableAssets, setPublishableAssets] = useState<string[]>([]);
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [releaseNote, setReleaseNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishHistory, setPublishHistory] = useState<PublishRecord[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [assets, history] = await Promise.all([
        publishApi.getPublishableAssets(),
        publishApi.getAll({ limit: 10 }),
      ]);
      setPublishableAssets(assets);
      setPublishHistory(history);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    if (selectedAssets.length === 0) {
      notifications.show({
        title: '错误',
        message: '请选择要发布的字段',
        color: 'red',
      });
      return;
    }

    if (!releaseNote.trim()) {
      notifications.show({
        title: '错误',
        message: '请填写发布说明',
        color: 'red',
      });
      return;
    }

    setPublishing(true);
    try {
      await publishApi.create({
        includedAssetKeys: selectedAssets,
        releaseNote,
        publishedBy: '当前用户',
      });

      notifications.show({
        title: '发布成功',
        message: `已发布 ${selectedAssets.length} 个字段`,
        color: 'green',
      });

      setSelectedAssets([]);
      setReleaseNote('');
      loadData();
    } catch (error) {
      notifications.show({
        title: '发布失败',
        message: error instanceof Error ? error.message : '未知错误',
        color: 'red',
      });
    } finally {
      setPublishing(false);
    }
  };

  const toggleAsset = (assetKey: string) => {
    setSelectedAssets(prev =>
      prev.includes(assetKey) ? prev.filter(k => k !== assetKey) : [...prev, assetKey]
    );
  };

  const selectAll = () => {
    setSelectedAssets(publishableAssets);
  };

  const deselectAll = () => {
    setSelectedAssets([]);
  };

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
        <Title order={4}>发布预览</Title>

        <Divider />

        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            可发布字段: {publishableAssets.length}
          </Text>
          <Group gap="xs">
            <Button size="xs" variant="light" onClick={selectAll}>
              全选
            </Button>
            <Button size="xs" variant="light" onClick={deselectAll}>
              取消全选
            </Button>
          </Group>
        </Group>

        <ScrollArea h={200}>
          <Stack gap="xs">
            {publishableAssets.map(assetKey => (
              <Checkbox
                key={assetKey}
                label={assetKey}
                checked={selectedAssets.includes(assetKey)}
                onChange={() => toggleAsset(assetKey)}
              />
            ))}
            {publishableAssets.length === 0 && (
              <Text c="dimmed" ta="center">
                暂无可发布字段
              </Text>
            )}
          </Stack>
        </ScrollArea>

        <Textarea
          label="发布说明"
          placeholder="请输入本次发布的说明..."
          rows={3}
          value={releaseNote}
          onChange={e => setReleaseNote(e.target.value)}
        />

        <Button
          onClick={handlePublish}
          loading={publishing}
          disabled={selectedAssets.length === 0}
          fullWidth
        >
          发布选中字段 ({selectedAssets.length})
        </Button>

        <Divider label="发布历史" labelPosition="center" />

        <Stack gap="xs">
          {publishHistory.slice(0, 5).map(record => (
            <Paper key={record.publishNo} p="xs" withBorder>
              <Group justify="space-between">
                <Text size="sm" fw={500}>
                  {record.publishNo}
                </Text>
                <Badge size="sm">{record.includedAssetKeys.length} 个字段</Badge>
              </Group>
              <Text size="xs" c="dimmed" mt="xs">
                {record.releaseNote}
              </Text>
              <Text size="xs" c="dimmed">
                {record.publishedBy} - {new Date(record.publishedAt).toLocaleString('zh-CN')}
              </Text>
            </Paper>
          ))}
        </Stack>
      </Stack>
    </Paper>
  );
}

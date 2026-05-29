import { useState } from 'react';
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
  Radio,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { ConflictMerge } from '@/types/domain';
import { conflictApi } from '@/services/api';

interface ConflictMergerProps {
  conflict: ConflictMerge | null;
  currentMeaningText: string | null;
  onResolved: () => void;
}

export function ConflictMerger({ conflict, currentMeaningText, onResolved }: ConflictMergerProps) {
  const [mergeChoice, setMergeChoice] = useState<'keep_original' | 'use_candidate' | 'manual_merge'>('manual_merge');
  const [finalText, setFinalText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResolve = async () => {
    if (!conflict) return;

    if (mergeChoice === 'manual_merge' && !finalText.trim()) {
      notifications.show({
        title: '错误',
        message: '请输入合并后的文本',
        color: 'red',
      });
      return;
    }

    setLoading(true);
    try {
      await conflictApi.resolve(conflict.assetKey, {
        candidateMeaningId: conflict.candidateMeaningId,
        mergeChoice,
        finalText: mergeChoice === 'manual_merge' ? finalText : currentMeaningText || '',
      });

      notifications.show({
        title: '解决成功',
        message: '冲突已解决',
        color: 'green',
      });

      onResolved();
      setFinalText('');
    } catch (error) {
      notifications.show({
        title: '解决失败',
        message: error instanceof Error ? error.message : '未知错误',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!conflict) {
    return null;
  }

  if (conflict.resolvedAt) {
    return (
      <Paper p="md" withBorder>
        <Stack gap="md">
          <Group justify="space-between">
            <Title order={5}>冲突已解决</Title>
            <Badge color="green">已处理</Badge>
          </Group>
          <Text size="sm" c="dimmed">
            解决时间: {new Date(conflict.resolvedAt).toLocaleString('zh-CN')}
          </Text>
          <Text size="sm" c="dimmed">
            处理方式: {conflict.mergeChoice === 'keep_original' ? '保留原版' : conflict.mergeChoice === 'use_candidate' ? '使用新版本' : '手动合并'}
          </Text>
        </Stack>
      </Paper>
    );
  }

  return (
    <Paper p="md" withBorder style={{ borderColor: '#ff6b6b' }}>
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={5} c="red">
            冲突提示
          </Title>
          <Badge color="red">需要处理</Badge>
        </Group>

        <Divider />

        <Box>
          <Text size="sm" fw={500} mb="xs">
            冲突原因:
          </Text>
          <Text size="sm" c="dimmed">
            {conflict.conflictReason}
          </Text>
        </Box>

        <Divider />

        <Radio.Group
          label="选择处理方式"
          value={mergeChoice}
          onChange={(value) => setMergeChoice(value as typeof mergeChoice)}
        >
          <Stack gap="xs">
            <Radio value="keep_original" label="保留原版本" />
            <Radio value="use_candidate" label="使用新版本" />
            <Radio value="manual_merge" label="手动合并" />
          </Stack>
        </Radio.Group>

        {mergeChoice === 'manual_merge' && (
          <Textarea
            label="合并后的文本"
            placeholder="请输入合并后的释义文本..."
            rows={4}
            value={finalText}
            onChange={(e) => setFinalText(e.target.value)}
          />
        )}

        <Button color="red" onClick={handleResolve} loading={loading} fullWidth>
          解决冲突
        </Button>
      </Stack>
    </Paper>
  );
}

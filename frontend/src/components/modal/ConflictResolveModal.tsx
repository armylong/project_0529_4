import { Paper, Title, Stack, Text, Group, Badge, Button, Modal, Textarea, Radio } from '@mantine/core';
import { useState } from 'react';
import type { ConflictMerge } from '@/types/domain';

interface ConflictResolveModalProps {
  conflict: ConflictMerge | null;
  opened: boolean;
  onClose: () => void;
  onResolve: (data: { mergeChoice: string; finalText: string }) => void;
}

export function ConflictResolveModal({ conflict, opened, onClose, onResolve }: ConflictResolveModalProps) {
  const [mergeChoice, setMergeChoice] = useState<string>('manual_merge');
  const [finalText, setFinalText] = useState('');

  const handleResolve = () => {
    onResolve({ mergeChoice, finalText });
    setFinalText('');
    onClose();
  };

  if (!conflict) return null;

  return (
    <Modal opened={opened} onClose={onClose} title="解决冲突" size="lg">
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          冲突原因: {conflict.conflictReason}
        </Text>

        <Radio.Group
          label="选择处理方式"
          value={mergeChoice}
          onChange={setMergeChoice}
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

        <Group justify="flex-end">
          <Button variant="light" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleResolve}>
            确认解决
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

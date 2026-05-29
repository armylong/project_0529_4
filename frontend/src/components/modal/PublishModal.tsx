import { Paper, Title, Stack, Text, Group, Badge, Button, Modal, Textarea, TextInput } from '@mantine/core';
import { useState } from 'react';

interface PublishModalProps {
  opened: boolean;
  onClose: () => void;
  onPublish: (data: { releaseNote: string; publishedBy: string }) => void;
  selectedCount: number;
}

export function PublishModal({ opened, onClose, onPublish, selectedCount }: PublishModalProps) {
  const [releaseNote, setReleaseNote] = useState('');
  const [publishedBy, setPublishedBy] = useState('当前用户');

  const handlePublish = () => {
    onPublish({ releaseNote, publishedBy });
    setReleaseNote('');
    onClose();
  };

  return (
    <Modal opened={opened} onClose={onClose} title="发布字段" size="lg">
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          已选择 {selectedCount} 个字段进行发布
        </Text>

        <TextInput
          label="发布人"
          placeholder="请输入发布人姓名"
          value={publishedBy}
          onChange={(e) => setPublishedBy(e.target.value)}
          required
        />

        <Textarea
          label="发布说明"
          placeholder="请输入本次发布的说明..."
          rows={4}
          value={releaseNote}
          onChange={(e) => setReleaseNote(e.target.value)}
          required
        />

        <Group justify="flex-end">
          <Button variant="light" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handlePublish} disabled={!releaseNote.trim() || !publishedBy.trim()}>
            确认发布
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

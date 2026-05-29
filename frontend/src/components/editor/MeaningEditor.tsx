import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Title,
  Text,
  TextInput,
  Textarea,
  Button,
  Stack,
  Group,
  Badge,
  Divider,
  Loader,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import type { AssetWithStatus, MeaningVersion } from '@/types/domain';
import { meaningApi } from '@/services/api';

interface MeaningEditorProps {
  asset: AssetWithStatus | null;
  onMeaningSaved: () => void;
}

export function MeaningEditor({ asset, onMeaningSaved }: MeaningEditorProps) {
  const [saving, setSaving] = useState(false);
  const [versions, setVersions] = useState<MeaningVersion[]>([]);

  const form = useForm({
    initialValues: {
      meaningText: '',
      businessFormula: '',
      exampleSentence: '',
      editedBy: '当前用户',
    },
    validate: {
      meaningText: (value) => (value.trim().length > 0 ? null : '释义不能为空'),
      editedBy: (value) => (value.trim().length > 0 ? null : '编辑人不能为空'),
    },
  });

  useEffect(() => {
    if (asset) {
      loadVersions();
      if (asset.currentMeaning) {
        form.setValues({
          meaningText: asset.currentMeaning.meaningText,
          businessFormula: asset.currentMeaning.businessFormula || '',
          exampleSentence: asset.currentMeaning.exampleSentence || '',
          editedBy: '当前用户',
        });
      } else {
        form.reset();
      }
    }
  }, [asset]);

  const loadVersions = async () => {
    if (!asset) return;
    try {
      const data = await meaningApi.getVersions(asset.assetKey);
      setVersions(data);
    } catch (error) {
      console.error('Failed to load versions:', error);
    }
  };

  const handleSubmit = async (values: typeof form.values) => {
    if (!asset) return;

    setSaving(true);
    try {
      await meaningApi.create({
        assetKey: asset.assetKey,
        meaningText: values.meaningText,
        businessFormula: values.businessFormula || undefined,
        exampleSentence: values.exampleSentence || undefined,
        editedBy: values.editedBy,
      });

      notifications.show({
        title: '保存成功',
        message: '释义已保存，确认任务已创建',
        color: 'green',
      });

      onMeaningSaved();
      loadVersions();
    } catch (error) {
      notifications.show({
        title: '保存失败',
        message: error instanceof Error ? error.message : '未知错误',
        color: 'red',
      });
    } finally {
      setSaving(false);
    }
  };

  if (!asset) {
    return (
      <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Text c="dimmed">请从左侧选择一个字段</Text>
      </Box>
    );
  }

  return (
    <Paper p="md" withBorder>
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={4}>{asset.columnDisplayName}</Title>
          <Badge color="blue">{asset.sourceSystem}</Badge>
        </Group>

        <Divider />

        <Group>
          <Text size="sm" c="dimmed">
            表名: {asset.tableDisplayName}
          </Text>
          <Text size="sm" c="dimmed">
            数据类型: {asset.dataType}
          </Text>
          <Text size="sm" c="dimmed">
            使用评分: {asset.usageScore}
          </Text>
        </Group>

        {asset.ddlComment && (
          <Box>
            <Text size="sm" fw={500} mb="xs">
              DDL 注释:
            </Text>
            <Text size="sm" c="dimmed">
              {asset.ddlComment}
            </Text>
          </Box>
        )}

        <Divider />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <Textarea
              label="字段释义"
              placeholder="请输入字段的业务含义..."
              rows={4}
              required
              {...form.getInputProps('meaningText')}
            />

            <Textarea
              label="业务公式"
              placeholder="可选：字段计算公式或规则..."
              rows={2}
              {...form.getInputProps('businessFormula')}
            />

            <Textarea
              label="示例说明"
              placeholder="可选：字段使用示例..."
              rows={2}
              {...form.getInputProps('exampleSentence')}
            />

            <TextInput
              label="编辑人"
              placeholder="请输入编辑人姓名"
              required
              {...form.getInputProps('editedBy')}
            />

            <Button type="submit" loading={saving} fullWidth>
              保存释义
            </Button>
          </Stack>
        </form>

        {versions.length > 0 && (
          <>
            <Divider label="版本历史" labelPosition="center" />
            <Stack gap="xs">
              {versions.slice(0, 3).map((version) => (
                <Paper key={`${version.assetKey}-${version.versionNo}`} p="xs" withBorder>
                  <Group justify="space-between">
                    <Text size="sm" fw={500}>
                      版本 {version.versionNo}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {version.editedBy} - {new Date(version.editedAt).toLocaleString('zh-CN')}
                    </Text>
                  </Group>
                  <Text size="xs" c="dimmed" lineClamp={2} mt="xs">
                    {version.meaningText}
                  </Text>
                </Paper>
              ))}
            </Stack>
          </>
        )}
      </Stack>
    </Paper>
  );
}

import { useEffect, useState } from 'react';
import { Grid, Paper, Stack, Title, Text, Group, Tabs, Badge } from '@mantine/core';
import {
  AssetQueue,
  MeaningEditor,
  ConfirmationPanel,
  ConflictMerger,
  CompletenessDashboard,
  VersionTimeline,
} from '@/components';
import { PublishPreview } from '@/components/publish';
import { assetApi, confirmationApi, conflictApi } from '@/services/api';
import type { AssetWithStatus, ConfirmationTask, ConflictMerge } from '@/types/domain';

export function WorkbenchPage() {
  const [assets, setAssets] = useState<AssetWithStatus[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<AssetWithStatus | null>(null);
  const [confirmationTask, setConfirmationTask] = useState<ConfirmationTask | null>(null);
  const [conflict, setConflict] = useState<ConflictMerge | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('workbench');

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    setLoading(true);
    try {
      const data = await assetApi.getAll();
      setAssets(data);
    } catch (error) {
      console.error('Failed to load assets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAsset = async (assetKey: string) => {
    try {
      const asset = await assetApi.getByKey(assetKey);
      setSelectedAsset(asset);

      if (asset.confirmationTask) {
        setConfirmationTask(asset.confirmationTask);
      } else {
        setConfirmationTask(null);
      }

      if (asset.hasConflict) {
        const conflictData = await conflictApi.getByAssetKey(assetKey);
        setConflict(conflictData);
      } else {
        setConflict(null);
      }
    } catch (error) {
      console.error('Failed to load asset:', error);
    }
  };

  const handleMeaningSaved = async () => {
    await loadAssets();
    if (selectedAsset) {
      await handleSelectAsset(selectedAsset.assetKey);
    }
  };

  const handleConfirmed = async () => {
    await loadAssets();
    if (selectedAsset) {
      await handleSelectAsset(selectedAsset.assetKey);
    }
  };

  const handleConflictResolved = async () => {
    await loadAssets();
    if (selectedAsset) {
      await handleSelectAsset(selectedAsset.assetKey);
    }
  };

  return (
    <Stack gap="md" p="md">
      <Group justify="space-between">
        <Title order={2}>数据字典补全协同工作台</Title>
        <Badge size="lg" color="blue">
          总字段: {assets.length}
        </Badge>
      </Group>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="workbench">工作台</Tabs.Tab>
          <Tabs.Tab value="dashboard">仪表盘</Tabs.Tab>
          <Tabs.Tab value="publish">发布预览</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="workbench" pt="md">
          <Grid>
            <Grid.Col span={3}>
              <Paper p="md" withBorder h={700}>
                <Stack gap="md">
                  <Title order={5}>字段队列</Title>
                  <AssetQueue
                    assets={assets}
                    selectedAssetKey={selectedAsset?.assetKey || null}
                    onSelect={handleSelectAsset}
                    loading={loading}
                  />
                </Stack>
              </Paper>
            </Grid.Col>

            <Grid.Col span={5}>
              <Stack gap="md">
                <MeaningEditor asset={selectedAsset} onMeaningSaved={handleMeaningSaved} />
                <VersionTimeline assetKey={selectedAsset?.assetKey || null} />
              </Stack>
            </Grid.Col>

            <Grid.Col span={4}>
              <Stack gap="md">
                {conflict && !conflict.resolvedAt ? (
                  <ConflictMerger
                    conflict={conflict}
                    currentMeaningText={selectedAsset?.currentMeaning?.meaningText || null}
                    onResolved={handleConflictResolved}
                  />
                ) : (
                  <ConfirmationPanel task={confirmationTask} onConfirmed={handleConfirmed} />
                )}
              </Stack>
            </Grid.Col>
          </Grid>
        </Tabs.Panel>

        <Tabs.Panel value="dashboard" pt="md">
          <Grid>
            <Grid.Col span={8}>
              <CompletenessDashboard />
            </Grid.Col>
            <Grid.Col span={4}>
              <VersionTimeline assetKey={selectedAsset?.assetKey || null} />
            </Grid.Col>
          </Grid>
        </Tabs.Panel>

        <Tabs.Panel value="publish" pt="md">
          <Grid>
            <Grid.Col span={6}>
              <PublishPreview />
            </Grid.Col>
            <Grid.Col span={6}>
              <CompletenessDashboard />
            </Grid.Col>
          </Grid>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}

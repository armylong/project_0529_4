import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider, createTheme } from '@mantine/core';
import { AssetQueue } from '@/components/queue/AssetQueue';
import type { AssetWithStatus } from '@/types/domain';

const theme = createTheme();

const mockAssets: AssetWithStatus[] = [
  {
    assetKey: 'TEST-001',
    tableDisplayName: '测试表',
    columnDisplayName: '测试字段',
    sourceSystem: '测试系统',
    dataType: 'VARCHAR(100)',
    usageScore: 95.0,
    ddlComment: null,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    status: 'pending',
    currentMeaning: null,
    confirmationTask: null,
    hasConflict: false,
  },
  {
    assetKey: 'TEST-002',
    tableDisplayName: '订单表',
    columnDisplayName: '订单ID',
    sourceSystem: '订单系统',
    dataType: 'BIGINT',
    usageScore: 98.0,
    ddlComment: '订单唯一标识',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    status: 'meaning_edited',
    currentMeaning: {
      assetKey: 'TEST-002',
      versionNo: 1,
      meaningText: '订单唯一标识符',
      businessFormula: null,
      exampleSentence: null,
      editedBy: '测试用户',
      editedAt: '2024-01-01T00:00:00Z',
    },
    confirmationTask: null,
    hasConflict: false,
  },
];

describe('AssetQueue', () => {
  it('should render asset list', () => {
    render(
      <MantineProvider theme={theme}>
        <AssetQueue
          assets={mockAssets}
          selectedAssetKey={null}
          onSelect={() => {}}
          loading={false}
        />
      </MantineProvider>
    );

    expect(screen.getByText('测试字段')).toBeDefined();
    expect(screen.getByText('订单ID')).toBeDefined();
  });

  it('should show loading state', () => {
    render(
      <MantineProvider theme={theme}>
        <AssetQueue
          assets={[]}
          selectedAssetKey={null}
          onSelect={() => {}}
          loading={true}
        />
      </MantineProvider>
    );

    expect(screen.getByRole('progressbar')).toBeDefined();
  });

  it('should highlight selected asset', () => {
    render(
      <MantineProvider theme={theme}>
        <AssetQueue
          assets={mockAssets}
          selectedAssetKey="TEST-001"
          onSelect={() => {}}
          loading={false}
        />
      </MantineProvider>
    );

    const selectedCard = screen.getByText('测试字段').closest('div');
    expect(selectedCard?.style.backgroundColor).toBe('rgb(227, 242, 253)');
  });
});

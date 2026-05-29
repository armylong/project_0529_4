import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MantineProvider, createTheme } from '@mantine/core';
import { MeaningEditor } from '@/components/editor/MeaningEditor';
import type { AssetWithStatus } from '@/types/domain';

const theme = createTheme();

vi.mock('@/services/api', () => ({
  meaningApi: {
    create: vi.fn().mockResolvedValue({
      assetKey: 'TEST-001',
      versionNo: 1,
      meaningText: '测试释义',
      businessFormula: null,
      exampleSentence: null,
      editedBy: '测试用户',
      editedAt: '2024-01-01T00:00:00Z',
    }),
    getVersions: vi.fn().mockResolvedValue([]),
  },
}));

const mockAsset: AssetWithStatus = {
  assetKey: 'TEST-001',
  tableDisplayName: '测试表',
  columnDisplayName: '测试字段',
  sourceSystem: '测试系统',
  dataType: 'VARCHAR(100)',
  usageScore: 95.0,
  ddlComment: '测试注释',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  status: 'pending',
  currentMeaning: null,
  confirmationTask: null,
  hasConflict: false,
};

describe('MeaningEditor', () => {
  it('should render editor with asset info', () => {
    render(
      <MantineProvider theme={theme}>
        <MeaningEditor asset={mockAsset} onMeaningSaved={() => {}} />
      </MantineProvider>
    );

    expect(screen.getByText('测试字段')).toBeDefined();
    expect(screen.getByText('测试系统')).toBeDefined();
    expect(screen.getByText('测试注释')).toBeDefined();
  });

  it('should show placeholder when no asset selected', () => {
    render(
      <MantineProvider theme={theme}>
        <MeaningEditor asset={null} onMeaningSaved={() => {}} />
      </MantineProvider>
    );

    expect(screen.getByText('请从左侧选择一个字段')).toBeDefined();
  });

  it('should validate required fields', async () => {
    render(
      <MantineProvider theme={theme}>
        <MeaningEditor asset={mockAsset} onMeaningSaved={() => {}} />
      </MantineProvider>
    );

    const submitButton = screen.getByText('保存释义');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('释义不能为空')).toBeDefined();
    });
  });
});

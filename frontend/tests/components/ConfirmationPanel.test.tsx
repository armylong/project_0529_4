import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MantineProvider, createTheme } from '@mantine/core';
import { ConfirmationPanel } from '@/components/confirmation/ConfirmationPanel';
import type { ConfirmationTask } from '@/types/domain';

const theme = createTheme();

vi.mock('@/services/api', () => ({
  confirmationApi: {
    confirm: vi.fn().mockResolvedValue({
      assetKey: 'TEST-001',
      ownerTeam: '测试组',
      assigneeNo: 'EMP-0001',
      requestedAt: '2024-01-01T00:00:00Z',
      confirmedAt: '2024-01-01T01:00:00Z',
      confirmComment: '确认通过',
      status: 'confirmed',
    }),
  },
}));

const mockTask: ConfirmationTask = {
  assetKey: 'TEST-001',
  ownerTeam: '测试组',
  assigneeNo: 'EMP-0001',
  requestedAt: '2024-01-01T00:00:00Z',
  confirmedAt: null,
  confirmComment: null,
  status: 'pending',
};

describe('ConfirmationPanel', () => {
  it('should render confirmation task', () => {
    render(
      <MantineProvider theme={theme}>
        <ConfirmationPanel task={mockTask} onConfirmed={() => {}} />
      </MantineProvider>
    );

    expect(screen.getByText('确认任务')).toBeDefined();
    expect(screen.getByText('测试组')).toBeDefined();
    expect(screen.getByText('EMP-0001')).toBeDefined();
  });

  it('should show empty state when no task', () => {
    render(
      <MantineProvider theme={theme}>
        <ConfirmationPanel task={null} onConfirmed={() => {}} />
      </MantineProvider>
    );

    expect(screen.getByText('暂无确认任务')).toBeDefined();
  });

  it('should have confirm buttons for pending task', () => {
    render(
      <MantineProvider theme={theme}>
        <ConfirmationPanel task={mockTask} onConfirmed={() => {}} />
      </MantineProvider>
    );

    expect(screen.getByText('确认通过')).toBeDefined();
    expect(screen.getByText('退回修改')).toBeDefined();
    expect(screen.getByText('拒绝')).toBeDefined();
  });

  it('should call onConfirmed after confirm action', async () => {
    const onConfirmed = vi.fn();
    
    render(
      <MantineProvider theme={theme}>
        <ConfirmationPanel task={mockTask} onConfirmed={onConfirmed} />
      </MantineProvider>
    );

    const confirmButton = screen.getByText('确认通过');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(onConfirmed).toHaveBeenCalled();
    });
  });
});

import { useState, useCallback } from 'react';
import { assetApi } from '@/services/api';
import type { CompletenessStats } from '@/types/domain';

export function useCompleteness() {
  const [stats, setStats] = useState<CompletenessStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await assetApi.getCompleteness();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载统计数据失败');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    stats,
    loading,
    error,
    loadStats,
  };
}

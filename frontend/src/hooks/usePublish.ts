import { useState, useCallback } from 'react';
import { publishApi } from '@/services/api';
import type { PublishRecord } from '@/types/domain';

export function usePublish() {
  const [records, setRecords] = useState<PublishRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await publishApi.getAll({ limit: 50 });
      setRecords(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载发布记录失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const createPublish = useCallback(async (data: {
    includedAssetKeys: string[];
    releaseNote: string;
    publishedBy: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const record = await publishApi.create(data);
      setRecords(prev => [record, ...prev]);
      return record;
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建发布失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    records,
    loading,
    error,
    loadRecords,
    createPublish,
  };
}

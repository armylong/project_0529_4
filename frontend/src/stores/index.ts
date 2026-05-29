import { useState, useCallback } from 'react';
import type { AssetWithStatus, MeaningVersion, ConfirmationTask, ConflictMerge } from '@/types/domain';
import { assetApi, meaningApi, confirmationApi, conflictApi } from '@/services/api';

export function useAssetStore() {
  const [assets, setAssets] = useState<AssetWithStatus[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<AssetWithStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAssets = useCallback(async (params?: { sourceSystem?: string; search?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const data = await assetApi.getAll(params);
      setAssets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载字段列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const selectAsset = useCallback(async (assetKey: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await assetApi.getByKey(assetKey);
      setSelectedAsset(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载字段详情失败');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    assets,
    selectedAsset,
    loading,
    error,
    loadAssets,
    selectAsset,
    setSelectedAsset,
  };
}

export function useMeaningStore() {
  const [versions, setVersions] = useState<MeaningVersion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadVersions = useCallback(async (assetKey: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await meaningApi.getVersions(assetKey);
      setVersions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载版本历史失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const createMeaning = useCallback(async (data: {
    assetKey: string;
    meaningText: string;
    businessFormula?: string;
    exampleSentence?: string;
    editedBy: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const meaning = await meaningApi.create(data);
      setVersions(prev => [meaning, ...prev]);
      return meaning;
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存释义失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    versions,
    loading,
    error,
    loadVersions,
    createMeaning,
  };
}

export function useConfirmationStore() {
  const [tasks, setTasks] = useState<ConfirmationTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async (params?: { status?: string; ownerTeam?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const data = await confirmationApi.getAll(params);
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载确认任务失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const confirmTask = useCallback(async (assetKey: string, data: {
    status: 'confirmed' | 'rejected' | 'returned';
    confirmComment?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const task = await confirmationApi.confirm(assetKey, data);
      setTasks(prev => prev.map(t => t.assetKey === assetKey ? task : t));
      return task;
    } catch (err) {
      setError(err instanceof Error ? err.message : '确认操作失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    tasks,
    loading,
    error,
    loadTasks,
    confirmTask,
  };
}

export function useConflictStore() {
  const [conflicts, setConflicts] = useState<ConflictMerge[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadConflicts = useCallback(async (params?: { resolved?: boolean }) => {
    setLoading(true);
    setError(null);
    try {
      const data = await conflictApi.getAll(params);
      setConflicts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载冲突列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const resolveConflict = useCallback(async (assetKey: string, data: {
    candidateMeaningId: string;
    mergeChoice: 'keep_original' | 'use_candidate' | 'manual_merge';
    finalText: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const conflict = await conflictApi.resolve(assetKey, data);
      setConflicts(prev => prev.map(c => c.assetKey === assetKey ? conflict : c));
      return conflict;
    } catch (err) {
      setError(err instanceof Error ? err.message : '解决冲突失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    conflicts,
    loading,
    error,
    loadConflicts,
    resolveConflict,
  };
}

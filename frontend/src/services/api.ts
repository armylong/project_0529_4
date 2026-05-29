import type { ApiResponse, AssetWithStatus, MeaningVersion, ConfirmationTask, ConflictMerge, PublishRecord, CompletenessStats } from '@/types/domain';

const API_BASE = '/api';

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  const result: ApiResponse<T> = await response.json();

  if (!result.success) {
    throw new Error(result.error || 'API request failed');
  }

  return result.data;
}

export const assetApi = {
  getAll: (params?: { sourceSystem?: string; search?: string; limit?: number; offset?: number }) => {
    const query = new URLSearchParams();
    if (params?.sourceSystem) query.append('sourceSystem', params.sourceSystem);
    if (params?.search) query.append('search', params.search);
    if (params?.limit) query.append('limit', String(params.limit));
    if (params?.offset) query.append('offset', String(params.offset));
    return fetchApi<AssetWithStatus[]>(`${API_BASE}/assets?${query.toString()}`);
  },

  getByKey: (assetKey: string) => {
    return fetchApi<AssetWithStatus>(`${API_BASE}/assets/${assetKey}`);
  },

  getCompleteness: () => {
    return fetchApi<CompletenessStats>(`${API_BASE}/assets/completeness`);
  },
};

export const meaningApi = {
  create: (data: {
    assetKey: string;
    meaningText: string;
    businessFormula?: string;
    exampleSentence?: string;
    editedBy: string;
  }) => {
    return fetchApi<MeaningVersion>(`${API_BASE}/meanings`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getVersions: (assetKey: string) => {
    return fetchApi<MeaningVersion[]>(`${API_BASE}/meanings/${assetKey}/versions`);
  },

  getLatest: (assetKey: string) => {
    return fetchApi<MeaningVersion>(`${API_BASE}/meanings/${assetKey}/latest`);
  },
};

export const confirmationApi = {
  getAll: (params?: { status?: string; ownerTeam?: string; limit?: number; offset?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.ownerTeam) query.append('ownerTeam', params.ownerTeam);
    if (params?.limit) query.append('limit', String(params.limit));
    if (params?.offset) query.append('offset', String(params.offset));
    return fetchApi<ConfirmationTask[]>(`${API_BASE}/confirmations?${query.toString()}`);
  },

  getByAssetKey: (assetKey: string) => {
    return fetchApi<ConfirmationTask>(`${API_BASE}/confirmations/${assetKey}`);
  },

  confirm: (assetKey: string, data: { status: 'confirmed' | 'rejected' | 'returned'; confirmComment?: string }) => {
    return fetchApi<ConfirmationTask>(`${API_BASE}/confirmations/${assetKey}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

export const conflictApi = {
  getAll: (params?: { resolved?: boolean; limit?: number; offset?: number }) => {
    const query = new URLSearchParams();
    if (params?.resolved !== undefined) query.append('resolved', String(params.resolved));
    if (params?.limit) query.append('limit', String(params.limit));
    if (params?.offset) query.append('offset', String(params.offset));
    return fetchApi<ConflictMerge[]>(`${API_BASE}/conflicts?${query.toString()}`);
  },

  getByAssetKey: (assetKey: string) => {
    return fetchApi<ConflictMerge>(`${API_BASE}/conflicts/${assetKey}`);
  },

  resolve: (assetKey: string, data: {
    candidateMeaningId: string;
    mergeChoice: 'keep_original' | 'use_candidate' | 'manual_merge';
    finalText: string;
  }) => {
    return fetchApi<ConflictMerge>(`${API_BASE}/conflicts/${assetKey}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

export const publishApi = {
  getAll: (params?: { publishedBy?: string; limit?: number; offset?: number }) => {
    const query = new URLSearchParams();
    if (params?.publishedBy) query.append('publishedBy', params.publishedBy);
    if (params?.limit) query.append('limit', String(params.limit));
    if (params?.offset) query.append('offset', String(params.offset));
    return fetchApi<PublishRecord[]>(`${API_BASE}/publishes?${query.toString()}`);
  },

  getByPublishNo: (publishNo: string) => {
    return fetchApi<PublishRecord>(`${API_BASE}/publishes/${publishNo}`);
  },

  create: (data: { includedAssetKeys: string[]; releaseNote: string; publishedBy: string }) => {
    return fetchApi<PublishRecord>(`${API_BASE}/publishes`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getPublishableAssets: () => {
    return fetchApi<string[]>(`${API_BASE}/publishes/publishable/assets`);
  },
};

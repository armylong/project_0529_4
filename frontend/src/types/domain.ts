export interface FieldAsset {
  assetKey: string;
  tableDisplayName: string;
  columnDisplayName: string;
  sourceSystem: string;
  dataType: string;
  usageScore: number;
  ddlComment: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MeaningVersion {
  assetKey: string;
  versionNo: number;
  meaningText: string;
  businessFormula: string | null;
  exampleSentence: string | null;
  editedBy: string;
  editedAt: string;
}

export interface ConfirmationTask {
  assetKey: string;
  ownerTeam: string;
  assigneeNo: string;
  requestedAt: string;
  confirmedAt: string | null;
  confirmComment: string | null;
  status: 'pending' | 'confirmed' | 'rejected' | 'returned';
}

export interface ConflictMerge {
  assetKey: string;
  candidateMeaningId: string;
  conflictReason: string;
  mergeChoice: 'keep_original' | 'use_candidate' | 'manual_merge' | null;
  finalText: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface PublishRecord {
  publishNo: string;
  includedAssetKeys: string[];
  releaseNote: string;
  publishedBy: string;
  publishedAt: string;
  rollbackFromNo: string | null;
}

export interface CompletenessStats {
  totalAssets: number;
  meaningCompleted: number;
  confirmedCount: number;
  publishedCount: number;
  weightedCompleteness: number;
  bySourceSystem: Record<string, { total: number; completed: number }>;
  byOwnerTeam: Record<string, { total: number; completed: number }>;
}

export type AssetStatus = 'pending' | 'meaning_edited' | 'confirmed' | 'conflict' | 'published';

export interface AssetWithStatus extends FieldAsset {
  status: AssetStatus;
  currentMeaning: MeaningVersion | null;
  confirmationTask: ConfirmationTask | null;
  hasConflict: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

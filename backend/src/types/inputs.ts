export interface AssetFilterInput {
  sourceSystem?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface CreateMeaningInput {
  assetKey: string;
  meaningText: string;
  businessFormula?: string;
  exampleSentence?: string;
  editedBy: string;
}

export interface ConfirmTaskInput {
  assetKey: string;
  status: 'confirmed' | 'rejected' | 'returned';
  confirmComment?: string;
}

export interface ResolveConflictInput {
  assetKey: string;
  candidateMeaningId: string;
  mergeChoice: 'keep_original' | 'use_candidate' | 'manual_merge';
  finalText: string;
}

export interface CreatePublishInput {
  includedAssetKeys: string[];
  releaseNote: string;
  publishedBy: string;
}

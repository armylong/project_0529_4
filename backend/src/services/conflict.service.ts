import { ConflictRepository } from '../repositories/conflict.repository';
import { MeaningRepository } from '../repositories/meaning.repository';
import { ConflictMerge } from '../types/domain';

export interface ResolveConflictInput {
  assetKey: string;
  candidateMeaningId: string;
  mergeChoice: 'keep_original' | 'use_candidate' | 'manual_merge';
  finalText: string;
}

export class ConflictService {
  private conflictRepo: ConflictRepository;
  private meaningRepo: MeaningRepository;

  constructor() {
    this.conflictRepo = new ConflictRepository();
    this.meaningRepo = new MeaningRepository();
  }

  async getAllConflicts(filter?: { resolved?: boolean; limit?: number; offset?: number }): Promise<ConflictMerge[]> {
    return this.conflictRepo.findAll(filter);
  }

  async getConflictByAssetKey(assetKey: string): Promise<ConflictMerge | null> {
    return this.conflictRepo.findByAssetKey(assetKey);
  }

  async resolveConflict(input: ResolveConflictInput): Promise<ConflictMerge> {
    const conflict = await this.conflictRepo.findByAssetKey(input.assetKey);
    if (!conflict) {
      throw new Error('冲突记录不存在');
    }

    const resolved = await this.conflictRepo.resolve(
      input.assetKey,
      input.candidateMeaningId,
      input.mergeChoice,
      input.finalText
    );

    if (!resolved) {
      throw new Error('解决冲突失败');
    }

    if (input.mergeChoice === 'manual_merge' || input.mergeChoice === 'use_candidate') {
      const currentMeaning = await this.meaningRepo.findLatestVersion(input.assetKey);
      if (currentMeaning) {
        const versionNo = await this.meaningRepo.getNextVersionNumber(input.assetKey);
        await this.meaningRepo.create({
          assetKey: input.assetKey,
          versionNo,
          meaningText: input.finalText,
          businessFormula: currentMeaning.businessFormula,
          exampleSentence: currentMeaning.exampleSentence,
          editedBy: '系统自动合并',
        });
      }
    }

    return resolved;
  }

  async getUnresolvedCount(): Promise<number> {
    return this.conflictRepo.countUnresolved();
  }

  async hasUnresolvedConflict(assetKey: string): Promise<boolean> {
    return this.conflictRepo.hasUnresolvedConflict(assetKey);
  }
}

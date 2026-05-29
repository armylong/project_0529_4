import { PublishRepository } from '../repositories/publish.repository';
import { ConflictRepository } from '../repositories/conflict.repository';
import { ConfirmationRepository } from '../repositories/confirmation.repository';
import { MeaningRepository } from '../repositories/meaning.repository';
import { PublishRecord } from '../types/domain';
import { generatePublishNo } from '../utils/generators';

export interface CreatePublishInput {
  includedAssetKeys: string[];
  releaseNote: string;
  publishedBy: string;
}

export class PublishService {
  private publishRepo: PublishRepository;
  private conflictRepo: ConflictRepository;
  private confirmationRepo: ConfirmationRepository;
  private meaningRepo: MeaningRepository;

  constructor() {
    this.publishRepo = new PublishRepository();
    this.conflictRepo = new ConflictRepository();
    this.confirmationRepo = new ConfirmationRepository();
    this.meaningRepo = new MeaningRepository();
  }

  async getAllPublishes(filter?: { publishedBy?: string; limit?: number; offset?: number }): Promise<PublishRecord[]> {
    return this.publishRepo.findAll(filter);
  }

  async getPublishByNo(publishNo: string): Promise<PublishRecord | null> {
    return this.publishRepo.findByPublishNo(publishNo);
  }

  async createPublish(input: CreatePublishInput): Promise<PublishRecord> {
    const assetsWithConflicts: string[] = [];
    const assetsWithoutMeaning: string[] = [];
    const assetsNotConfirmed: string[] = [];

    for (const assetKey of input.includedAssetKeys) {
      const hasConflict = await this.conflictRepo.hasUnresolvedConflict(assetKey);
      if (hasConflict) {
        assetsWithConflicts.push(assetKey);
        continue;
      }

      const meaning = await this.meaningRepo.findLatestVersion(assetKey);
      if (!meaning) {
        assetsWithoutMeaning.push(assetKey);
        continue;
      }

      const confirmation = await this.confirmationRepo.findByAssetKey(assetKey);
      if (!confirmation || confirmation.status !== 'confirmed') {
        assetsNotConfirmed.push(assetKey);
        continue;
      }
    }

    if (assetsWithConflicts.length > 0) {
      throw new Error(`以下字段存在未处理的冲突，无法发布: ${assetsWithConflicts.join(', ')}`);
    }

    if (assetsWithoutMeaning.length > 0) {
      throw new Error(`以下字段缺少释义，无法发布: ${assetsWithoutMeaning.join(', ')}`);
    }

    if (assetsNotConfirmed.length > 0) {
      throw new Error(`以下字段尚未确认，无法发布: ${assetsNotConfirmed.join(', ')}`);
    }

    const publishNo = generatePublishNo();
    
    const record = await this.publishRepo.create({
      publishNo,
      includedAssetKeys: input.includedAssetKeys,
      releaseNote: input.releaseNote,
      publishedBy: input.publishedBy,
      rollbackFromNo: null,
    });

    await this.publishRepo.markAssetsAsPublished(publishNo, input.includedAssetKeys);

    return record;
  }

  async getPublishableAssets(): Promise<string[]> {
    const allAssets = await this.publishRepo.findAll({ limit: 1000 });
    const publishedKeys = new Set<string>();
    
    for (const record of allAssets) {
      record.includedAssetKeys.forEach(key => publishedKeys.add(key));
    }

    const publishableAssets: string[] = [];
    const conflicts = await this.conflictRepo.findAll({ resolved: false });
    const conflictKeys = new Set(conflicts.map(c => c.assetKey));

    const confirmations = await this.confirmationRepo.findAll({ status: 'confirmed' });
    
    for (const task of confirmations) {
      if (!publishedKeys.has(task.assetKey) && !conflictKeys.has(task.assetKey)) {
        const meaning = await this.meaningRepo.findLatestVersion(task.assetKey);
        if (meaning) {
          publishableAssets.push(task.assetKey);
        }
      }
    }

    return publishableAssets;
  }

  async getPublishCount(): Promise<number> {
    return this.publishRepo.countPublishedRecords();
  }
}

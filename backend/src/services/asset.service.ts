import { AssetRepository } from '../repositories/asset.repository';
import { MeaningRepository } from '../repositories/meaning.repository';
import { ConfirmationRepository } from '../repositories/confirmation.repository';
import { ConflictRepository } from '../repositories/conflict.repository';
import { PublishRepository } from '../repositories/publish.repository';
import { FieldAsset, AssetWithStatus, CompletenessStats } from '../types/domain';

export class AssetService {
  private assetRepo: AssetRepository;
  private meaningRepo: MeaningRepository;
  private confirmationRepo: ConfirmationRepository;
  private conflictRepo: ConflictRepository;
  private publishRepo: PublishRepository;

  constructor() {
    this.assetRepo = new AssetRepository();
    this.meaningRepo = new MeaningRepository();
    this.confirmationRepo = new ConfirmationRepository();
    this.conflictRepo = new ConflictRepository();
    this.publishRepo = new PublishRepository();
  }

  async getAllAssets(filter?: { sourceSystem?: string; search?: string; limit?: number; offset?: number }): Promise<AssetWithStatus[]> {
    const assets = await this.assetRepo.findAll(filter);
    
    const assetsWithStatus: AssetWithStatus[] = [];
    for (const asset of assets) {
      const status = await this.getAssetStatus(asset.assetKey);
      const currentMeaning = await this.meaningRepo.findLatestVersion(asset.assetKey);
      const confirmationTask = await this.confirmationRepo.findByAssetKey(asset.assetKey);
      const hasConflict = await this.conflictRepo.hasUnresolvedConflict(asset.assetKey);

      assetsWithStatus.push({
        ...asset,
        status,
        currentMeaning,
        confirmationTask,
        hasConflict,
      });
    }

    return assetsWithStatus;
  }

  async getAssetByKey(assetKey: string): Promise<AssetWithStatus | null> {
    const asset = await this.assetRepo.findByKey(assetKey);
    if (!asset) return null;

    const status = await this.getAssetStatus(assetKey);
    const currentMeaning = await this.meaningRepo.findLatestVersion(assetKey);
    const confirmationTask = await this.confirmationRepo.findByAssetKey(assetKey);
    const hasConflict = await this.conflictRepo.hasUnresolvedConflict(assetKey);

    return {
      ...asset,
      status,
      currentMeaning,
      confirmationTask,
      hasConflict,
    };
  }

  private async getAssetStatus(assetKey: string): Promise<'pending' | 'meaning_edited' | 'confirmed' | 'conflict' | 'published'> {
    const isPublished = await this.publishRepo.isAssetPublished(assetKey);
    if (isPublished) return 'published';

    const hasConflict = await this.conflictRepo.hasUnresolvedConflict(assetKey);
    if (hasConflict) return 'conflict';

    const confirmation = await this.confirmationRepo.findByAssetKey(assetKey);
    if (confirmation?.status === 'confirmed') return 'confirmed';

    const meaning = await this.meaningRepo.findLatestVersion(assetKey);
    if (meaning) return 'meaning_edited';

    return 'pending';
  }

  async getCompletenessStats(): Promise<CompletenessStats> {
    const totalAssets = await this.assetRepo.count();
    const meaningCompleted = await this.meaningRepo.countAssetsWithMeaning();
    const confirmedCount = await this.confirmationRepo.countConfirmed();
    const publishedCount = await this.publishRepo.countPublishedAssets();

    const assets = await this.assetRepo.findAll();
    let totalWeightedScore = 0;
    let completedWeightedScore = 0;

    for (const asset of assets) {
      const weight = asset.usageScore;
      totalWeightedScore += weight;

      const meaning = await this.meaningRepo.findLatestVersion(asset.assetKey);
      if (meaning) {
        completedWeightedScore += weight;
      }
    }

    const weightedCompleteness = totalWeightedScore > 0 
      ? (completedWeightedScore / totalWeightedScore) * 100 
      : 0;

    const bySourceSystem: Record<string, { total: number; completed: number }> = {};
    for (const asset of assets) {
      if (!bySourceSystem[asset.sourceSystem]) {
        bySourceSystem[asset.sourceSystem] = { total: 0, completed: 0 };
      }
      bySourceSystem[asset.sourceSystem].total++;
      
      const meaning = await this.meaningRepo.findLatestVersion(asset.assetKey);
      if (meaning) {
        bySourceSystem[asset.sourceSystem].completed++;
      }
    }

    const byOwnerTeam: Record<string, { total: number; completed: number }> = {};
    const confirmations = await this.confirmationRepo.findAll();
    for (const task of confirmations) {
      if (!byOwnerTeam[task.ownerTeam]) {
        byOwnerTeam[task.ownerTeam] = { total: 0, completed: 0 };
      }
      byOwnerTeam[task.ownerTeam].total++;
      if (task.status === 'confirmed') {
        byOwnerTeam[task.ownerTeam].completed++;
      }
    }

    return {
      totalAssets,
      meaningCompleted,
      confirmedCount,
      publishedCount,
      weightedCompleteness: Math.round(weightedCompleteness * 100) / 100,
      bySourceSystem,
      byOwnerTeam,
    };
  }
}

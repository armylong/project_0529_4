import { MeaningRepository } from '../repositories/meaning.repository';
import { ConfirmationRepository } from '../repositories/confirmation.repository';
import { ConflictRepository } from '../repositories/conflict.repository';
import { MeaningVersion } from '../types/domain';
import { generateAssigneeNo, generateCandidateMeaningId } from '../utils/generators';

export interface CreateMeaningInput {
  assetKey: string;
  meaningText: string;
  businessFormula?: string;
  exampleSentence?: string;
  editedBy: string;
}

export class MeaningService {
  private meaningRepo: MeaningRepository;
  private confirmationRepo: ConfirmationRepository;
  private conflictRepo: ConflictRepository;

  constructor() {
    this.meaningRepo = new MeaningRepository();
    this.confirmationRepo = new ConfirmationRepository();
    this.conflictRepo = new ConflictRepository();
  }

  async createMeaning(input: CreateMeaningInput): Promise<MeaningVersion> {
    const existingMeaning = await this.meaningRepo.findLatestVersion(input.assetKey);
    
    if (existingMeaning) {
      const hasConflict = await this.checkForConflict(input.assetKey, input.meaningText, existingMeaning);
      
      if (hasConflict) {
        await this.conflictRepo.create({
          assetKey: input.assetKey,
          candidateMeaningId: generateCandidateMeaningId(),
          conflictReason: '释义内容与现有版本存在显著差异，需要人工审核确认。',
          mergeChoice: null,
          finalText: null,
        });
      }
    }

    const versionNo = await this.meaningRepo.getNextVersionNumber(input.assetKey);
    
    const meaning = await this.meaningRepo.create({
      assetKey: input.assetKey,
      versionNo,
      meaningText: input.meaningText,
      businessFormula: input.businessFormula || null,
      exampleSentence: input.exampleSentence || null,
      editedBy: input.editedBy,
    });

    await this.createOrUpdateConfirmationTask(input.assetKey, input.editedBy);

    return meaning;
  }

  private async checkForConflict(assetKey: string, newText: string, existingMeaning: MeaningVersion): Promise<boolean> {
    const similarity = this.calculateSimilarity(newText, existingMeaning.meaningText);
    return similarity < 0.7;
  }

  private calculateSimilarity(text1: string, text2: string): number {
    const words1 = new Set(text1.toLowerCase().split(/\s+/));
    const words2 = new Set(text2.toLowerCase().split(/\s+/));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size;
  }

  private async createOrUpdateConfirmationTask(assetKey: string, editedBy: string): Promise<void> {
    const existingTask = await this.confirmationRepo.findByAssetKey(assetKey);
    
    if (!existingTask) {
      const ownerTeam = await this.inferOwnerTeam(assetKey);
      
      await this.confirmationRepo.create({
        assetKey,
        ownerTeam,
        assigneeNo: generateAssigneeNo(),
        status: 'pending',
      });
    } else if (existingTask.status === 'rejected' || existingTask.status === 'returned') {
      await this.confirmationRepo.update(assetKey, {
        status: 'pending',
        confirmedAt: null,
        confirmComment: null,
      });
    }
  }

  private async inferOwnerTeam(assetKey: string): Promise<string> {
    if (assetKey.includes('ORDERS')) return '订单业务组';
    if (assetKey.includes('USERS')) return '用户中心组';
    if (assetKey.includes('PRODUCTS')) return '商品中心组';
    if (assetKey.includes('PAYMENTS')) return '支付系统组';
    if (assetKey.includes('INVENTORY')) return '库存系统组';
    if (assetKey.includes('LOGISTICS')) return '物流系统组';
    if (assetKey.includes('COUPONS')) return '营销系统组';
    if (assetKey.includes('ANALYTICS')) return '数据分析组';
    if (assetKey.includes('RISK')) return '风控系统组';
    if (assetKey.includes('FINANCE')) return '财务系统组';
    return '数据治理组';
  }

  async getVersionsByAssetKey(assetKey: string): Promise<MeaningVersion[]> {
    return this.meaningRepo.findVersionsByAssetKey(assetKey);
  }

  async getLatestVersion(assetKey: string): Promise<MeaningVersion | null> {
    return this.meaningRepo.findLatestVersion(assetKey);
  }
}

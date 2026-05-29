import { ConfirmationRepository } from '../repositories/confirmation.repository';
import { MeaningRepository } from '../repositories/meaning.repository';
import { ConflictRepository } from '../repositories/conflict.repository';
import { ConfirmationTask } from '../types/domain';

export interface ConfirmTaskInput {
  assetKey: string;
  status: 'confirmed' | 'rejected' | 'returned';
  confirmComment?: string;
}

export class ConfirmationService {
  private confirmationRepo: ConfirmationRepository;
  private meaningRepo: MeaningRepository;
  private conflictRepo: ConflictRepository;

  constructor() {
    this.confirmationRepo = new ConfirmationRepository();
    this.meaningRepo = new MeaningRepository();
    this.conflictRepo = new ConflictRepository();
  }

  async getAllTasks(filter?: { status?: string; ownerTeam?: string; limit?: number; offset?: number }): Promise<ConfirmationTask[]> {
    return this.confirmationRepo.findAll(filter);
  }

  async getTaskByAssetKey(assetKey: string): Promise<ConfirmationTask | null> {
    return this.confirmationRepo.findByAssetKey(assetKey);
  }

  async confirmTask(input: ConfirmTaskInput): Promise<ConfirmationTask> {
    const existingTask = await this.confirmationRepo.findByAssetKey(input.assetKey);
    if (!existingTask) {
      throw new Error('确认任务不存在');
    }

    const updatedTask = await this.confirmationRepo.update(input.assetKey, {
      status: input.status,
      confirmedAt: new Date(),
      confirmComment: input.confirmComment || null,
    });

    if (input.status === 'confirmed') {
      const meaning = await this.meaningRepo.findLatestVersion(input.assetKey);
      if (meaning) {
        const hasConflict = await this.conflictRepo.hasUnresolvedConflict(input.assetKey);
        if (hasConflict) {
          const conflict = await this.conflictRepo.findByAssetKey(input.assetKey);
          if (conflict) {
            await this.conflictRepo.resolve(
              input.assetKey,
              conflict.candidateMeaningId,
              'use_candidate',
              meaning.meaningText
            );
          }
        }
      }
    }

    return updatedTask!;
  }

  async getPendingCount(): Promise<number> {
    return this.confirmationRepo.count({ status: 'pending' });
  }

  async getConfirmedCount(): Promise<number> {
    return this.confirmationRepo.countConfirmed();
  }
}

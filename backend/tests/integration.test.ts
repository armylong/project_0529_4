import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Pool } from 'pg';
import { MeaningService } from '../src/services/meaning.service';
import { ConfirmationService } from '../src/services/confirmation.service';
import { ConflictService } from '../src/services/conflict.service';
import { PublishService } from '../src/services/publish.service';
import { AssetRepository } from '../src/repositories/asset.repository';
import { MeaningRepository } from '../src/repositories/meaning.repository';
import { ConfirmationRepository } from '../src/repositories/confirmation.repository';
import { ConflictRepository } from '../src/repositories/conflict.repository';
import { PublishRepository } from '../src/repositories/publish.repository';

const TEST_DB_CONFIG = {
  host: process.env.TEST_DB_HOST || 'localhost',
  port: parseInt(process.env.TEST_DB_PORT || '5432', 10),
  user: process.env.TEST_DB_USER || 'dd_admin',
  password: process.env.TEST_DB_PASSWORD || 'dd_password_2024',
  database: process.env.TEST_DB_NAME || 'data_dictionary_test',
};

let pool: Pool;

beforeAll(async () => {
  pool = new Pool(TEST_DB_CONFIG);
  
  await pool.query(`
    CREATE TABLE IF NOT EXISTS field_assets (
      asset_key VARCHAR(100) PRIMARY KEY,
      table_display_name VARCHAR(255) NOT NULL,
      column_display_name VARCHAR(255) NOT NULL,
      source_system VARCHAR(100) NOT NULL,
      data_type VARCHAR(50) NOT NULL,
      usage_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
      ddl_comment TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS meaning_versions (
      id SERIAL PRIMARY KEY,
      asset_key VARCHAR(100) NOT NULL REFERENCES field_assets(asset_key) ON DELETE CASCADE,
      version_no INTEGER NOT NULL,
      meaning_text TEXT NOT NULL,
      business_formula TEXT,
      example_sentence TEXT,
      edited_by VARCHAR(100) NOT NULL,
      edited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(asset_key, version_no)
    );
    
    CREATE TABLE IF NOT EXISTS confirmation_tasks (
      id SERIAL PRIMARY KEY,
      asset_key VARCHAR(100) NOT NULL REFERENCES field_assets(asset_key) ON DELETE CASCADE,
      owner_team VARCHAR(100) NOT NULL,
      assignee_no VARCHAR(50) NOT NULL,
      requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      confirmed_at TIMESTAMP WITH TIME ZONE,
      confirm_comment TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      UNIQUE(asset_key)
    );
    
    CREATE TABLE IF NOT EXISTS conflict_merges (
      id SERIAL PRIMARY KEY,
      asset_key VARCHAR(100) NOT NULL REFERENCES field_assets(asset_key) ON DELETE CASCADE,
      candidate_meaning_id VARCHAR(100) NOT NULL,
      conflict_reason TEXT NOT NULL,
      merge_choice VARCHAR(20),
      final_text TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      resolved_at TIMESTAMP WITH TIME ZONE
    );
    
    CREATE TABLE IF NOT EXISTS publish_records (
      id SERIAL PRIMARY KEY,
      publish_no VARCHAR(50) UNIQUE NOT NULL,
      included_asset_keys TEXT[] NOT NULL,
      release_note TEXT NOT NULL,
      published_by VARCHAR(100) NOT NULL,
      published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      rollback_from_no VARCHAR(50)
    );
    
    CREATE TABLE IF NOT EXISTS asset_publish_status (
      asset_key VARCHAR(100) NOT NULL REFERENCES field_assets(asset_key) ON DELETE CASCADE,
      publish_no VARCHAR(50) NOT NULL REFERENCES publish_records(publish_no),
      published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY(asset_key, publish_no)
    );
  `);
});

afterAll(async () => {
  await pool.query(`
    DROP TABLE IF EXISTS asset_publish_status CASCADE;
    DROP TABLE IF EXISTS publish_records CASCADE;
    DROP TABLE IF EXISTS conflict_merges CASCADE;
    DROP TABLE IF EXISTS confirmation_tasks CASCADE;
    DROP TABLE IF EXISTS meaning_versions CASCADE;
    DROP TABLE IF EXISTS field_assets CASCADE;
  `);
  await pool.end();
});

describe('Cross-Module Integration: Meaning Edit Triggers Multi-Module Updates', () => {
  it('should create confirmation task when meaning is saved', async () => {
    const assetRepo = new AssetRepository();
    const meaningRepo = new MeaningRepository();
    const confirmationRepo = new ConfirmationRepository();
    const meaningService = new MeaningService();
    
    await assetRepo.create({
      assetKey: 'CROSS-TEST-001',
      tableDisplayName: '跨模块测试表',
      columnDisplayName: '测试字段',
      sourceSystem: '测试系统',
      dataType: 'VARCHAR(100)',
      usageScore: 95.0,
      ddlComment: null,
    });
    
    const meaning = await meaningService.createMeaning({
      assetKey: 'CROSS-TEST-001',
      meaningText: '这是测试字段的释义内容，用于验证跨模块联动。',
      businessFormula: 'TEST_FORMULA',
      exampleSentence: '这是一个示例说明。',
      editedBy: '测试编辑人',
    });
    
    expect(meaning.versionNo).toBe(1);
    
    const confirmationTask = await confirmationRepo.findByKey('CROSS-TEST-001');
    expect(confirmationTask).not.toBeNull();
    expect(confirmationTask?.status).toBe('pending');
    expect(confirmationTask?.ownerTeam).toBeDefined();
  });

  it('should update confirmation status when meaning is re-edited after rejection', async () => {
    const assetRepo = new AssetRepository();
    const confirmationRepo = new ConfirmationRepository();
    const meaningService = new MeaningService();
    
    await assetRepo.create({
      assetKey: 'CROSS-TEST-002',
      tableDisplayName: '退回测试表',
      columnDisplayName: '退回字段',
      sourceSystem: '测试系统',
      dataType: 'VARCHAR(100)',
      usageScore: 90.0,
      ddlComment: null,
    });
    
    await meaningService.createMeaning({
      assetKey: 'CROSS-TEST-002',
      meaningText: '初始释义',
      editedBy: '测试用户',
    });
    
    await confirmationRepo.update('CROSS-TEST-002', {
      status: 'rejected',
      confirmedAt: new Date(),
      confirmComment: '释义不准确，请修改',
    });
    
    const meaning2 = await meaningService.createMeaning({
      assetKey: 'CROSS-TEST-002',
      meaningText: '修改后的释义内容',
      editedBy: '测试用户',
    });
    
    expect(meaning2.versionNo).toBe(2);
    
    const task = await confirmationRepo.findByKey('CROSS-TEST-002');
    expect(task?.status).toBe('pending');
    expect(task?.confirmedAt).toBeNull();
    expect(task?.confirmComment).toBeNull();
  });
});

describe('Cross-Module Integration: Conflict Prevents Publishing', () => {
  it('should prevent publishing when conflict exists', async () => {
    const assetRepo = new AssetRepository();
    const meaningRepo = new MeaningRepository();
    const confirmationRepo = new ConfirmationRepository();
    const conflictRepo = new ConflictRepository();
    const publishService = new PublishService();
    
    await assetRepo.create({
      assetKey: 'CONFLICT-PUB-001',
      tableDisplayName: '冲突发布测试表',
      columnDisplayName: '冲突字段',
      sourceSystem: '测试系统',
      dataType: 'VARCHAR(100)',
      usageScore: 92.0,
      ddlComment: null,
    });
    
    await meaningRepo.create({
      assetKey: 'CONFLICT-PUB-001',
      versionNo: 1,
      meaningText: '初始释义',
      editedBy: '用户A',
    });
    
    await confirmationRepo.create({
      assetKey: 'CONFLICT-PUB-001',
      ownerTeam: '测试组',
      assigneeNo: 'EMP-0001',
      status: 'pending',
    });
    
    await confirmationRepo.update('CONFLICT-PUB-001', {
      status: 'confirmed',
      confirmedAt: new Date(),
      confirmComment: '已确认',
    });
    
    await conflictRepo.create({
      assetKey: 'CONFLICT-PUB-001',
      candidateMeaningId: 'CMID-CONFLICT-PUB',
      conflictReason: '存在释义冲突',
      mergeChoice: null,
      finalText: null,
    });
    
    await expect(publishService.createPublish({
      includedAssetKeys: ['CONFLICT-PUB-001'],
      releaseNote: '测试发布',
      publishedBy: '测试发布人',
    })).rejects.toThrow('存在未处理的冲突');
  });

  it('should allow publishing after conflict is resolved', async () => {
    const assetRepo = new AssetRepository();
    const meaningRepo = new MeaningRepository();
    const confirmationRepo = new ConfirmationRepository();
    const conflictRepo = new ConflictRepository();
    const publishService = new PublishService();
    
    await assetRepo.create({
      assetKey: 'RESOLVED-PUB-001',
      tableDisplayName: '已解决冲突发布测试表',
      columnDisplayName: '已解决字段',
      sourceSystem: '测试系统',
      dataType: 'VARCHAR(100)',
      usageScore: 93.0,
      ddlComment: null,
    });
    
    await meaningRepo.create({
      assetKey: 'RESOLVED-PUB-001',
      versionNo: 1,
      meaningText: '已解决冲突的释义',
      editedBy: '用户A',
    });
    
    await confirmationRepo.create({
      assetKey: 'RESOLVED-PUB-001',
      ownerTeam: '测试组',
      assigneeNo: 'EMP-0001',
      status: 'pending',
    });
    
    await confirmationRepo.update('RESOLVED-PUB-001', {
      status: 'confirmed',
      confirmedAt: new Date(),
      confirmComment: '已确认',
    });
    
    await conflictRepo.create({
      assetKey: 'RESOLVED-PUB-001',
      candidateMeaningId: 'CMID-RESOLVED-PUB',
      conflictReason: '存在释义冲突',
      mergeChoice: null,
      finalText: null,
    });
    
    await conflictRepo.resolve(
      'RESOLVED-PUB-001',
      'CMID-RESOLVED-PUB',
      'manual_merge',
      '合并后的最终释义'
    );
    
    const publish = await publishService.createPublish({
      includedAssetKeys: ['RESOLVED-PUB-001'],
      releaseNote: '冲突已解决，发布字段',
      publishedBy: '测试发布人',
    });
    
    expect(publish.publishNo).toBeDefined();
    expect(publish.includedAssetKeys).toContain('RESOLVED-PUB-001');
  });
});

describe('Cross-Module Integration: Confirmation Updates Multiple Modules', () => {
  it('should resolve conflict when confirmation is approved', async () => {
    const assetRepo = new AssetRepository();
    const meaningRepo = new MeaningRepository();
    const conflictRepo = new ConflictRepository();
    const confirmationService = new ConfirmationService();
    
    await assetRepo.create({
      assetKey: 'CONFIRM-RESOLVE-001',
      tableDisplayName: '确认解决冲突测试表',
      columnDisplayName: '确认字段',
      sourceSystem: '测试系统',
      dataType: 'VARCHAR(100)',
      usageScore: 91.0,
      ddlComment: null,
    });
    
    await meaningRepo.create({
      assetKey: 'CONFIRM-RESOLVE-001',
      versionNo: 1,
      meaningText: '待确认的释义',
      editedBy: '用户A',
    });
    
    await conflictRepo.create({
      assetKey: 'CONFIRM-RESOLVE-001',
      candidateMeaningId: 'CMID-CONFIRM-RESOLVE',
      conflictReason: '释义冲突需要确认',
      mergeChoice: null,
      finalText: null,
    });
    
    await confirmationService.confirmTask({
      assetKey: 'CONFIRM-RESOLVE-001',
      status: 'confirmed',
      confirmComment: '确认通过',
    });
    
    const conflict = await conflictRepo.findByKey('CONFIRM-RESOLVE-001');
    expect(conflict?.resolvedAt).not.toBeNull();
    expect(conflict?.mergeChoice).toBe('use_candidate');
  });
});

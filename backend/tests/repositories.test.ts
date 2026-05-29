import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Pool } from 'pg';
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

describe('AssetRepository', () => {
  it('should create and find asset', async () => {
    const repo = new AssetRepository();
    
    const asset = await repo.create({
      assetKey: 'TEST-ASSET-001',
      tableDisplayName: '测试表',
      columnDisplayName: '测试字段',
      sourceSystem: '测试系统',
      dataType: 'VARCHAR(100)',
      usageScore: 95.5,
      ddlComment: '测试注释',
    });
    
    expect(asset.assetKey).toBe('TEST-ASSET-001');
    expect(asset.tableDisplayName).toBe('测试表');
    
    const found = await repo.findByKey('TEST-ASSET-001');
    expect(found).not.toBeNull();
    expect(found?.columnDisplayName).toBe('测试字段');
  });

  it('should find all assets with filter', async () => {
    const repo = new AssetRepository();
    
    await repo.create({
      assetKey: 'TEST-ASSET-002',
      tableDisplayName: '订单表',
      columnDisplayName: '订单ID',
      sourceSystem: '订单系统',
      dataType: 'BIGINT',
      usageScore: 98.0,
      ddlComment: null,
    });
    
    const assets = await repo.findAll({ sourceSystem: '订单系统' });
    expect(assets.length).toBeGreaterThan(0);
    expect(assets[0].sourceSystem).toBe('订单系统');
  });
});

describe('MeaningRepository', () => {
  it('should create meaning version', async () => {
    const assetRepo = new AssetRepository();
    const meaningRepo = new MeaningRepository();
    
    await assetRepo.create({
      assetKey: 'TEST-MEANING-001',
      tableDisplayName: '用户表',
      columnDisplayName: '用户ID',
      sourceSystem: '用户系统',
      dataType: 'BIGINT',
      usageScore: 99.0,
      ddlComment: null,
    });
    
    const meaning = await meaningRepo.create({
      assetKey: 'TEST-MEANING-001',
      versionNo: 1,
      meaningText: '用户唯一标识符',
      businessFormula: 'NEXTVAL(user_id_seq)',
      exampleSentence: '用户ID 100001 标识用户张三',
      editedBy: '测试用户',
    });
    
    expect(meaning.versionNo).toBe(1);
    expect(meaning.meaningText).toBe('用户唯一标识符');
    
    const latest = await meaningRepo.findLatestVersion('TEST-MEANING-001');
    expect(latest).not.toBeNull();
    expect(latest?.editedBy).toBe('测试用户');
  });
});

describe('ConfirmationRepository', () => {
  it('should create and update confirmation task', async () => {
    const assetRepo = new AssetRepository();
    const confirmationRepo = new ConfirmationRepository();
    
    await assetRepo.create({
      assetKey: 'TEST-CONFIRM-001',
      tableDisplayName: '商品表',
      columnDisplayName: '商品ID',
      sourceSystem: '商品系统',
      dataType: 'BIGINT',
      usageScore: 97.0,
      ddlComment: null,
    });
    
    const task = await confirmationRepo.create({
      assetKey: 'TEST-CONFIRM-001',
      ownerTeam: '商品业务组',
      assigneeNo: 'EMP-0001',
      status: 'pending',
    });
    
    expect(task.status).toBe('pending');
    
    const updated = await confirmationRepo.update('TEST-CONFIRM-001', {
      status: 'confirmed',
      confirmedAt: new Date(),
      confirmComment: '释义准确',
    });
    
    expect(updated?.status).toBe('confirmed');
    expect(updated?.confirmComment).toBe('释义准确');
  });
});

describe('ConflictRepository', () => {
  it('should create and resolve conflict', async () => {
    const assetRepo = new AssetRepository();
    const conflictRepo = new ConflictRepository();
    
    await assetRepo.create({
      assetKey: 'TEST-CONFLICT-001',
      tableDisplayName: '支付表',
      columnDisplayName: '支付流水号',
      sourceSystem: '支付系统',
      dataType: 'VARCHAR(64)',
      usageScore: 96.0,
      ddlComment: null,
    });
    
    const conflict = await conflictRepo.create({
      assetKey: 'TEST-CONFLICT-001',
      candidateMeaningId: 'CMID-TEST-001',
      conflictReason: '释义存在冲突',
      mergeChoice: null,
      finalText: null,
    });
    
    expect(conflict.conflictReason).toBe('释义存在冲突');
    
    const hasUnresolved = await conflictRepo.hasUnresolvedConflict('TEST-CONFLICT-001');
    expect(hasUnresolved).toBe(true);
    
    const resolved = await conflictRepo.resolve(
      'TEST-CONFLICT-001',
      'CMID-TEST-001',
      'manual_merge',
      '合并后的释义文本'
    );
    
    expect(resolved?.mergeChoice).toBe('manual_merge');
    expect(resolved?.finalText).toBe('合并后的释义文本');
    expect(resolved?.resolvedAt).not.toBeNull();
  });
});

describe('PublishRepository', () => {
  it('should create publish record', async () => {
    const assetRepo = new AssetRepository();
    const publishRepo = new PublishRepository();
    
    await assetRepo.create({
      assetKey: 'TEST-PUBLISH-001',
      tableDisplayName: '库存表',
      columnDisplayName: '库存数量',
      sourceSystem: '库存系统',
      dataType: 'INT',
      usageScore: 94.0,
      ddlComment: null,
    });
    
    const record = await publishRepo.create({
      publishNo: 'PUB-TEST-001',
      includedAssetKeys: ['TEST-PUBLISH-001'],
      releaseNote: '测试发布',
      publishedBy: '测试发布人',
      rollbackFromNo: null,
    });
    
    expect(record.publishNo).toBe('PUB-TEST-001');
    expect(record.includedAssetKeys).toContain('TEST-PUBLISH-001');
    
    await publishRepo.markAssetsAsPublished('PUB-TEST-001', ['TEST-PUBLISH-001']);
    
    const isPublished = await publishRepo.isAssetPublished('TEST-PUBLISH-001');
    expect(isPublished).toBe(true);
  });
});

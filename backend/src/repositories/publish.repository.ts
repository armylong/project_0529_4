import { query, queryOne } from '../utils/database';
import { PublishRecord } from '../types/domain';

export interface PublishFilter {
  publishedBy?: string;
  limit?: number;
  offset?: number;
}

export class PublishRepository {
  async findAll(filter?: PublishFilter): Promise<PublishRecord[]> {
    let sql = `
      SELECT 
        publish_no as "publishNo",
        included_asset_keys as "includedAssetKeys",
        release_note as "releaseNote",
        published_by as "publishedBy",
        published_at as "publishedAt",
        rollback_from_no as "rollbackFromNo"
      FROM publish_records
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (filter?.publishedBy) {
      sql += ` AND published_by = $${paramIndex++}`;
      params.push(filter.publishedBy);
    }

    sql += ` ORDER BY published_at DESC`;

    if (filter?.limit) {
      sql += ` LIMIT $${paramIndex++}`;
      params.push(filter.limit);
    }

    if (filter?.offset) {
      sql += ` OFFSET $${paramIndex++}`;
      params.push(filter.offset);
    }

    return query<PublishRecord>(sql, params);
  }

  async findByPublishNo(publishNo: string): Promise<PublishRecord | null> {
    const sql = `
      SELECT 
        publish_no as "publishNo",
        included_asset_keys as "includedAssetKeys",
        release_note as "releaseNote",
        published_by as "publishedBy",
        published_at as "publishedAt",
        rollback_from_no as "rollbackFromNo"
      FROM publish_records
      WHERE publish_no = $1
    `;
    return queryOne<PublishRecord>(sql, [publishNo]);
  }

  async create(record: Omit<PublishRecord, 'publishedAt'>): Promise<PublishRecord> {
    const sql = `
      INSERT INTO publish_records (publish_no, included_asset_keys, release_note, published_by, rollback_from_no)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING 
        publish_no as "publishNo",
        included_asset_keys as "includedAssetKeys",
        release_note as "releaseNote",
        published_by as "publishedBy",
        published_at as "publishedAt",
        rollback_from_no as "rollbackFromNo"
    `;
    return queryOne<PublishRecord>(sql, [
      record.publishNo,
      record.includedAssetKeys,
      record.releaseNote,
      record.publishedBy,
      record.rollbackFromNo,
    ]) as Promise<PublishRecord>;
  }

  async markAssetsAsPublished(publishNo: string, assetKeys: string[]): Promise<void> {
    const sql = `
      INSERT INTO asset_publish_status (asset_key, publish_no)
      SELECT unnest($1::text[]), $2
    `;
    await query(sql, [assetKeys, publishNo]);
  }

  async isAssetPublished(assetKey: string): Promise<boolean> {
    const sql = `
      SELECT COUNT(*) as count
      FROM asset_publish_status
      WHERE asset_key = $1
    `;
    const result = await queryOne<{ count: string }>(sql, [assetKey]);
    return parseInt(result?.count || '0', 10) > 0;
  }

  async countPublishedAssets(): Promise<number> {
    const sql = `SELECT COUNT(DISTINCT asset_key) as count FROM asset_publish_status`;
    const result = await queryOne<{ count: string }>(sql);
    return parseInt(result?.count || '0', 10);
  }

  async countPublishedRecords(): Promise<number> {
    const sql = `SELECT COUNT(*) as count FROM publish_records`;
    const result = await queryOne<{ count: string }>(sql);
    return parseInt(result?.count || '0', 10);
  }
}

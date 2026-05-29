import { query, queryOne, transaction } from '../utils/database';
import { FieldAsset } from '../types/domain';

export interface AssetFilter {
  status?: string;
  sourceSystem?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export class AssetRepository {
  async findAll(filter?: AssetFilter): Promise<FieldAsset[]> {
    let sql = `
      SELECT 
        asset_key as "assetKey",
        table_display_name as "tableDisplayName",
        column_display_name as "columnDisplayName",
        source_system as "sourceSystem",
        data_type as "dataType",
        usage_score as "usageScore",
        ddl_comment as "ddlComment",
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM field_assets
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (filter?.sourceSystem) {
      sql += ` AND source_system = $${paramIndex++}`;
      params.push(filter.sourceSystem);
    }

    if (filter?.search) {
      sql += ` AND (table_display_name ILIKE $${paramIndex} OR column_display_name ILIKE $${paramIndex})`;
      params.push(`%${filter.search}%`);
      paramIndex++;
    }

    sql += ` ORDER BY usage_score DESC`;

    if (filter?.limit) {
      sql += ` LIMIT $${paramIndex++}`;
      params.push(filter.limit);
    }

    if (filter?.offset) {
      sql += ` OFFSET $${paramIndex++}`;
      params.push(filter.offset);
    }

    return query<FieldAsset>(sql, params);
  }

  async findByKey(assetKey: string): Promise<FieldAsset | null> {
    const sql = `
      SELECT 
        asset_key as "assetKey",
        table_display_name as "tableDisplayName",
        column_display_name as "columnDisplayName",
        source_system as "sourceSystem",
        data_type as "dataType",
        usage_score as "usageScore",
        ddl_comment as "ddlComment",
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM field_assets
      WHERE asset_key = $1
    `;
    return queryOne<FieldAsset>(sql, [assetKey]);
  }

  async create(asset: Omit<FieldAsset, 'createdAt' | 'updatedAt'>): Promise<FieldAsset> {
    const sql = `
      INSERT INTO field_assets (asset_key, table_display_name, column_display_name, source_system, data_type, usage_score, ddl_comment)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING 
        asset_key as "assetKey",
        table_display_name as "tableDisplayName",
        column_display_name as "columnDisplayName",
        source_system as "sourceSystem",
        data_type as "dataType",
        usage_score as "usageScore",
        ddl_comment as "ddlComment",
        created_at as "createdAt",
        updated_at as "updatedAt"
    `;
    return queryOne<FieldAsset>(sql, [
      asset.assetKey,
      asset.tableDisplayName,
      asset.columnDisplayName,
      asset.sourceSystem,
      asset.dataType,
      asset.usageScore,
      asset.ddlComment,
    ]) as Promise<FieldAsset>;
  }

  async update(assetKey: string, updates: Partial<FieldAsset>): Promise<FieldAsset | null> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (updates.tableDisplayName !== undefined) {
      fields.push(`table_display_name = $${paramIndex++}`);
      params.push(updates.tableDisplayName);
    }
    if (updates.columnDisplayName !== undefined) {
      fields.push(`column_display_name = $${paramIndex++}`);
      params.push(updates.columnDisplayName);
    }
    if (updates.usageScore !== undefined) {
      fields.push(`usage_score = $${paramIndex++}`);
      params.push(updates.usageScore);
    }
    if (updates.ddlComment !== undefined) {
      fields.push(`ddl_comment = $${paramIndex++}`);
      params.push(updates.ddlComment);
    }

    if (fields.length === 0) {
      return this.findByKey(assetKey);
    }

    fields.push(`updated_at = NOW()`);
    params.push(assetKey);

    const sql = `
      UPDATE field_assets
      SET ${fields.join(', ')}
      WHERE asset_key = $${paramIndex}
      RETURNING 
        asset_key as "assetKey",
        table_display_name as "tableDisplayName",
        column_display_name as "columnDisplayName",
        source_system as "sourceSystem",
        data_type as "dataType",
        usage_score as "usageScore",
        ddl_comment as "ddlComment",
        created_at as "createdAt",
        updated_at as "updatedAt"
    `;

    return queryOne<FieldAsset>(sql, params);
  }

  async count(filter?: AssetFilter): Promise<number> {
    let sql = 'SELECT COUNT(*) as count FROM field_assets WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (filter?.sourceSystem) {
      sql += ` AND source_system = $${paramIndex++}`;
      params.push(filter.sourceSystem);
    }

    if (filter?.search) {
      sql += ` AND (table_display_name ILIKE $${paramIndex} OR column_display_name ILIKE $${paramIndex})`;
      params.push(`%${filter.search}%`);
    }

    const result = await queryOne<{ count: string }>(sql, params);
    return parseInt(result?.count || '0', 10);
  }
}

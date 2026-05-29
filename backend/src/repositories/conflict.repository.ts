import { query, queryOne } from '../utils/database';
import { ConflictMerge } from '../types/domain';

export interface ConflictFilter {
  resolved?: boolean;
  limit?: number;
  offset?: number;
}

export class ConflictRepository {
  async findAll(filter?: ConflictFilter): Promise<ConflictMerge[]> {
    let sql = `
      SELECT 
        asset_key as "assetKey",
        candidate_meaning_id as "candidateMeaningId",
        conflict_reason as "conflictReason",
        merge_choice as "mergeChoice",
        final_text as "finalText",
        created_at as "createdAt",
        resolved_at as "resolvedAt"
      FROM conflict_merges
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (filter?.resolved !== undefined) {
      if (filter.resolved) {
        sql += ` AND resolved_at IS NOT NULL`;
      } else {
        sql += ` AND resolved_at IS NULL`;
      }
    }

    sql += ` ORDER BY created_at DESC`;

    if (filter?.limit) {
      sql += ` LIMIT $${paramIndex++}`;
      params.push(filter.limit);
    }

    if (filter?.offset) {
      sql += ` OFFSET $${paramIndex++}`;
      params.push(filter.offset);
    }

    return query<ConflictMerge>(sql, params);
  }

  async findByAssetKey(assetKey: string): Promise<ConflictMerge | null> {
    const sql = `
      SELECT 
        asset_key as "assetKey",
        candidate_meaning_id as "candidateMeaningId",
        conflict_reason as "conflictReason",
        merge_choice as "mergeChoice",
        final_text as "finalText",
        created_at as "createdAt",
        resolved_at as "resolvedAt"
      FROM conflict_merges
      WHERE asset_key = $1 AND resolved_at IS NULL
    `;
    return queryOne<ConflictMerge>(sql, [assetKey]);
  }

  async create(conflict: Omit<ConflictMerge, 'createdAt' | 'resolvedAt'>): Promise<ConflictMerge> {
    const sql = `
      INSERT INTO conflict_merges (asset_key, candidate_meaning_id, conflict_reason, merge_choice, final_text)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING 
        asset_key as "assetKey",
        candidate_meaning_id as "candidateMeaningId",
        conflict_reason as "conflictReason",
        merge_choice as "mergeChoice",
        final_text as "finalText",
        created_at as "createdAt",
        resolved_at as "resolvedAt"
    `;
    return queryOne<ConflictMerge>(sql, [
      conflict.assetKey,
      conflict.candidateMeaningId,
      conflict.conflictReason,
      conflict.mergeChoice,
      conflict.finalText,
    ]) as Promise<ConflictMerge>;
  }

  async resolve(
    assetKey: string,
    candidateMeaningId: string,
    mergeChoice: string,
    finalText: string
  ): Promise<ConflictMerge | null> {
    const sql = `
      UPDATE conflict_merges
      SET merge_choice = $1, final_text = $2, resolved_at = NOW()
      WHERE asset_key = $3 AND candidate_meaning_id = $4
      RETURNING 
        asset_key as "assetKey",
        candidate_meaning_id as "candidateMeaningId",
        conflict_reason as "conflictReason",
        merge_choice as "mergeChoice",
        final_text as "finalText",
        created_at as "createdAt",
        resolved_at as "resolvedAt"
    `;
    return queryOne<ConflictMerge>(sql, [mergeChoice, finalText, assetKey, candidateMeaningId]);
  }

  async hasUnresolvedConflict(assetKey: string): Promise<boolean> {
    const sql = `
      SELECT COUNT(*) as count
      FROM conflict_merges
      WHERE asset_key = $1 AND resolved_at IS NULL
    `;
    const result = await queryOne<{ count: string }>(sql, [assetKey]);
    return parseInt(result?.count || '0', 10) > 0;
  }

  async countUnresolved(): Promise<number> {
    const sql = `SELECT COUNT(*) as count FROM conflict_merges WHERE resolved_at IS NULL`;
    const result = await queryOne<{ count: string }>(sql);
    return parseInt(result?.count || '0', 10);
  }
}

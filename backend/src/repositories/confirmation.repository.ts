import { query, queryOne } from '../utils/database';
import { ConfirmationTask } from '../types/domain';

export interface ConfirmationFilter {
  status?: string;
  ownerTeam?: string;
  assigneeNo?: string;
  limit?: number;
  offset?: number;
}

export class ConfirmationRepository {
  async findAll(filter?: ConfirmationFilter): Promise<ConfirmationTask[]> {
    let sql = `
      SELECT 
        asset_key as "assetKey",
        owner_team as "ownerTeam",
        assignee_no as "assigneeNo",
        requested_at as "requestedAt",
        confirmed_at as "confirmedAt",
        confirm_comment as "confirmComment",
        status
      FROM confirmation_tasks
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (filter?.status) {
      sql += ` AND status = $${paramIndex++}`;
      params.push(filter.status);
    }

    if (filter?.ownerTeam) {
      sql += ` AND owner_team = $${paramIndex++}`;
      params.push(filter.ownerTeam);
    }

    if (filter?.assigneeNo) {
      sql += ` AND assignee_no = $${paramIndex++}`;
      params.push(filter.assigneeNo);
    }

    sql += ` ORDER BY requested_at DESC`;

    if (filter?.limit) {
      sql += ` LIMIT $${paramIndex++}`;
      params.push(filter.limit);
    }

    if (filter?.offset) {
      sql += ` OFFSET $${paramIndex++}`;
      params.push(filter.offset);
    }

    return query<ConfirmationTask>(sql, params);
  }

  async findByAssetKey(assetKey: string): Promise<ConfirmationTask | null> {
    const sql = `
      SELECT 
        asset_key as "assetKey",
        owner_team as "ownerTeam",
        assignee_no as "assigneeNo",
        requested_at as "requestedAt",
        confirmed_at as "confirmedAt",
        confirm_comment as "confirmComment",
        status
      FROM confirmation_tasks
      WHERE asset_key = $1
    `;
    return queryOne<ConfirmationTask>(sql, [assetKey]);
  }

  async create(task: Omit<ConfirmationTask, 'requestedAt' | 'confirmedAt' | 'confirmComment'>): Promise<ConfirmationTask> {
    const sql = `
      INSERT INTO confirmation_tasks (asset_key, owner_team, assignee_no, status)
      VALUES ($1, $2, $3, $4)
      RETURNING 
        asset_key as "assetKey",
        owner_team as "ownerTeam",
        assignee_no as "assigneeNo",
        requested_at as "requestedAt",
        confirmed_at as "confirmedAt",
        confirm_comment as "confirmComment",
        status
    `;
    return queryOne<ConfirmationTask>(sql, [
      task.assetKey,
      task.ownerTeam,
      task.assigneeNo,
      task.status,
    ]) as Promise<ConfirmationTask>;
  }

  async update(assetKey: string, updates: Partial<ConfirmationTask>): Promise<ConfirmationTask | null> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (updates.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      params.push(updates.status);
    }
    if (updates.confirmedAt !== undefined) {
      fields.push(`confirmed_at = $${paramIndex++}`);
      params.push(updates.confirmedAt);
    }
    if (updates.confirmComment !== undefined) {
      fields.push(`confirm_comment = $${paramIndex++}`);
      params.push(updates.confirmComment);
    }

    if (fields.length === 0) {
      return this.findByAssetKey(assetKey);
    }

    params.push(assetKey);

    const sql = `
      UPDATE confirmation_tasks
      SET ${fields.join(', ')}
      WHERE asset_key = $${paramIndex}
      RETURNING 
        asset_key as "assetKey",
        owner_team as "ownerTeam",
        assignee_no as "assigneeNo",
        requested_at as "requestedAt",
        confirmed_at as "confirmedAt",
        confirm_comment as "confirmComment",
        status
    `;

    return queryOne<ConfirmationTask>(sql, params);
  }

  async count(filter?: ConfirmationFilter): Promise<number> {
    let sql = 'SELECT COUNT(*) as count FROM confirmation_tasks WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (filter?.status) {
      sql += ` AND status = $${paramIndex++}`;
      params.push(filter.status);
    }

    if (filter?.ownerTeam) {
      sql += ` AND owner_team = $${paramIndex++}`;
      params.push(filter.ownerTeam);
    }

    const result = await queryOne<{ count: string }>(sql, params);
    return parseInt(result?.count || '0', 10);
  }

  async countConfirmed(): Promise<number> {
    const sql = `SELECT COUNT(*) as count FROM confirmation_tasks WHERE status = 'confirmed'`;
    const result = await queryOne<{ count: string }>(sql);
    return parseInt(result?.count || '0', 10);
  }
}

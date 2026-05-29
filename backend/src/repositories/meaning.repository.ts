import { query, queryOne } from '../utils/database';
import { MeaningVersion } from '../types/domain';

export class MeaningRepository {
  async findVersionsByAssetKey(assetKey: string): Promise<MeaningVersion[]> {
    const sql = `
      SELECT 
        asset_key as "assetKey",
        version_no as "versionNo",
        meaning_text as "meaningText",
        business_formula as "businessFormula",
        example_sentence as "exampleSentence",
        edited_by as "editedBy",
        edited_at as "editedAt"
      FROM meaning_versions
      WHERE asset_key = $1
      ORDER BY version_no DESC
    `;
    return query<MeaningVersion>(sql, [assetKey]);
  }

  async findLatestVersion(assetKey: string): Promise<MeaningVersion | null> {
    const sql = `
      SELECT 
        asset_key as "assetKey",
        version_no as "versionNo",
        meaning_text as "meaningText",
        business_formula as "businessFormula",
        example_sentence as "exampleSentence",
        edited_by as "editedBy",
        edited_at as "editedAt"
      FROM meaning_versions
      WHERE asset_key = $1
      ORDER BY version_no DESC
      LIMIT 1
    `;
    return queryOne<MeaningVersion>(sql, [assetKey]);
  }

  async create(meaning: Omit<MeaningVersion, 'editedAt'>): Promise<MeaningVersion> {
    const sql = `
      INSERT INTO meaning_versions (asset_key, version_no, meaning_text, business_formula, example_sentence, edited_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING 
        asset_key as "assetKey",
        version_no as "versionNo",
        meaning_text as "meaningText",
        business_formula as "businessFormula",
        example_sentence as "exampleSentence",
        edited_by as "editedBy",
        edited_at as "editedAt"
    `;
    return queryOne<MeaningVersion>(sql, [
      meaning.assetKey,
      meaning.versionNo,
      meaning.meaningText,
      meaning.businessFormula,
      meaning.exampleSentence,
      meaning.editedBy,
    ]) as Promise<MeaningVersion>;
  }

  async getNextVersionNumber(assetKey: string): Promise<number> {
    const sql = `
      SELECT COALESCE(MAX(version_no), 0) + 1 as next_version
      FROM meaning_versions
      WHERE asset_key = $1
    `;
    const result = await queryOne<{ next_version: string }>(sql, [assetKey]);
    return parseInt(result?.next_version || '1', 10);
  }

  async countAssetsWithMeaning(): Promise<number> {
    const sql = `
      SELECT COUNT(DISTINCT asset_key) as count
      FROM meaning_versions
    `;
    const result = await queryOne<{ count: string }>(sql);
    return parseInt(result?.count || '0', 10);
  }
}

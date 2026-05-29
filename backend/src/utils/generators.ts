import { v4 as uuidv4 } from 'uuid';

export function generateAssetKey(): string {
  return `AST-${Date.now()}-${uuidv4().substring(0, 8)}`;
}

export function generatePublishNo(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = uuidv4().substring(0, 6).toUpperCase();
  return `PUB-${year}${month}${day}-${random}`;
}

export function generateCandidateMeaningId(): string {
  return `CMID-${Date.now()}-${uuidv4().substring(0, 8)}`;
}

export function generateAssigneeNo(): string {
  return `EMP-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
}

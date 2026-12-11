/**
 * Firestore Rules Verification Suite (Phase 0 Security Spec)
 * Validates Dirty Dozen adversarial cases against firestore.rules invariants.
 */
export interface DirtyDozenCase {
  id: number;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: 'anonymous' | 'unverified_email_spoof' | 'non_admin' | 'admin';
  expected: 'PERMISSION_DENIED' | 'ALLOW';
  description: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  { id: 1, collection: 'properties', operation: 'get', actor: 'anonymous', expected: 'PERMISSION_DENIED', description: 'Read draft property as anonymous' },
  { id: 2, collection: 'properties', operation: 'list', actor: 'anonymous', expected: 'PERMISSION_DENIED', description: 'Unfiltered list exposing drafts' },
  { id: 3, collection: 'properties', operation: 'create', actor: 'non_admin', expected: 'PERMISSION_DENIED', description: 'Non-admin property creation' },
  { id: 4, collection: 'settings', operation: 'update', actor: 'non_admin', expected: 'PERMISSION_DENIED', description: 'Non-admin settings hijack' },
  { id: 5, collection: 'leads', operation: 'list', actor: 'anonymous', expected: 'PERMISSION_DENIED', description: 'Anonymous PII scraping on leads' },
  { id: 6, collection: 'leads', operation: 'create', actor: 'anonymous', expected: 'PERMISSION_DENIED', description: 'Lead created directly as concluido' },
  { id: 7, collection: 'leads', operation: 'create', actor: 'anonymous', expected: 'PERMISSION_DENIED', description: 'Shadow field injection on lead' },
  { id: 8, collection: 'leads', operation: 'create', actor: 'anonymous', expected: 'PERMISSION_DENIED', description: 'Forged createdAt timestamp on lead' },
  { id: 9, collection: 'leads', operation: 'create', actor: 'anonymous', expected: 'PERMISSION_DENIED', description: 'Oversized/invalid document ID poisoning' },
  { id: 10, collection: 'leads', operation: 'create', actor: 'anonymous', expected: 'PERMISSION_DENIED', description: '50KB message Denial-of-Wallet payload' },
  { id: 11, collection: 'properties', operation: 'create', actor: 'unverified_email_spoof', expected: 'PERMISSION_DENIED', description: 'Unverified email spoofing admin' },
  { id: 12, collection: 'admins', operation: 'create', actor: 'non_admin', expected: 'PERMISSION_DENIED', description: 'Self-assigned admin privilege escalation' },
];

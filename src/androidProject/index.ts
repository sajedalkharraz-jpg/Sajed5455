import firestoreRulesRaw from '../../firestore.rules?raw';
import storageRulesRaw from '../../storage.rules?raw';
import blueprintRaw from '../../firebase-blueprint.json?raw';
import { androidConfigFiles, ProjectFile } from './configFiles';
import { androidCoreKotlinFiles } from './coreKotlinFiles';
import { androidScreenKotlinFiles } from './screenKotlinFiles';

export const FIRESTORE_RULES_CONTENT = firestoreRulesRaw;
export const STORAGE_RULES_CONTENT = storageRulesRaw;

export const ANDROID_PROJECT_FILES: ProjectFile[] = [
  ...androidConfigFiles,
  ...androidCoreKotlinFiles,
  ...androidScreenKotlinFiles,
  {
    path: 'firestore.rules',
    language: 'rules',
    group: 'Firebase & Security',
    content: firestoreRulesRaw,
  },
  {
    path: 'storage.rules',
    language: 'rules',
    group: 'Firebase & Security',
    content: storageRulesRaw,
  },
  {
    path: 'firebase-blueprint.json',
    language: 'json',
    group: 'Firebase & Security',
    content: blueprintRaw,
  },
];

export type { ProjectFile };

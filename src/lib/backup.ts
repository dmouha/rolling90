import { toIso } from './core';
import { backupFile, State } from './state';
import { download } from './web';

export const saveBackup = (s: State, today: number) => download(`rolling90-backup-${toIso(today)}.json`, backupFile(s), 'application/json');

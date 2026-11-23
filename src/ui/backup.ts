import {
  BackupError, MAX_BACKUP_BYTES, exportPilotBackup, parsePilotBackup,
  restorePilotBackup, type ParsedBackup,
} from '../game/backup';
import { element } from './interface';

export function installPilotBackup(prepareReload: () => void): void {
  const section = document.createElement('details');
  section.className = 'backup-settings';
  const summary = document.createElement('summary');
  summary.textContent = 'Pilot backup and restore';
  section.append(summary);
  const explanation = document.createElement('p');
  explanation.textContent = 'Download your cockpit settings, keyboard controls, scores, milestones, flight journal and saved expedition. Import a backup to transfer them to this browser.';
  section.append(explanation);
  const exportButton = document.createElement('button');
  exportButton.type = 'button';
  exportButton.id = 'export-pilot-backup';
  exportButton.textContent = 'Download pilot backup';
  const input = document.createElement('input');
  input.type = 'file';
  input.id = 'pilot-backup-file';
  input.accept = '.json,application/json';
  const label = document.createElement('label');
  label.htmlFor = input.id;
  label.textContent = 'Choose a pilot backup (JSON, up to 128 KB)';
  const preview = document.createElement('div');
  preview.id = 'pilot-backup-preview';
  preview.className = 'backup-preview';
  preview.hidden = true;
  const restoreButton = document.createElement('button');
  restoreButton.type = 'button';
  restoreButton.id = 'restore-pilot-backup';
  restoreButton.textContent = 'Replace this pilot profile and reload';
  restoreButton.disabled = true;
  const status = document.createElement('p');
  status.id = 'pilot-backup-status';
  status.className = 'profile-status';
  status.setAttribute('role', 'status');
  const privacy = document.createElement('p');
  privacy.className = 'manual-footnote';
  privacy.textContent = 'Files stay on your device. A restore replaces this game’s local data; other websites and browser data are untouched. Download your current backup before replacing it.';
  section.append(exportButton, label, input, preview, restoreButton, status, privacy);
  element('settings-dialog').append(section);
  let candidate: ParsedBackup | null = null;
  let revision = 0;

  function message(text: string, error = false): void {
    status.textContent = text;
    status.dataset.error = String(error);
  }

  function reset(): void {
    revision++;
    candidate = null;
    input.value = '';
    restoreButton.disabled = true;
    preview.hidden = true;
    preview.replaceChildren();
  }

  exportButton.addEventListener('click', () => {
    try {
      const text = exportPilotBackup();
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `orbital-frontier-pilot-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      message('Pilot backup downloaded. Keep it somewhere you can find later.');
    } catch (error) {
      message(error instanceof BackupError ? error.message : 'This browser could not export your pilot profile.', true);
    }
  });

  input.addEventListener('change', async () => {
    const currentRevision = ++revision;
    const file = input.files?.[0];
    candidate = null;
    restoreButton.disabled = true;
    preview.hidden = true;
    preview.replaceChildren();
    if (!file) { message('No backup selected.'); return; }
    if (file.size > MAX_BACKUP_BYTES) { message('That backup is too large. The limit is 128 KB.', true); return; }
    message('Checking pilot backup…');
    try {
      const text = await file.text();
      if (revision !== currentRevision) return;
      candidate = parsePilotBackup(text);
      const title = document.createElement('strong');
      title.textContent = 'Ready to restore';
      const date = document.createElement('p');
      date.textContent = `Exported ${new Date(candidate.summary.createdAt).toLocaleString()}`;
      const records = document.createElement('p');
      records.textContent = `${candidate.summary.flights} flights · ${candidate.summary.achievements} milestones`;
      const checkpoint = document.createElement('p');
      checkpoint.textContent = candidate.summary.savedMission ? `Saved expedition: ${candidate.summary.savedMission}` : 'No saved expedition in this backup.';
      preview.append(title, date, records, checkpoint);
      preview.hidden = false;
      restoreButton.disabled = false;
      message('Backup checked. Your current profile changes only when you choose Replace.');
    } catch (error) {
      if (revision !== currentRevision) return;
      message(error instanceof BackupError ? error.message : 'The selected file could not be read.', true);
    }
  });

  restoreButton.addEventListener('click', () => {
    if (!candidate) return;
    restoreButton.disabled = true;
    const result = restorePilotBackup(candidate.file);
    message(result.message, !result.ok);
    if (!result.ok) { restoreButton.disabled = false; return; }
    // Forget the current flight before reload; beforeunload must not overwrite the imported checkpoint.
    prepareReload();
    reset();
    window.location.reload();
  });
  element('settings-dialog').addEventListener('close', reset);
}

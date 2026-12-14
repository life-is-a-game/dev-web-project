import { createHash } from 'node:crypto';

export function scheduleRevision(snapshot) {
  return '"' + createHash('sha256').update(JSON.stringify(snapshot)).digest('hex') + '"';
}

export function requireScheduleRevision(tag, snapshot, fail) {
  if (!tag) fail(428, 'schedule_revision_required', 'Reload the schedule before changing it.');
  if (tag !== scheduleRevision(snapshot)) {
    fail(412, 'schedule_changed', 'The schedule changed in another tab. Reload it before making changes.');
  }
}

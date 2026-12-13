import { SpaceEvent } from '../models/space';
import { ApiRequest, expectArray } from './api-request';

interface Notification {
  messageType: string;
  messageID: string;
  messageURL: string;
  messageIssueTime: string;
  messageBody: string;
}

export const EVENT_LABELS: Record<string, string> = {
  FLR: 'Solar flare',
  CME: 'Coronal mass ejection',
  GST: 'Geomagnetic storm',
  SEP: 'Solar energetic particles',
  IPS: 'Interplanetary shock',
  MPC: 'Magnetopause crossing',
  RBE: 'Radiation belt enhancement',
  HSS: 'High speed stream',
  Report: 'Weekly report',
};

/** DONKI accepts at most 30 days. */
export function eventsRequest(start: string, end: string): ApiRequest {
  return {
    url: '/api/nasa/DONKI/notifications',
    params: { type: 'all', startDate: start, endDate: end },
  };
}

/** The message is a Markdown report; keep the first paragraphs of its summary. */
function summaryOf(body: string): string {
  const summary = body.split(/##\s*Summary:?/)[1] ?? body;
  const text = summary
    .split(/\n##/)[0]
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && !line.startsWith('Activity ID'))
    .join(' ');
  return text.length > 420 ? `${text.slice(0, 420).replace(/\s+\S*$/, '')}…` : text;
}

/** Newest first. */
export function parseNotifications(response: unknown): SpaceEvent[] {
  return expectArray(response as Notification[], 'DONKI')
    .map((note): SpaceEvent => {
      const speed = /speed:\s*~?\s*(\d+)\s*km\/s/i.exec(note.messageBody);
      return {
        id: note.messageID,
        type: note.messageType,
        label: EVENT_LABELS[note.messageType] ?? note.messageType,
        time: note.messageIssueTime,
        summary: summaryOf(note.messageBody),
        url: note.messageURL,
        speedKms: speed ? Number(speed[1]) : null,
      };
    })
    .sort((a, b) => b.time.localeCompare(a.time));
}

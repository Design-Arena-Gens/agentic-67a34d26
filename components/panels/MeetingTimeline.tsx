'use client';

import { format, formatDistanceToNowStrict, parseISO } from 'date-fns';
import classNames from 'classnames';
import { usePlannerStore } from '@/hooks/usePlannerStore';

const urgencyTheme: Record<'normal' | 'urgent', string> = {
  normal: 'bg-sky-500/20 text-sky-200 border-sky-500/40',
  urgent: 'bg-rose-500/20 text-rose-100 border-rose-500/40',
};

const MeetingTimeline = () => {
  const meetings = usePlannerStore((state) => state.meetings);
  const employees = usePlannerStore((state) => state.employees);
  const cancelMeeting = usePlannerStore((state) => state.cancelMeeting);

  const sorted = [...meetings].sort(
    (a, b) => parseISO(a.start).getTime() - parseISO(b.start).getTime(),
  );

  if (sorted.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-800 p-4 text-sm text-slate-500">
        No meetings scheduled yet. Drop an urgent sync to auto-balance workloads.
      </p>
    );
  }

  return (
    <ol className="space-y-4">
      {sorted.map((meeting) => {
        const start = parseISO(meeting.start);
        const end = new Date(start.getTime() + meeting.durationMinutes * 60000);
        const participantNames = meeting.participants
          .map((participantId) => employees.find((employee) => employee.id === participantId)?.name)
          .filter(Boolean)
          .join(', ');
        return (
          <li key={meeting.id} className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">{meeting.title}</h3>
                <p className="text-xs text-slate-400">{meeting.agenda || 'No agenda shared.'}</p>
              </div>
              <span className={classNames('inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide', urgencyTheme[meeting.urgency])}>
                {meeting.urgency === 'urgent' ? 'Urgent' : 'Routine'}
              </span>
            </header>
            <dl className="grid grid-cols-2 gap-2 text-xs text-slate-200">
              <div>
                <dt className="text-slate-500">Starts</dt>
                <dd>{format(start, 'MMM d, hh:mm a')}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Ends</dt>
                <dd>{format(end, 'MMM d, hh:mm a')}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Participants</dt>
                <dd>{participantNames || 'Select attendees'}</dd>
              </div>
              {meeting.location ? (
                <div className="col-span-2">
                  <dt className="text-slate-500">Location</dt>
                  <dd>{meeting.location}</dd>
                </div>
              ) : null}
            </dl>
            <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <span>
                Starts in {formatDistanceToNowStrict(start, { addSuffix: false })}
              </span>
              <button
                onClick={() => cancelMeeting(meeting.id)}
                className="inline-flex items-center rounded-lg border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-300 transition hover:border-rose-500 hover:text-rose-200"
              >
                Cancel / release slot
              </button>
            </footer>
          </li>
        );
      })}
    </ol>
  );
};

export default MeetingTimeline;

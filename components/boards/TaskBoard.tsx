'use client';

import { format, parseISO } from 'date-fns';
import classNames from 'classnames';
import { usePlannerStore } from '@/hooks/usePlannerStore';
import { Priority, Task } from '@/lib/types';

const statusBuckets = [
  { id: 'pending', label: 'Queued', accent: 'border-slate-800' },
  { id: 'in-progress', label: 'In motion', accent: 'border-amber-500/60' },
  { id: 'done', label: 'Closed', accent: 'border-emerald-500/60' },
] as const;

const priorityHue: Record<Priority, string> = {
  low: 'bg-slate-700 text-slate-200',
  medium: 'bg-sky-600/80 text-white',
  high: 'bg-ember text-white',
  critical: 'bg-rose-600 text-white',
};

const channelLabels: Record<string, string> = {
  email: 'Gmail',
  whatsapp: 'WhatsApp',
  sms: 'SMS',
  alarm: 'Alarm',
};

const sortByUrgency = (tasks: Task[]) =>
  [...tasks].sort((a, b) => {
    const priorityScore: Record<Priority, number> = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1,
    };
    const diff = priorityScore[b.priority] - priorityScore[a.priority];
    if (diff !== 0) return diff;
    return parseISO(a.plannedStart).getTime() - parseISO(b.plannedStart).getTime();
  });

const TaskCard = ({ task }: { task: Task }) => {
  const employee = usePlannerStore((state) =>
    state.employees.find((person) => person.id === task.ownerId),
  );
  const updateStatus = usePlannerStore((state) => state.updateTaskStatus);

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-white">{task.title}</h3>
          <p className="text-xs text-slate-400">{task.description}</p>
        </div>
        <span
          className={classNames(
            'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide',
            priorityHue[task.priority],
          )}
        >
          {task.priority}
        </span>
      </header>
      <dl className="grid grid-cols-2 gap-2 text-xs text-slate-300">
        <div>
          <dt className="text-slate-500">Start</dt>
          <dd>{format(parseISO(task.plannedStart), 'MMM d, hh:mm a')}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Deadline</dt>
          <dd>{format(parseISO(task.dueDate), 'MMM d, hh:mm a')}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Owner</dt>
          <dd>{employee?.name ?? 'Unassigned'}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Reminders</dt>
          <dd>
            {task.reminderChannels.length > 0
              ? task.reminderChannels.map((channel) => channelLabels[channel]).join(', ')
              : 'None'}
          </dd>
        </div>
      </dl>
      {task.autoRescheduled ? (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-xs text-amber-200">
          {task.rescheduleNotes}
        </p>
      ) : null}
      <footer className="mt-auto flex flex-wrap gap-2">
        {statusBuckets.map((bucket) => (
          <button
            key={bucket.id}
            onClick={() => updateStatus(task.id, bucket.id)}
            className={classNames(
              'rounded-lg border px-3 py-1 text-xs font-semibold transition',
              task.status === bucket.id
                ? 'border-aurora bg-aurora/20 text-aurora'
                : 'border-slate-700 text-slate-300 hover:border-slate-500',
            )}
          >
            {bucket.label}
          </button>
        ))}
      </footer>
    </article>
  );
};

const TaskBoard = () => {
  const tasks = usePlannerStore((state) => state.tasks);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {statusBuckets.map((bucket) => (
        <div key={bucket.id} className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
          <header className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">{bucket.label}</h3>
            <span className="text-xs text-slate-500">
              {tasks.filter((task) => task.status === bucket.id).length}
            </span>
          </header>
          <div className="grid gap-3">
            {sortByUrgency(tasks.filter((task) => task.status === bucket.id)).map((task) => (
              <TaskCard task={task} key={task.id} />
            ))}
            {tasks.filter((task) => task.status === bucket.id).length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-600">
                No tasks here yet.
              </p>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskBoard;

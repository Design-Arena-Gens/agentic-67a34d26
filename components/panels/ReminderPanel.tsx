'use client';

import { FormEvent, useEffect, useState } from 'react';
import { addMinutes, format, formatISO, parseISO } from 'date-fns';
import { buildReminderTemplate } from '@/lib/scheduler';
import { ReminderChannel } from '@/lib/types';
import { usePlannerStore } from '@/hooks/usePlannerStore';

const channelOptions: { id: ReminderChannel; label: string }[] = [
  { id: 'whatsapp', label: 'WhatsApp push' },
  { id: 'email', label: 'Gmail nudge' },
  { id: 'sms', label: 'SMS ping' },
  { id: 'alarm', label: 'Alarm tone' },
];

const ReminderPanel = () => {
  const tasks = usePlannerStore((state) => state.tasks);
  const employees = usePlannerStore((state) => state.employees);
  const reminders = usePlannerStore((state) => state.reminders);
  const addReminder = usePlannerStore((state) => state.addReminder);
  const acknowledgeReminder = usePlannerStore((state) => state.acknowledgeReminder);

  const [taskId, setTaskId] = useState(tasks.at(0)?.id ?? '');
  const [scheduledFor, setScheduledFor] = useState(
    formatISO(addMinutes(new Date(), 30), { representation: 'complete' }).slice(0, 16),
  );
  const [channels, setChannels] = useState<ReminderChannel[]>(['whatsapp']);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const task = tasks.find((entry) => entry.id === taskId);
    const employee = task ? employees.find((person) => person.id === task.ownerId) : undefined;
    if (!task || !employee) return;
    const template = buildReminderTemplate(task, employee.name, channels[0] ?? 'WhatsApp');
    setMessage(template);
  }, [taskId, channels, tasks, employees]);

  const toggleChannel = (channel: ReminderChannel) => {
    setChannels((prev) =>
      prev.includes(channel)
        ? prev.filter((entry) => entry !== channel)
        : [...prev, channel],
    );
  };

  const pendingReminders = reminders.filter((reminder) => !reminder.acknowledged);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!taskId || channels.length === 0) return;
    const scheduled = new Date(scheduledFor).toISOString();
    addReminder({
      targetType: 'task',
      targetId: taskId,
      scheduledFor: scheduled,
      channels,
      message,
    });
  };

  return (
    <div className="grid gap-6">
      <section className="space-y-3">
        <header className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Queued reminders</h3>
          <span className="text-xs text-slate-500">{pendingReminders.length} pending</span>
        </header>
        <ul className="space-y-3">
          {pendingReminders.map((reminder) => {
            const task = tasks.find((entry) => entry.id === reminder.targetId);
            const owner = task ? employees.find((person) => person.id === task.ownerId) : undefined;
            return (
              <li key={reminder.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <header className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{task?.title ?? 'Task'}</p>
                    <p className="text-xs text-slate-400">
                      {owner?.name ?? 'Unknown'} — remind via {reminder.channels.join(', ')}
                    </p>
                  </div>
                  <time className="text-xs text-slate-400">
                    {format(parseISO(reminder.scheduledFor), 'MMM d, hh:mm a')}
                  </time>
                </header>
                <p className="mt-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-300">
                  {reminder.message}
                </p>
                <footer className="mt-3 flex justify-end">
                  <button
                    onClick={() => acknowledgeReminder(reminder.id)}
                    className="rounded-lg border border-emerald-400/60 px-3 py-1 text-xs font-semibold text-emerald-200 transition hover:border-emerald-300 hover:text-emerald-100"
                  >
                    Mark sent
                  </button>
                </footer>
              </li>
            );
          })}
          {pendingReminders.length === 0 ? (
            <li className="rounded-xl border border-dashed border-slate-800 p-4 text-sm text-slate-500">
              All reminders are clear. Queue one to keep momentum.
            </li>
          ) : null}
        </ul>
      </section>
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-white">Quick compose</h3>
        <form className="grid gap-3" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <label className="text-sm text-slate-300" htmlFor="reminder-task">
              Choose task
            </label>
            <select
              id="reminder-task"
              value={taskId}
              onChange={(event) => setTaskId(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
            >
              {tasks.map((task) => {
                const owner = employees.find((employee) => employee.id === task.ownerId);
                return (
                  <option value={task.id} key={task.id}>
                    {task.title} — {owner?.name}
                  </option>
                );
              })}
            </select>
          </div>
          <div className="grid gap-2">
            <label className="text-sm text-slate-300" htmlFor="reminder-time">
              Send at
            </label>
            <input
              id="reminder-time"
              type="datetime-local"
              value={scheduledFor}
              onChange={(event) => setScheduledFor(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
            />
          </div>
          <fieldset className="grid gap-2">
            <legend className="text-sm text-slate-300">Channels</legend>
            <div className="flex flex-wrap gap-3">
              {channelOptions.map((channel) => (
                <label key={channel.id} className="inline-flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={channels.includes(channel.id)}
                    onChange={() => toggleChannel(channel.id)}
                    className="rounded border-slate-600 bg-slate-800 text-aurora focus:ring-aurora"
                  />
                  {channel.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-2">
            <label className="text-sm text-slate-300" htmlFor="reminder-message">
              Message body
            </label>
            <textarea
              id="reminder-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-xl bg-aurora px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-aurora/90"
          >
            Queue reminder
          </button>
        </form>
      </section>
    </div>
  );
};

export default ReminderPanel;

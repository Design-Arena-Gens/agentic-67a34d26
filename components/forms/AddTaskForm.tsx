'use client';

import { FormEvent, useEffect, useState } from 'react';
import { addMinutes, format, formatISO, parseISO } from 'date-fns';
import { ReminderChannel } from '@/lib/types';
import { usePlannerStore } from '@/hooks/usePlannerStore';

const defaultStart = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() + 30);
  date.setSeconds(0, 0);
  return date;
};

const toInputValue = (date: Date) => formatISO(date, { representation: 'complete' }).slice(0, 16);

const channelOptions: { id: ReminderChannel; label: string }[] = [
  { id: 'email', label: 'Gmail' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'sms', label: 'SMS' },
  { id: 'alarm', label: 'Alarm' },
];

const AddTaskForm = () => {
  const employees = usePlannerStore((state) => state.employees);
  const addTask = usePlannerStore((state) => state.addTask);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ownerId, setOwnerId] = useState(employees.at(0)?.id ?? '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [start, setStart] = useState(toInputValue(defaultStart()));
  const [duration, setDuration] = useState(60);
  const [channels, setChannels] = useState<ReminderChannel[]>(['email']);

  useEffect(() => {
    if (employees.length === 0) {
      setOwnerId('');
      return;
    }
    const stillExists = employees.some((employee) => employee.id === ownerId);
    if (!stillExists) {
      setOwnerId(employees[0].id);
    }
  }, [employees, ownerId]);

  const toggleChannel = (channel: ReminderChannel) => {
    setChannels((prev) =>
      prev.includes(channel)
        ? prev.filter((entry) => entry !== channel)
        : [...prev, channel],
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title || !ownerId) return;
    const plannedStart = new Date(start)
      .toISOString();
    const dueDate = addMinutes(parseISO(plannedStart), duration).toISOString();

    addTask({
      title,
      description,
      ownerId,
      priority,
      status: 'pending',
      plannedStart,
      dueDate,
      durationMinutes: duration,
      reminderChannels: channels,
    });
    setTitle('');
    setDescription('');
    setPriority('medium');
    setChannels(['email']);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      <div className="grid gap-2">
        <label htmlFor="task-title" className="text-sm text-slate-300">
          Task title *
        </label>
        <input
          id="task-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          placeholder="Draft launch comms"
          required
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="task-desc" className="text-sm text-slate-300">
          Details
        </label>
        <textarea
          id="task-desc"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          placeholder="Key deliverables, context, links"
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="task-owner" className="text-sm text-slate-300">
          Assign to *
        </label>
        <select
          id="task-owner"
          value={ownerId}
          onChange={(event) => setOwnerId(event.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          required
          disabled={employees.length === 0}
        >
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.name} — {employee.role}
            </option>
          ))}
        </select>
        {employees.length === 0 ? (
          <p className="text-xs text-rose-300">Add crew before assigning work.</p>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="grid gap-2">
          <label className="text-sm text-slate-300" htmlFor="task-priority">
            Priority
          </label>
          <select
            id="task-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as typeof priority)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <div className="grid gap-2">
          <label className="text-sm text-slate-300" htmlFor="task-start">
            Start
          </label>
          <input
            id="task-start"
            type="datetime-local"
            value={start}
            onChange={(event) => setStart(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm text-slate-300" htmlFor="task-duration">
            Duration (mins)
          </label>
          <input
            id="task-duration"
            type="number"
            min={15}
            step={15}
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          />
        </div>
      </div>
      <p className="text-xs text-slate-400">
        Starts {format(new Date(start), 'MMM d, hh:mm a')} · wraps{' '}
        {format(addMinutes(new Date(start), duration), 'MMM d, hh:mm a')}
      </p>
      <fieldset className="mt-1 grid gap-2">
        <legend className="text-sm text-slate-300">Reminder channels</legend>
        <div className="flex flex-wrap gap-3">
          {channelOptions.map((option) => (
            <label key={option.id} className="inline-flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={channels.includes(option.id)}
                onChange={() => toggleChannel(option.id)}
                className="rounded border-slate-600 bg-slate-800 text-aurora focus:ring-aurora"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>
      <button
        type="submit"
        disabled={employees.length === 0}
        className="mt-2 inline-flex items-center justify-center rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Queue task with agent
      </button>
    </form>
  );
};

export default AddTaskForm;

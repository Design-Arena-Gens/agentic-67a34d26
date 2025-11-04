'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { addMinutes, formatISO } from 'date-fns';
import { usePlannerStore } from '@/hooks/usePlannerStore';

const defaultMeetingTime = () => {
  const ts = new Date();
  ts.setMinutes(ts.getMinutes() + 60);
  ts.setSeconds(0, 0);
  return ts;
};

const ScheduleMeetingForm = () => {
  const employees = usePlannerStore((state) => state.employees);
  const addMeeting = usePlannerStore((state) => state.addMeeting);
  const [title, setTitle] = useState('');
  const [agenda, setAgenda] = useState('');
  const [start, setStart] = useState(
    formatISO(defaultMeetingTime(), { representation: 'complete' }).slice(0, 16),
  );
  const [duration, setDuration] = useState(30);
  const [participants, setParticipants] = useState<string[]>(
    employees.slice(0, 2).map((employee) => employee.id),
  );
  const [urgency, setUrgency] = useState<'normal' | 'urgent'>('normal');
  const [createdBy, setCreatedBy] = useState(employees.at(0)?.id ?? '');
  const [location, setLocation] = useState('Mission Control / Zoom');

  const toggleParticipant = (id: string) => {
    setParticipants((prev) =>
      prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id],
    );
  };

  useEffect(() => {
    if (employees.length === 0) {
      setParticipants([]);
      setCreatedBy('');
      return;
    }
    setParticipants((prev) =>
      prev.filter((participantId) => employees.some((employee) => employee.id === participantId)),
    );
    if (!employees.some((employee) => employee.id === createdBy)) {
      setCreatedBy(employees[0].id);
    }
  }, [employees, createdBy]);

  const summary = useMemo(() => {
    const participantNames = participants
      .map((participantId) => employees.find((employee) => employee.id === participantId)?.name)
      .filter(Boolean)
      .join(', ');
    return `${title || 'Untitled sync'} with ${participantNames || 'select crew'}`;
  }, [title, participants, employees]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title || participants.length === 0) return;
    const startIso = new Date(start).toISOString();

    addMeeting({
      title,
      agenda,
      start: startIso,
      durationMinutes: duration,
      participants,
      urgency,
      createdBy,
      location,
    });

    setTitle('');
    setAgenda('');
    setUrgency('normal');
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      <div className="grid gap-2">
        <label htmlFor="meeting-title" className="text-sm text-slate-300">
          Meeting headline *
        </label>
        <input
          id="meeting-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Urgent client escalation"
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          required
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="meeting-agenda" className="text-sm text-slate-300">
          Agenda & context
        </label>
        <textarea
          id="meeting-agenda"
          value={agenda}
          onChange={(event) => setAgenda(event.target.value)}
          rows={3}
          placeholder="Key decisions, urgency, attachments"
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="grid gap-2">
          <label htmlFor="meeting-start" className="text-sm text-slate-300">
            Start time
          </label>
          <input
            id="meeting-start"
            type="datetime-local"
            value={start}
            onChange={(event) => setStart(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="meeting-duration" className="text-sm text-slate-300">
            Duration (mins)
          </label>
          <input
            id="meeting-duration"
            type="number"
            min={15}
            step={15}
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="meeting-urgency" className="text-sm text-slate-300">
            Urgency
          </label>
          <select
            id="meeting-urgency"
            value={urgency}
            onChange={(event) => setUrgency(event.target.value as typeof urgency)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          >
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>
      <div className="grid gap-2">
        <span className="text-sm text-slate-300">Participants</span>
        <div className="flex flex-wrap gap-2">
          {employees.map((employee) => (
            <label key={employee.id} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={participants.includes(employee.id)}
                onChange={() => toggleParticipant(employee.id)}
                className="rounded border-slate-600 bg-slate-800 text-aurora focus:ring-aurora"
              />
              {employee.name}
            </label>
          ))}
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
        <div className="grid gap-2">
          <label htmlFor="meeting-owner" className="text-sm text-slate-300">
            Meeting owner
          </label>
          <select
            id="meeting-owner"
            value={createdBy}
            onChange={(event) => setCreatedBy(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          >
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <label htmlFor="meeting-location" className="text-sm text-slate-300">
            Location / bridge
          </label>
          <input
            id="meeting-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          />
        </div>
      </div>
      <p className="text-xs text-slate-500">{summary}</p>
      <button
        type="submit"
        className="mt-2 inline-flex items-center justify-center rounded-xl bg-ember px-4 py-2 text-sm font-semibold text-white transition hover:bg-ember/90"
      >
        Drop onto timeline & auto-reschedule
      </button>
    </form>
  );
};

export default ScheduleMeetingForm;

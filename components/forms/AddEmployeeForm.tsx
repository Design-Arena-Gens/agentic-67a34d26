'use client';

import { FormEvent, useState } from 'react';
import { usePlannerStore } from '@/hooks/usePlannerStore';

const AddEmployeeForm = () => {
  const addEmployee = usePlannerStore((state) => state.addEmployee);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [timezone, setTimezone] = useState('');
  const [focusAreas, setFocusAreas] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name || !email) return;
    addEmployee({
      name,
      email,
      phone,
      role,
      timezone,
      focusAreas: focusAreas
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean),
    });
    setName('');
    setEmail('');
    setPhone('');
    setRole('');
    setTimezone('');
    setFocusAreas('');
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      <div className="grid gap-2">
        <label className="text-sm text-slate-300" htmlFor="employee-name">
          Full name *
        </label>
        <input
          id="employee-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          placeholder="e.g. Zara Khan"
          required
        />
      </div>
      <div className="grid gap-2">
        <label className="text-sm text-slate-300" htmlFor="employee-email">
          Email *
        </label>
        <input
          id="employee-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          placeholder="team@company.com"
          required
        />
      </div>
      <div className="grid gap-2">
        <label className="text-sm text-slate-300" htmlFor="employee-phone">
          Phone / WhatsApp
        </label>
        <input
          id="employee-phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          placeholder="+91 90000 00000"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
        <div className="grid gap-2">
          <label className="text-sm text-slate-300" htmlFor="employee-role">
            Role
          </label>
          <input
            id="employee-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
            placeholder="Mission Planner"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm text-slate-300" htmlFor="employee-timezone">
            Timezone
          </label>
          <input
            id="employee-timezone"
            value={timezone}
            onChange={(event) => setTimezone(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
            placeholder="Asia/Kolkata"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm text-slate-300" htmlFor="employee-focus">
          Focus areas (comma separated)
        </label>
        <input
          id="employee-focus"
          value={focusAreas}
          onChange={(event) => setFocusAreas(event.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-white focus:border-aurora focus:outline-none"
          placeholder="Mission planning, Crew comms"
        />
      </div>
      <button
        type="submit"
        className="mt-2 inline-flex items-center justify-center rounded-xl bg-aurora px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-aurora/90"
      >
        Add crew member
      </button>
    </form>
  );
};

export default AddEmployeeForm;

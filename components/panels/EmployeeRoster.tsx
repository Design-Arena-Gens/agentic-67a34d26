'use client';

import { format, parseISO } from 'date-fns';
import { usePlannerStore } from '@/hooks/usePlannerStore';

const EmployeeRoster = () => {
  const employees = usePlannerStore((state) => state.employees);
  const tasks = usePlannerStore((state) => state.tasks);
  const reminders = usePlannerStore((state) => state.reminders);

  if (employees.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-800 p-4 text-sm text-slate-500">
        Add team members to start orchestrating workloads.
      </p>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {employees.map((employee) => {
        const employeeTasks = tasks.filter((task) => task.ownerId === employee.id);
        const upcomingTask = employeeTasks
          .filter((task) => task.status !== 'done')
          .sort((a, b) => parseISO(a.plannedStart).getTime() - parseISO(b.plannedStart).getTime())
          .at(0);
        const activeReminders = reminders.filter((reminder) => reminder.targetId === upcomingTask?.id && !reminder.acknowledged);

        return (
          <li key={employee.id} className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <header>
              <h3 className="text-sm font-semibold text-white">{employee.name}</h3>
              <p className="text-xs text-slate-400">{employee.role}</p>
            </header>
            <dl className="grid grid-cols-2 gap-3 text-xs text-slate-300">
              <div>
                <dt className="text-slate-500">Email</dt>
                <dd>{employee.email}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Phone</dt>
                <dd>{employee.phone || '—'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Timezone</dt>
                <dd>{employee.timezone || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Active tasks</dt>
                <dd>{employeeTasks.filter((task) => task.status !== 'done').length}</dd>
              </div>
            </dl>
            {employee.focusAreas && employee.focusAreas.length > 0 ? (
              <p className="text-xs text-slate-400">
                Focus: {employee.focusAreas.join(', ')}
              </p>
            ) : null}
            {upcomingTask ? (
              <p className="text-xs text-aurora">
                Next up: {upcomingTask.title} — {format(parseISO(upcomingTask.plannedStart), 'MMM d, hh:mm a')}
              </p>
            ) : (
              <p className="text-xs text-slate-500">No upcoming task assigned.</p>
            )}
            {activeReminders.length > 0 ? (
              <p className="text-xs text-emerald-300">
                {activeReminders.length} reminder queued.
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
};

export default EmployeeRoster;

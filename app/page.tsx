'use client';

import { format } from 'date-fns';
import { useMemo } from 'react';
import SectionCard from '@/components/SectionCard';
import AddEmployeeForm from '@/components/forms/AddEmployeeForm';
import AddTaskForm from '@/components/forms/AddTaskForm';
import ScheduleMeetingForm from '@/components/forms/ScheduleMeetingForm';
import TaskBoard from '@/components/boards/TaskBoard';
import MeetingTimeline from '@/components/panels/MeetingTimeline';
import ReminderPanel from '@/components/panels/ReminderPanel';
import EmployeeRoster from '@/components/panels/EmployeeRoster';
import DailyReportCard from '@/components/panels/DailyReportCard';
import { usePlannerStore } from '@/hooks/usePlannerStore';

const Dashboard = () => {
  const employees = usePlannerStore((state) => state.employees);
  const tasks = usePlannerStore((state) => state.tasks);
  const meetings = usePlannerStore((state) => state.meetings);

  const totals = useMemo(() => {
    const completed = tasks.filter((task) => task.status === 'done').length;
    const pending = tasks.length - completed;
    const urgentMeetings = meetings.filter((meeting) => meeting.urgency === 'urgent').length;
    return { completed, pending, urgentMeetings };
  }, [tasks, meetings]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-6 rounded-3xl border border-slate-800 bg-gradient-to-br from-midnight via-slate-900 to-indigo-950 p-8 shadow-2xl shadow-aurora/10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-aurora">Orbit ops agent</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">
              Morning control tower
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Drop today’s objectives, assign across your crew, and let the agent auto-balance urgent meetings,
              reminders, and follow-ups without derailing delivery.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-6 py-4 text-right text-xs text-slate-400">
            <p>{format(new Date(), 'eeee, MMM d')}</p>
            <p className="text-slate-500">Live synced</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-xs text-slate-400">Crew online</p>
            <p className="mt-1 text-2xl font-semibold text-white">{employees.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-xs text-slate-400">Workload pending</p>
            <p className="mt-1 text-2xl font-semibold text-white">{totals.pending}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-xs text-slate-400">Urgent meetings</p>
            <p className="mt-1 text-2xl font-semibold text-white">{totals.urgentMeetings}</p>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        <SectionCard
          title="1. Crew roster"
          description="Capture teammates, their contact surface, and expertise so the agent can route work intelligently."
          className="lg:col-span-2"
        >
          <AddEmployeeForm />
        </SectionCard>
        <SectionCard
          title="2. Plan work"
          description="Stack tasks, assign owners, inject reminders, and keep everything anchored to a timeline."
          className="lg:col-span-3"
        >
          <AddTaskForm />
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <SectionCard
          title="3. Meetings & auto-reschedule"
          description="Drop urgent huddles—conflicting tasks will shift with a buffer so delivery dates stay intact."
          className="lg:col-span-3"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div className="order-2 md:order-1">
              <ScheduleMeetingForm />
            </div>
            <div className="order-1 md:order-2">
              <MeetingTimeline />
            </div>
          </div>
        </SectionCard>
        <SectionCard
          title="4. Reminder cockpit"
          description="Trigger WhatsApp, Gmail, SMS, or alarm nudges so every deliverable stays on-radar."
          className="lg:col-span-2"
        >
          <ReminderPanel />
        </SectionCard>
      </div>

      <SectionCard
        title="5. Execution board"
        description="Agent keeps statuses synced. Drag teammates through the day by moving work across lanes."
      >
        <TaskBoard />
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-5">
        <SectionCard
          title="Crew status"
          description="Quick glance at contact surfaces and what’s next for each teammate."
          className="lg:col-span-3"
        >
          <EmployeeRoster />
        </SectionCard>
        <SectionCard
          title="6. End-of-day broadcast"
          description="Spin up a shareable brief—what shipped, what slipped, and what’s queued for tomorrow."
          className="lg:col-span-2"
        >
          <DailyReportCard />
        </SectionCard>
      </div>
    </main>
  );
};

export default Dashboard;

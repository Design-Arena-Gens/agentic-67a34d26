'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { addMinutes, formatISO, parseISO } from 'date-fns';
import {
  DailyReport,
  Employee,
  Meeting,
  PlannerStateSnapshot,
  Reminder,
  ReminderChannel,
  Task,
  TaskStatus,
} from '@/lib/types';
import { autoAdjustTasksForMeeting, generateDailyReport } from '@/lib/scheduler';

const uuid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 11);

interface PlannerStore extends PlannerStateSnapshot {
  addEmployee: (data: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  removeEmployee: (id: string) => void;
  addTask: (
    data: Omit<Task, 'id' | 'autoRescheduled' | 'rescheduleNotes' | 'lastReminderSent'>,
  ) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  removeTask: (id: string) => void;
  addMeeting: (data: Omit<Meeting, 'id'>) => void;
  cancelMeeting: (id: string) => void;
  addReminder: (data: Omit<Reminder, 'id' | 'acknowledged'>) => void;
  acknowledgeReminder: (id: string) => void;
  generateReport: (dateIso?: string) => DailyReport;
  resetDemoData: () => void;
}

const now = new Date();

const demoEmployees: Employee[] = [
  {
    id: uuid(),
    name: 'Aarav Mehta',
    email: 'aarav@orbitops.io',
    phone: '+91 99888 11223',
    role: 'Mission Coordinator',
    timezone: 'Asia/Kolkata',
    focusAreas: ['Launch readiness', 'Crew sync'],
  },
  {
    id: uuid(),
    name: 'Mia Carter',
    email: 'mia@orbitops.io',
    phone: '+1 415 555 0101',
    role: 'Systems Analyst',
    timezone: 'America/Los_Angeles',
    focusAreas: ['Telemetry', 'AI AgentOps'],
  },
  {
    id: uuid(),
    name: 'Leo Martinez',
    email: 'leo@orbitops.io',
    phone: '+34 612 22 44 55',
    role: 'Payload Strategist',
    timezone: 'Europe/Madrid',
    focusAreas: ['Payload manifest', 'Client liaison'],
  },
];

const demoTasks: Task[] = [
  {
    id: uuid(),
    title: 'Prep crew briefing deck',
    description: 'Compile mission deck for 09:30 stand-up.',
    ownerId: demoEmployees[0].id,
    priority: 'high',
    status: 'in-progress',
    plannedStart: formatISO(addMinutes(now, 30)),
    dueDate: formatISO(addMinutes(now, 120)),
    durationMinutes: 60,
    reminderChannels: ['whatsapp', 'email'],
  },
  {
    id: uuid(),
    title: 'Run system health check',
    description: 'Verify last night’s telemetry anomalies are cleared.',
    ownerId: demoEmployees[1].id,
    priority: 'critical',
    status: 'pending',
    plannedStart: formatISO(addMinutes(now, 45)),
    dueDate: formatISO(addMinutes(now, 180)),
    durationMinutes: 90,
    reminderChannels: ['alarm'],
  },
  {
    id: uuid(),
    title: 'Confirm payload manifest',
    description: 'Final sign-off with client for cargo adjustments.',
    ownerId: demoEmployees[2].id,
    priority: 'medium',
    status: 'pending',
    plannedStart: formatISO(addMinutes(now, 180)),
    dueDate: formatISO(addMinutes(now, 360)),
    durationMinutes: 90,
    reminderChannels: ['email', 'whatsapp'],
  },
];

const demoMeetings: Meeting[] = [
  {
    id: uuid(),
    title: 'Daily Flight Ops Sync',
    agenda: 'Status sweep across mission threads.',
    start: formatISO(addMinutes(now, 90)),
    durationMinutes: 30,
    participants: demoEmployees.map((person) => person.id),
    urgency: 'normal',
    createdBy: demoEmployees[0].id,
    location: 'Mission Control - Bridge',
  },
];

const demoReminders: Reminder[] = [
  {
    id: uuid(),
    targetType: 'task',
    targetId: demoTasks[0].id,
    scheduledFor: formatISO(addMinutes(now, 20)),
    channels: ['whatsapp'],
    message: 'Deck status sync in 20 minutes.',
  },
];

const cleanTask = (task: Task): Task => ({
  ...task,
  autoRescheduled: task.autoRescheduled ?? false,
  reminderChannels: task.reminderChannels ?? [],
});

export const usePlannerStore = create<PlannerStore>()(
  persist(
    (set, get) => ({
      employees: demoEmployees,
      tasks: demoTasks.map(cleanTask),
      meetings: demoMeetings,
      reminders: demoReminders,
      lastGeneratedReport: undefined,

      addEmployee: (data) =>
        set((state) => ({ employees: [...state.employees, { ...data, id: uuid() }] })),

      updateEmployee: (id, patch) =>
        set((state) => ({
          employees: state.employees.map((employee) =>
            employee.id === id ? { ...employee, ...patch } : employee,
          ),
        })),

      removeEmployee: (id) =>
        set((state) => ({
          employees: state.employees.filter((employee) => employee.id !== id),
          tasks: state.tasks.filter((task) => task.ownerId !== id),
          reminders: state.reminders.filter((reminder) => reminder.targetId !== id),
        })),

      addTask: (data) =>
        set((state) => ({
          tasks: [...state.tasks, { ...data, id: uuid(), autoRescheduled: false }],
        })),

      updateTask: (id, patch) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...patch } : task,
          ),
        })),

      updateTaskStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, status } : task,
          ),
        })),

      removeTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) })),

      addMeeting: (data) => {
        const meeting: Meeting = { ...data, id: uuid() };
        const priorTasks = get().tasks;
        const adjustedTasks = autoAdjustTasksForMeeting(priorTasks, meeting);
        set((state) => ({
          meetings: [...state.meetings, meeting],
          tasks: adjustedTasks,
        }));
      },

      cancelMeeting: (id) =>
        set((state) => ({ meetings: state.meetings.filter((meeting) => meeting.id !== id) })),

      addReminder: (data) =>
        set((state) => ({ reminders: [...state.reminders, { ...data, id: uuid() }] })),

      acknowledgeReminder: (id) =>
        set((state) => ({
          reminders: state.reminders.map((reminder) =>
            reminder.id === id ? { ...reminder, acknowledged: true } : reminder,
          ),
        })),

      generateReport: (dateIso) => {
        const snapshot: PlannerStateSnapshot = {
          employees: get().employees,
          tasks: get().tasks,
          meetings: get().meetings,
          reminders: get().reminders,
          lastGeneratedReport: get().lastGeneratedReport,
        };
        const report = generateDailyReport(snapshot, dateIso ?? new Date().toISOString());
        set({ lastGeneratedReport: report });
        return report;
      },

      resetDemoData: () =>
        set({
          employees: demoEmployees,
          tasks: demoTasks.map(cleanTask),
          meetings: demoMeetings,
          reminders: demoReminders,
          lastGeneratedReport: undefined,
        }),
    }),
    {
      name: 'orbit-ops-planner',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        employees: state.employees,
        tasks: state.tasks,
        meetings: state.meetings,
        reminders: state.reminders,
        lastGeneratedReport: state.lastGeneratedReport,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.tasks = state.tasks.map(cleanTask);
      },
    },
  ),
);

export const selectEmployeeById = (id: string) => (state: PlannerStore) =>
  state.employees.find((employee) => employee.id === id);

export const selectTasksByEmployee = (id: string) => (state: PlannerStore) =>
  state.tasks.filter((task) => task.ownerId === id);

export const selectTasksByStatus = (status: TaskStatus) => (state: PlannerStore) =>
  state.tasks.filter((task) => task.status === status);

export const selectUpcomingReminders = (state: PlannerStore) =>
  state.reminders
    .filter((reminder) => !reminder.acknowledged)
    .sort(
      (a, b) => parseISO(a.scheduledFor).getTime() - parseISO(b.scheduledFor).getTime(),
    );

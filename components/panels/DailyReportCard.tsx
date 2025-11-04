'use client';

import { format } from 'date-fns';
import { useState } from 'react';
import { usePlannerStore } from '@/hooks/usePlannerStore';

const DailyReportCard = () => {
  const generateReport = usePlannerStore((state) => state.generateReport);
  const report = usePlannerStore((state) => state.lastGeneratedReport);
  const employees = usePlannerStore((state) => state.employees);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    generateReport();
    setIsGenerating(false);
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <header className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">Daily rollup</h3>
          <p className="text-xs text-slate-400">Instant summary to broadcast at wrap-up.</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="inline-flex items-center justify-center rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating ? 'Synthesizing...' : 'Generate report'}
        </button>
      </header>
      {report ? (
        <article className="space-y-4">
          <div>
            <p className="text-xs text-slate-400">
              {format(new Date(report.date), 'eeee, MMM d yyyy')}
            </p>
            <p className="text-sm text-white">{report.summary}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Highlights
              </h4>
              <ul className="mt-1 space-y-2 text-xs text-slate-200">
                {report.highlights.map((highlight, index) => (
                  <li key={index}>{highlight}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Blockers
              </h4>
              <ul className="mt-1 space-y-2 text-xs text-rose-200/90">
                {report.blockers.map((blocker, index) => (
                  <li key={index}>{blocker}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Upcoming
              </h4>
              <ul className="mt-1 space-y-2 text-xs text-aurora">
                {report.upcoming.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Per teammate
            </h4>
            <ul className="mt-2 space-y-3 text-xs text-slate-200">
              {report.perEmployee.map((bucket) => {
                const person = employees.find((employee) => employee.id === bucket.employeeId);
                return (
                  <li
                    key={bucket.employeeId}
                    className="rounded-xl border border-slate-800 bg-slate-900/80 p-3"
                  >
                    <p className="font-semibold">{person?.name ?? 'Teammate'}</p>
                    <p className="text-slate-400">
                      {bucket.completed.length} done · {bucket.outstanding.length} pending
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </article>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-800 p-4 text-sm text-slate-500">
          Generate the report to get a share-ready summary covering achievements, blockers, and tomorrow’s outlook.
        </p>
      )}
    </div>
  );
};

export default DailyReportCard;

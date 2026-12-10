import { aboutData, type CompanyGoalItem } from "../../data/about";

function GoalIcon({ icon }: { icon: CompanyGoalItem["icon"] }) {
  if (icon === "target") {
    return (
      <svg className="h-4 w-4 text-violet-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4 text-violet-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function CompanyGoals() {
  return (
    <div className="flex h-full flex-col justify-between gap-6">
      {aboutData.goals.map((goal) => (
        <div
          key={goal.id}
          className="flex flex-1 flex-col justify-between rounded-2xl border border-violet-500/25 bg-gradient-to-b from-[#16132d] to-[#0d0e1d] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:border-violet-400/50"
        >
          <div>
            <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/15">
              <GoalIcon icon={goal.icon} />
            </div>
            <h3 className="text-lg font-bold text-white">{goal.title}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              {goal.description}
            </p>
          </div>
          <div className="mt-5 text-sm text-violet-400">→</div>
        </div>
      ))}
    </div>
  );
}
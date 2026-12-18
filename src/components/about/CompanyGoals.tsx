import { aboutData, type CompanyGoalItem } from "../../data/about";

function GoalIcon({ icon }: { icon: CompanyGoalItem["icon"] }) {
  if (icon === "target") {
    return (
      <svg className="h-4 w-4 text-[#3569a6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4 text-[#3569a6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function CompanyGoals() {
  return (
    <div className="grid h-full grid-rows-2 gap-5">
      {aboutData.goals.map((goal) => (
        <div
          key={goal.id}
<<<<<<< Updated upstream
          className="group flex flex-col justify-center rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-6 shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)] sm:p-7"
        >
          <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[#a9c4e3]/65 bg-[#eef4fc] transition group-hover:border-[#3569a6] group-hover:bg-[#e3effc]">
            <GoalIcon icon={goal.icon} />
          </div>
          <h3 className="text-lg font-bold text-[#10243d] transition group-hover:text-[#0d2038]">
            {goal.title}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#64758a] sm:text-sm">
            {goal.description}
          </p>
=======
          className="group flex flex-col justify-between rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-6 shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)] sm:p-7"
        >
          <div>
            <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[#a9c4e3]/65 bg-[#eef4fc] transition group-hover:border-[#3569a6] group-hover:bg-[#e3effc]">
              <GoalIcon icon={goal.icon} />
            </div>
            <h3 className="text-lg font-bold text-[#10243d] transition group-hover:text-[#0d2038]">
              {goal.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#64758a] sm:text-sm">
              {goal.description}
            </p>
          </div>
          <span className="mt-4 inline-block text-xs font-semibold text-[#3569a6] transition group-hover:translate-x-1 group-hover:text-[#4778ae]">
            →
          </span>
>>>>>>> Stashed changes
        </div>
      ))}
    </div>
  );
}
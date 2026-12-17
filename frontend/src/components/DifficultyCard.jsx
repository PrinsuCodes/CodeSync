
import React from "react";

function DifficultyCard({
  platform,
  solved,
  total,
  attempting,
  difficulties = [],
}) {
  if (!["LeetCode", "GFG"].includes(platform)) {
    return null;
  }

  const hasTotal = total != null && total > 0;
  const progress = hasTotal
    ? Math.min((solved ?? 0) / total, 1)
    : 0;

  const difficultyColors = {
    Basic: "text-sky-600",
    School: "text-blue-600",
    Easy: "text-emerald-600",
    Med: "text-amber-600",
    Medium: "text-amber-600",
    Hard: "text-rose-600",
  };

  const difficultyStrokeColors = {
    School: "#2563EB",
    Basic: "#0EA5E9",
    Easy: "#16A34A",
    Med: "#F59E0B",
    Medium: "#F59E0B",
    Hard: "#EF4444",
  };

  const circumference = 2 * Math.PI * 42;
  const visibleArc = circumference * 0.75;
  const gap = 7;
  const segmentLength =
    difficulties.length > 0 ? visibleArc / difficulties.length : 0;
  const usableLength = Math.max(segmentLength - gap, 0);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
        {/* Circular progress and summary */}
        <div className="flex flex-col items-center">
          <div className="relative h-44 w-44">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              {difficulties.map((difficulty, index) => {
                const ratio =
                  difficulty.total != null && difficulty.total > 0
                    ? Math.min(
                        (difficulty.solved ?? 0) / difficulty.total,
                        1
                      )
                    : 0;

                const startDistance = index * segmentLength;
                const progressLength = usableLength * ratio;

                return (
                  <g key={difficulty.name}>
                    {/* Background track */}
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="#E5E7EB"
                      strokeWidth="3"
                      strokeDasharray={`${usableLength} ${
                        circumference - usableLength
                      }`}
                      strokeDashoffset={-startDistance}
                      transform="rotate(135 50 50)"
                    />

                    {/* Difficulty progress */}
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke={
                        difficultyStrokeColors[difficulty.name] || "#64748B"
                      }
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={`${progressLength} ${
                        circumference - progressLength
                      }`}
                      strokeDashoffset={-startDistance}
                      transform="rotate(135 50 50)"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-semibold text-gray-800">
                  {solved ?? "—"}
                </span>

                <span className="text-sm text-gray-500">
                  /{hasTotal ? total : "—"}
                </span>
              </div>

              <p className="mt-1 text-sm font-medium text-green-600">
                ✓ Solved
              </p>
            </div>
          </div>

          {attempting != null && (
            <p className="mt-1 text-sm text-gray-500">
              {attempting} Attempting
            </p>
          )}
        </div>

        {/* Difficulty breakdown */}
        <div className="grid w-full grid-cols-1 gap-2 sm:w-40">
          {difficulties.map((difficulty) => (
            <div
              key={difficulty.name}
              className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-center"
            >
              <p
                className={`text-sm font-semibold ${
                  difficultyColors[difficulty.name] || "text-gray-600"
                }`}
              >
                {difficulty.name}
              </p>

              <p className="text-sm font-semibold text-gray-800">
                {difficulty.solved ?? "—"}
                {difficulty.total != null
                  ? `/${difficulty.total}`
                  : ""}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DifficultyCard;
import React from "react";

function getDateKey(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString().slice(0, 10);
}

function formatDate(date) {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getLevel(count) {
  if (count == null) return "bg-gray-100";
  if (count <= 2) return "bg-green-200";
  if (count <= 4) return "bg-green-300";
  if (count <= 7) return "bg-green-500";
  return "bg-green-700";
}

const ActivityHeatmap = ({
  platform,
  platformStats = [],
  loading = false,
}) => {
  // Select the relevant platform records.
  const selectedStats =
    platform === "All Platforms"
      ? platformStats
      : platformStats.filter((item) => item.platform === platform);

  // Check whether actual activity history exists.
  const hasActivityData = selectedStats.some(
    (item) => Array.isArray(item.activity) && item.activity.length > 0
  );

  // Aggregate submissions by date.
  const activityByDate = new Map();

  selectedStats.forEach((item) => {
    (item.activity || []).forEach((activity) => {
      const dateKey = getDateKey(activity.date);

      if (!dateKey) return;

      const submissions = Number(activity.submissions);

      if (!Number.isFinite(submissions) || submissions < 0) return;

      activityByDate.set(
        dateKey,
        (activityByDate.get(dateKey) || 0) + submissions
      );
    });
  });

  // Generate the last 365 calendar days.
  const today = new Date();

  const todayUTC = new Date(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  );

  const days = Array.from({ length: 365 }, (_, index) => {
    const date = new Date(todayUTC);

    date.setUTCDate(todayUTC.getUTCDate() - (364 - index));

    const dateKey = getDateKey(date);

    // null means no recorded data, not zero submissions.
    const count = activityByDate.has(dateKey)
      ? activityByDate.get(dateKey)
      : null;

    return {
      date,
      count,
    };
  });

  // Monday = 0, Tuesday = 1 ... Sunday = 6.
  const firstDay = (days[0].date.getUTCDay() + 6) % 7;

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...days,
  ];

  const totalWeeks = Math.ceil(calendarDays.length / 7);

  // Calculate totals using recorded data only.
  const totalActivity = days.reduce(
    (total, day) => total + (day.count ?? 0),
    0
  );

  const activeDays = days.filter(
    (day) => day.count !== null && day.count > 0
  ).length;

  const recordedDays = days.filter(
    (day) => day.count !== null
  ).length;

  // Calculate month label positions.
  const monthLabels = [];
  const seenMonths = new Set();

  calendarDays.forEach((day, index) => {
    if (!day) return;

    const monthKey = `${day.date.getUTCFullYear()}-${day.date.getUTCMonth()}`;

    if (!seenMonths.has(monthKey)) {
      seenMonths.add(monthKey);

      monthLabels.push({
        week: Math.floor(index / 7),
        label: day.date.toLocaleDateString("en-US", {
          month: "short",
          timeZone: "UTC",
        }),
      });
    }
  });

  if (loading) {
    return (
      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Coding Activity
        </h3>

        <p className="mt-4 text-sm text-gray-500">
          Loading activity history...
        </p>
      </section>
    );
  }

  if (!hasActivityData) {
    return (
      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Coding Activity
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Your coding activity over the last year
        </p>

        <div className="flex h-48 items-center justify-center text-sm text-gray-500">
          No activity history available yet.
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Coding Activity
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Your coding activity over the last year
          </p>
        </div>

        <span className="text-sm text-gray-500">
          {totalActivity.toLocaleString()} recorded submissions
        </span>
      </div>

      {/* Heatmap */}
      <div className="mt-6 overflow-x-auto pb-3">
        <div className="min-w-[760px]">
          {/* Month labels */}
          <div className="mb-2 grid grid-cols-[32px_1fr] gap-2">
            <div />

            <div
              className="grid text-xs text-gray-400"
              style={{
                gridTemplateColumns: `repeat(${totalWeeks}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: totalWeeks }, (_, week) => {
                const month = monthLabels.find(
                  (item) => item.week === week
                );

                return (
                  <span key={week}>
                    {month?.label || ""}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-[32px_1fr] gap-2">
            {/* Weekday labels */}
            <div className="grid grid-rows-7 gap-1 text-[10px] text-gray-400">
              <span>Mon</span>
              <span />
              <span>Wed</span>
              <span />
              <span>Fri</span>
              <span />
              <span>Sun</span>
            </div>

            {/* Activity squares */}
            <div
              className="grid grid-flow-col grid-rows-7 gap-1"
              style={{
                gridTemplateColumns: `repeat(${totalWeeks}, minmax(0, 1fr))`,
              }}
            >
              {calendarDays.map((day, index) => (
                <div
                  key={index}
                  title={
                    day
                      ? day.count === null
                        ? `No recorded activity data for ${formatDate(day.date)}`
                        : `${day.count} submissions on ${formatDate(day.date)}`
                      : ""
                  }
                  className={
                    day
                      ? `aspect-square min-w-0 rounded-[3px] ${getLevel(
                          day.count
                        )}`
                      : "aspect-square min-w-0"
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4">
          <span className="text-sm text-gray-500">
            <strong className="text-gray-900">
              {activeDays}
            </strong>{" "}
            active days
          </span>

          <span className="text-sm text-gray-500">
            <strong className="text-gray-900">
              {totalActivity.toLocaleString()}
            </strong>{" "}
            recorded submissions
          </span>

          <span className="text-sm text-gray-500">
            <strong className="text-gray-900">
              {recordedDays}
            </strong>{" "}
            days with recorded data
          </span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-500">No data</span>

          {[
            "bg-gray-100",
            "bg-green-200",
            "bg-green-300",
            "bg-green-500",
            "bg-green-700",
          ].map((color) => (
            <div
              key={color}
              className={`h-3 w-3 rounded-[3px] ${color}`}
            />
          ))}

          <span className="text-xs text-gray-500">More</span>
        </div>
      </div>
    </section>
  );
};

export default ActivityHeatmap;

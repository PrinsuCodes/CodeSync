
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const platformColors = {
  LeetCode: "#E69A32",
  Codeforces: "#4285D4",
  CodeChef: "#8B5CF6",
  GFG: "#16A36A",
  AtCoder: "#64748B",
};

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString("en-GB", {
    month: "short",
    year: "2-digit",
  });
}


function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const contest = payload.find(
    (item) => item.payload?.contestName
  )?.payload;

  if (!contest) return null;

  const change =
    contest.ratingChange == null
      ? "—"
      : `${contest.ratingChange > 0 ? "+" : ""}${contest.ratingChange}`;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-md">
      <p className="mb-1 text-sm font-semibold text-gray-800">
        {contest.contestName}
      </p>

      <p className="text-sm font-medium text-gray-700">
        {contest.rating} ({change})
      </p>

      <p className="mt-1 text-xs text-gray-500">
        {new Date(contest.date).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </p>
    </div>
  );
}


export default function RatingGraph({
  platform,
  connectedPlatforms = [],
  platformStats = [],
  loading = false,
}) {
  // Select the relevant platform records.
  const selectedStats =
    platform === "All Platforms"
      ? platformStats.filter((item) =>
          connectedPlatforms.includes(item.platform)
        )
      : platformStats.filter((item) => item.platform === platform);

  // Prepare actual contest rating history.
  const ratingData = selectedStats.reduce((result, item) => {
    const history = (item.ratingHistory || [])
      .map((contest) => {
        const date = new Date(contest.contestDate).getTime();
        const rating = Number(contest.rating);

        if (!Number.isFinite(date) || !Number.isFinite(rating)) {
          return null;
        }

        return {
          date,
          rating,
          contestName: contest.contestName,
          ratingChange:
            contest.ratingChange == null
              ? null
              : Number(contest.ratingChange),
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.date - b.date);

    if (history.length > 0) {
      result[item.platform] = history;
    }

    return result;
  }, {});

  const availablePlatforms = Object.keys(ratingData);

  const hasData = availablePlatforms.length > 0;

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-gray-800">
          Contest Rating History
        </h2>
        <p className="mt-4 text-sm text-gray-500">
          Loading contest history...
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">

      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-800">
          Contest Rating History
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Your rating progression across contests
        </p>
      </div>

      {!hasData ? (
        <div className="flex h-72 items-center justify-center text-sm text-gray-500">
          No contest rating history available yet.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
              />

              <XAxis
                dataKey="date"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={formatDate}
                tick={{ fontSize: 12, fill: "#6B7280" }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{ fontSize: 12, fill: "#6B7280" }}
                axisLine={false}
                tickLine={false}
                width={45}
                domain={["auto", "auto"]}
              />

              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  stroke: "#9CA3AF",
                  strokeDasharray: "4 4",
                }}
              />

              {availablePlatforms.length > 1 && (
                <Legend verticalAlign="top" height={36} />
              )}

              {availablePlatforms.map((item) => (
                <Line
                  key={item}
                  data={ratingData[item]}
                  type="monotone"
                  dataKey="rating"
                  name={item}
                  stroke={platformColors[item] || "#64748B"}
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 0, fill: platformColors[item] || "#64748B" }}
                  activeDot={{ r: 6 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

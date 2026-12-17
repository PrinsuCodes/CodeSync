import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Code2, Trophy, Flame, Layers } from "lucide-react";

import StatCard from "../components/StatCard";
import ActivityHeatmap from "../components/ActivityHeatmap";
import RatingGraph from "../components/RatingGraph";
import DifficultyCard from "../components/DifficultyCard";
import api from "../services/api";

const PLATFORM_ORDER = [
  "LeetCode",
  "Codeforces",
  "CodeChef",
  "GFG",
  "AtCoder",
];

const PublicDashboard = () => {
  const { userId } = useParams();

  const [user, setUser] = useState(null);
  const [platformStats, setPlatformStats] = useState([]);
  const [selectedPlatform, setSelectedPlatform] = useState("All Platforms");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/users/${userId}/dashboard`);

        if (!isMounted) return;

        setUser(response.data.user);

        // The public API returns { platform, username, stats }.
        // Existing dashboard components expect each stats record
        // to contain platform, activity, ratingHistory, etc. directly.
        const records = (response.data.platformStats || [])
          .filter((item) => item.stats)
          .map((item) => ({
            ...item.stats,
            platform: item.platform,
            username: item.username,
          }));

        setPlatformStats(records);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Unable to load this dashboard."
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const connectedProfiles = user?.codingProfiles || [];

  const connectedPlatforms = useMemo(
    () => [
      "All Platforms",
      ...PLATFORM_ORDER.filter((platform) =>
        connectedProfiles.some((profile) => profile.platform === platform)
      ),
      ...connectedProfiles
        .map((profile) => profile.platform)
        .filter((platform) => !PLATFORM_ORDER.includes(platform)),
    ],
    [user]
  );

  useEffect(() => {
    if (
      user &&
      !connectedPlatforms.includes(selectedPlatform)
    ) {
      setSelectedPlatform("All Platforms");
    }
  }, [user, selectedPlatform, connectedPlatforms]);

  const statsByPlatform = useMemo(() => {
    return Object.fromEntries(
      platformStats.map((item) => [item.platform, item])
    );
  }, [platformStats]);

  const currentStats = statsByPlatform[selectedPlatform];

  const currentData = useMemo(() => {
    if (selectedPlatform === "All Platforms") {
      const connectedStats = connectedProfiles
        .map((profile) => statsByPlatform[profile.platform])
        .filter(Boolean);

      const solvedValues = connectedStats
        .map((item) => item.problemStats?.solved)
        .filter((value) => value != null && Number.isFinite(Number(value)));

      const contestValues = connectedStats
        .map((item) => item.contestStats?.attended)
        .filter((value) => value != null && Number.isFinite(Number(value)));

      return {
        problemsSolved:
          solvedValues.length > 0
            ? solvedValues.reduce((sum, value) => sum + Number(value), 0)
            : null,
        contestsAttended:
          contestValues.length > 0
            ? contestValues.reduce((sum, value) => sum + Number(value), 0)
            : null,
        longestStreak: null,
        connectedCount: connectedProfiles.length,
      };
    }

    return {
      problemsSolved: currentStats?.problemStats?.solved ?? null,
      contestsAttended: currentStats?.contestStats?.attended ?? null,
      longestStreak: currentStats?.streak?.longest ?? null,
    };
  }, [selectedPlatform, connectedProfiles, statsByPlatform, currentStats]);

  const difficultyData =
    selectedPlatform === "LeetCode" || selectedPlatform === "GFG"
      ? currentStats?.problemStats
      : null;

  const stats = [];

  if (currentData.problemsSolved != null) {
    let subtitle = "Platform-reported solved count.";

    if (selectedPlatform === "All Platforms") {
      subtitle =
        "Sum of platform-reported counts; duplicates may exist.";
    } else if (selectedPlatform === "Codeforces") {
      subtitle = "Based on the latest 10,000 submissions.";
    } else if (selectedPlatform === "AtCoder") {
      subtitle =
        "Distinct accepted problems in retrieved submission history.";
    } else if (selectedPlatform === "CodeChef") {
      subtitle = "Statistics from a community-maintained API.";
    }

    stats.push({
      title: "Problems Solved",
      value: Number(currentData.problemsSolved).toLocaleString(),
      subtitle,
      icon: Code2,
    });
  }

  if (currentData.contestsAttended != null) {
    stats.push({
      title: "Recorded Contests",
      value: Number(currentData.contestsAttended).toLocaleString(),
      subtitle: "Contests with available rating history",
      icon: Trophy,
    });
  }

  if (currentData.longestStreak != null) {
    stats.push({
      title: "Longest Streak",
      value: `${currentData.longestStreak} days`,
      subtitle: "Longest recorded activity streak",
      icon: Flame,
    });
  }

  if (selectedPlatform === "All Platforms") {
    stats.push({
      title: "Connected Platforms",
      value: connectedProfiles.length,
      subtitle: "Platforms connected",
      icon: Layers,
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            Dashboard unavailable
          </h2>
          <p className="mt-2 text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 flex h-16 items-center border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              Code<span className="text-blue-600">Sync</span>
            </h1>
            <p className="hidden text-xs text-gray-500 sm:block">
              Competitive programming profile
            </p>
          </div>

          <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
            Public Profile
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            {user?.name}'s Coding Dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Coding progress across connected platforms.
          </p>
        </section>

        {connectedProfiles.length === 0 ? (
          <section className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
            No coding platforms are connected to this profile yet.
          </section>
        ) : (
          <>
            <section>
              <h3 className="mb-3 text-sm font-semibold text-gray-700">
                Select Platform
              </h3>

              <div className="flex gap-2 overflow-x-auto pb-2">
                {connectedPlatforms.map((platform) => (
                  <button
                    key={platform}
                    onClick={() => setSelectedPlatform(platform)}
                    className={`shrink-0 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                      selectedPlatform === platform
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {platform}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedPlatform === "All Platforms"
                    ? "Overall Statistics"
                    : `${selectedPlatform} Statistics`}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  A quick look at coding performance.
                </p>
              </div>

              {stats.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {stats.map((stat) => (
                    <StatCard
                      key={stat.title}
                      title={stat.title}
                      value={stat.value}
                      subtitle={stat.subtitle}
                      icon={stat.icon}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500">
                  No summary statistics are available for this selection yet.
                </div>
              )}
            </section>

            {difficultyData && (
              <DifficultyCard
                platform={selectedPlatform}
                solved={difficultyData.solved}
                total={difficultyData.total}
                attempting={difficultyData.attempting}
                difficulties={difficultyData.difficulties || []}
              />
            )}

            {selectedPlatform !== "All Platforms" && !currentStats && (
              <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500">
                No synced statistics are available for {selectedPlatform} yet.
              </div>
            )}

            <ActivityHeatmap
              platform={selectedPlatform}
              platformStats={platformStats}
              loading={false}
            />

            <RatingGraph
              platform={selectedPlatform}
              connectedPlatforms={connectedProfiles.map(
                (profile) => profile.platform
              )}
              platformStats={platformStats}
              loading={false}
            />
          </>
        )}

        <p className="border-t border-gray-200 pt-5 text-center text-xs text-gray-400">
          Shared publicly with CodeSync
        </p>
      </main>
    </div>
  );
};

export default PublicDashboard;

import React, { useEffect, useState } from "react";
import { Code2, Trophy, Flame, Layers, Plus, RefreshCw } from "lucide-react";

import StatCard from "../components/StatCard";
import ActivityHeatmap from "../components/ActivityHeatmap";
import RatingGraph from "../components/RatingGraph";
import DifficultyCard from "../components/DifficultyCard";
import DashboardShare from "../components/DashboardShare";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getMyPlatformStats,
  syncLeetCode,
  syncCodeforces,
  syncAtCoder,
  syncGFG,
  syncCodeChef,
} from "../services/statsService";

const Dashboard = () => {
  const [selectedPlatform, setSelectedPlatform] = useState("All Platforms");
  const [platformStats, setPlatformStats] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");

  const navigate = useNavigate();
  const { user, authLoading } = useAuth();

  const connectedPlatforms = [
    "All Platforms",
    ...(user?.codingProfiles?.map((profile) => profile.platform) || []),
  ];

  const loadStats = async () => {
    const stats = await getMyPlatformStats();
    setPlatformStats(stats);
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        await loadStats();
      } catch (error) {
        console.error("Failed to load platform statistics:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    if (user) {
      setStatsLoading(true);
      fetchStats();
    } else {
      setPlatformStats([]);
      setStatsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!connectedPlatforms.includes(selectedPlatform)) {
      setSelectedPlatform("All Platforms");
    }
  }, [user]);

  const syncFunctions = {
    LeetCode: syncLeetCode,
    Codeforces: syncCodeforces,
    AtCoder: syncAtCoder,
    GFG: syncGFG,
    CodeChef: syncCodeChef,
  };

  const handleSync = async () => {
    if (syncing) return;

    const platformsToSync =
      selectedPlatform === "All Platforms"
        ? connectedPlatforms.filter((platform) => platform !== "All Platforms")
        : [selectedPlatform];

    const supportedPlatforms = platformsToSync.filter(
      (platform) => syncFunctions[platform]
    );

    if (supportedPlatforms.length === 0) {
      setSyncMessage("No supported connected platforms to sync.");
      return;
    }

    setSyncing(true);
    setSyncMessage("");

    const results = await Promise.allSettled(
      supportedPlatforms.map((platform) => syncFunctions[platform]())
    );

    const successful = results.filter(
      (result) => result.status === "fulfilled"
    ).length;

    const failed = results.length - successful;

    try {
      await loadStats();
    } catch (error) {
      console.error("Failed to reload platform statistics:", error);
    }

    if (failed === 0) {
      setSyncMessage(
        successful === 1
          ? "Statistics synced successfully."
          : `Successfully synced ${successful} platforms.`
      );
    } else {
      setSyncMessage(
        `${successful} platform(s) synced successfully. ${failed} failed.`
      );
    }

    setSyncing(false);
  };

  const leetCodeStats = platformStats.find(
    (item) => item.platform === "LeetCode"
  );

  const codeforcesStats = platformStats.find(
    (item) => item.platform === "Codeforces"
  );

  const atcoderStats = platformStats.find(
    (item) => item.platform === "AtCoder"
  );

  const gfgStats = platformStats.find(
    (item) => item.platform === "GFG"
  );

  const codeChefStats = platformStats.find(
    (item) => item.platform === "CodeChef"
  );

  const realLeetCodeData = leetCodeStats
    ? {
        solved: leetCodeStats.problemStats?.solved,
        total: leetCodeStats.problemStats?.total,
        attempting: leetCodeStats.problemStats?.attempting,
        difficulties: leetCodeStats.problemStats?.difficulties || [],
        contests: leetCodeStats.contestStats?.attended,
        streak: leetCodeStats.streak?.longest,
      }
    : null;

  const realCodeforcesData = codeforcesStats
    ? {
        solved: codeforcesStats.problemStats?.solved,
        contests: codeforcesStats.contestStats?.attended,
      }
    : null;

  const realAtCoderData = atcoderStats
    ? {
        solved: atcoderStats.problemStats?.solved,
        contests: atcoderStats.contestStats?.attended,
      }
    : null;

  const realGFGData = gfgStats
    ? {
        solved: gfgStats.problemStats?.solved,
        total: gfgStats.problemStats?.total,
        attempting: gfgStats.problemStats?.attempting,
        difficulties: gfgStats.problemStats?.difficulties || [],
        contests: gfgStats.contestStats?.attended,
        streak: gfgStats.streak?.longest,
      }
    : null;

  const realCodeChefData = codeChefStats
    ? {
        solved: codeChefStats.problemStats?.solved,
        contests: codeChefStats.contestStats?.attended,
      }
    : null;

  const dashboardData = {
    "All Platforms": {
      problemsSolved:
        (realLeetCodeData?.solved ?? 0) +
        (realCodeforcesData?.solved ?? 0) +
        (realAtCoderData?.solved ?? 0) +
        (realGFGData?.solved ?? 0) +
        (realCodeChefData?.solved ?? 0),

      contestsAttended:
        (realLeetCodeData?.contests ?? 0) +
        (realCodeforcesData?.contests ?? 0) +
        (realAtCoderData?.contests ?? 0) +
        (realGFGData?.contests ?? 0) +
        (realCodeChefData?.contests ?? 0),

      longestStreak: null,
      connectedCount: user?.codingProfiles?.length ?? 0,
    },

    LeetCode: {
      problemsSolved: realLeetCodeData?.solved,
      contestsAttended: realLeetCodeData?.contests,
      longestStreak: realLeetCodeData?.streak ?? null,
    },

    Codeforces: {
      problemsSolved: realCodeforcesData?.solved,
      contestsAttended: realCodeforcesData?.contests,
      longestStreak: null,
    },

    AtCoder: {
      problemsSolved: realAtCoderData?.solved,
      contestsAttended: realAtCoderData?.contests,
      longestStreak: null,
    },

    GFG: {
      problemsSolved: realGFGData?.solved,
      contestsAttended: realGFGData?.contests,
      longestStreak: realGFGData?.streak ?? null,
    },

    CodeChef: {
      problemsSolved: realCodeChefData?.solved,
      contestsAttended: realCodeChefData?.contests,
      longestStreak: null,
    },
  };

  const difficultyData = {
    LeetCode: realLeetCodeData
      ? {
          solved: realLeetCodeData.solved,
          total: realLeetCodeData.total,
          attempting: realLeetCodeData.attempting,
          difficulties: realLeetCodeData.difficulties,
        }
      : null,

    GFG: realGFGData
      ? {
          solved: realGFGData.solved,
          total: realGFGData.total,
          attempting: realGFGData.attempting,
          difficulties: realGFGData.difficulties,
        }
      : null,
  };

  const currentData = dashboardData[selectedPlatform] || {};

  const handleConnectPlatform = () => {
    if (authLoading) return;

    if (user) {
      navigate("/add-profile");
    } else {
      navigate("/login");
    }
  };

  const getProblemSubtitle = () => {
    if (selectedPlatform === "All Platforms") {
      return "Sum of platform-reported counts; duplicates may exist.";
    }

    if (selectedPlatform === "LeetCode") {
      return "LeetCode-reported solved count.";
    }

    if (selectedPlatform === "Codeforces") {
      return "Based on the latest 10,000 submissions.";
    }

    if (selectedPlatform === "AtCoder") {
      return "Distinct accepted problems in retrieved submission history.";
    }

    if (selectedPlatform === "GFG") {
      return "GeeksforGeeks-reported solved count.";
    }

    if (selectedPlatform === "CodeChef") {
      return "CodeChef statistics from a community-maintained API.";
    }

    return "Platform-reported solved count.";
  };

  const stats = [];

  if (currentData.problemsSolved != null) {
    stats.push({
      title: "Problems Solved",
      value: currentData.problemsSolved.toLocaleString(),
      subtitle: getProblemSubtitle(),
      icon: Code2,
    });
  }

  if (currentData.contestsAttended != null) {
    stats.push({
      title: "Recorded Contests",
      value: currentData.contestsAttended,
      subtitle: "Contests with available rating history",
      icon: Trophy,
    });
  }

  if (currentData.longestStreak != null) {
    stats.push({
      title: "Longest Streak",
      value: `${currentData.longestStreak} days`,
      subtitle: "Your longest activity streak",
      icon: Flame,
    });
  }

  if (selectedPlatform === "All Platforms") {
    stats.push({
      title: "Connected Platforms",
      value: currentData.connectedCount,
      subtitle: "Platforms connected",
      icon: Layers,
    });
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Welcome back!
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Here's an overview of your coding progress.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleSync}
            disabled={syncing || statsLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={syncing ? "animate-spin" : ""}
            />
            {syncing ? "Syncing..." : "Refresh Stats"}
          </button>

          <button
            onClick={handleConnectPlatform}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Connect Platform
          </button>
        </div>
      </section>

      {syncMessage && (
        <p
          role="status"
          className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600"
        >
          {syncMessage}
        </p>
      )}

      <DashboardShare />

      <section>
        <h3 className="mb-3 text-sm font-semibold text-gray-700">
          Select Platform
        </h3>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {connectedPlatforms.map((platform) => (
            <button
              key={platform}
              onClick={() => {
                setSelectedPlatform(platform);
                setSyncMessage("");
              }}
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
            A quick look at your coding performance.
          </p>
        </div>

        {statsLoading ? (
          <p className="text-sm text-gray-500">
            Loading your coding statistics...
          </p>
        ) : (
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
        )}
      </section>

      {!statsLoading && difficultyData[selectedPlatform] && (
        <DifficultyCard
          platform={selectedPlatform}
          {...difficultyData[selectedPlatform]}
        />
      )}

      {!statsLoading &&
        selectedPlatform === "LeetCode" &&
        !realLeetCodeData && (
          <p className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-500">
            No LeetCode statistics available. Sync your profile to get started.
          </p>
        )}

      {!statsLoading &&
        selectedPlatform === "Codeforces" &&
        !realCodeforcesData && (
          <p className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-500">
            No Codeforces statistics available. Sync your profile to get started.
          </p>
        )}

      {!statsLoading &&
        selectedPlatform === "AtCoder" &&
        !realAtCoderData && (
          <p className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-500">
            No AtCoder statistics available. Sync your profile to get started.
          </p>
        )}

      {!statsLoading &&
        selectedPlatform === "GFG" &&
        !realGFGData && (
          <p className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-500">
            No GFG statistics available. Sync your profile to get started.
          </p>
        )}

      {!statsLoading &&
        selectedPlatform === "CodeChef" &&
        !realCodeChefData && (
          <p className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-500">
            No CodeChef statistics available. Sync your profile to get started.
          </p>
        )}

      <ActivityHeatmap
        platform={selectedPlatform}
        platformStats={platformStats}
        loading={statsLoading}
      />

      <RatingGraph
        platform={selectedPlatform}
        connectedPlatforms={connectedPlatforms}
        platformStats={platformStats}
        loading={statsLoading}
      />
    </div>
  );
};

export default Dashboard;
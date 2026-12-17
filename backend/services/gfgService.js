const GFG_API_BASE = "https://gfg-stats.tashif.codes";

const toNumberOrNull = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const fetchGFGEndpoint = async (path) => {
  const response = await fetch(`${GFG_API_BASE}/${path}`, {
    headers: {
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(20000),
  });

  const result = await response.json();

  if (!response.ok || result.status !== "success") {
    throw new Error(
      result.message || `GFG API request failed: ${response.status}`
    );
  }

  return result.data;
};

export const fetchGFGStats = async (username) => {
  if (!username || typeof username !== "string") {
    throw new Error("A valid GFG username is required");
  }

  const cleanUsername = username.trim();

  try {
    const [stats, heatmap] = await Promise.all([
      fetchGFGEndpoint(`${encodeURIComponent(cleanUsername)}/stats`),
      fetchGFGEndpoint(
        `${encodeURIComponent(cleanUsername)}/heatmap?view=last_365`
      ),
    ]);

    const difficulties = [
        { name: "School", solved: toNumberOrNull(stats.byDifficulty?.school), total: null },
        { name: "Basic", solved: toNumberOrNull(stats.byDifficulty?.basic), total: null },
        { name: "Easy", solved: toNumberOrNull(stats.byDifficulty?.easy), total: null },
        { name: "Medium", solved: toNumberOrNull(stats.byDifficulty?.medium), total: null },
        { name: "Hard", solved: toNumberOrNull(stats.byDifficulty?.hard), total: null },
    ].filter((item) => item.solved !== null);

    const activity = (heatmap.dailyContributions || []).map((item) => ({
      date: item.date,
      submissions: toNumberOrNull(item.count) ?? 0,
      accepted: null,
    }));

    return {
      platform: "GFG",
      username: cleanUsername,

      problemStats: {
        solved: toNumberOrNull(stats.totalSolved),
        total: toNumberOrNull(stats.totalQuestions),
        attempting: null,
        difficulties,
      },

      contestStats: {
        attended: null,
        rating: null,
        globalRank: null,
      },

      ratingHistory: [],

      activity,

      streak: {
        current: toNumberOrNull(heatmap.currentStreak),
        longest: toNumberOrNull(heatmap.longestStreak),
      },

      activitySummary: {
        totalSubmissions: toNumberOrNull(heatmap.totalSubmissions),
        totalActiveDays: toNumberOrNull(heatmap.totalActiveDays),
        maxDailySubmissions: toNumberOrNull(
          heatmap.maxDailySubmissions
        ),
        firstActiveDate: heatmap.firstActiveDate || null,
        lastActiveDate: heatmap.lastActiveDate || null,
        yearlyContributions: heatmap.yearlyContributions || [],
        availableYears: heatmap.availableYears || [],
      },
    };
  } catch (error) {
    console.error("GFG service error:", error.message);
    throw new Error(`Failed to fetch GFG stats: ${error.message}`);
  }
};

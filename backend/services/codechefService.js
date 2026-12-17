
const CODECHEF_API_BASE = "https://codechef-stats.tashif.codes";

const toNumberOrNull = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const normalizeDate = (value) => {
  if (!value) return null;

  if (typeof value === "number") {
    const date = new Date(value * 1000);

    return Number.isNaN(date.getTime())
      ? null
      : date.toISOString().slice(0, 10);
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString().slice(0, 10);
};

const fetchCodeChefEndpoint = async (path) => {
  const response = await fetch(
    `${CODECHEF_API_BASE}/${path}`,
    {
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(120000),
    }
  );

  const result = await response.json();

  if (!response.ok || result.status !== "success") {
    throw new Error(
      result.message ||
        `CodeChef API request failed: ${response.status}`
    );
  }

  return result.data;
};

export const fetchCodeChefStats = async (username) => {
  if (!username || typeof username !== "string") {
    throw new Error("A valid CodeChef username is required");
  }

  const cleanUsername = username.trim();

  try {
    const encodedUsername = encodeURIComponent(cleanUsername);

    const [stats, contests, heatmap] = await Promise.all([
      fetchCodeChefEndpoint(`${encodedUsername}/stats`),
      fetchCodeChefEndpoint(`${encodedUsername}/contests`),
      fetchCodeChefEndpoint(
        `${encodedUsername}/heatmap?view=last_365`
      ),
    ]);

    // Problem statistics.
    const solved = toNumberOrNull(stats.totalSolved);

    // Contest rating history.
    const history = Array.isArray(contests.history)
      ? contests.history
      : [];

    const ratingHistory = history
      .map((item) => {
        const rating = toNumberOrNull(
          item.rating ?? item.newRating
        );

        const contestDate = normalizeDate(
          item.date ?? item.timestamp
        );

        let ratingChange = toNumberOrNull(
          item.ratingChange ?? item.rating_change
        );

        if (
          ratingChange === null &&
          item.oldRating != null &&
          item.newRating != null
        ) {
          ratingChange =
            Number(item.newRating) - Number(item.oldRating);
        }

        if (rating === null || !contestDate) {
          return null;
        }

        return {
          contestName:
            item.name || item.contestName || "CodeChef Contest",
          rating,
          ratingChange,
          contestDate,
        };
      })
      .filter(Boolean)
      .sort(
        (a, b) =>
          new Date(a.contestDate) - new Date(b.contestDate)
      );

    // Daily submission activity.
    const dailyContributions = Array.isArray(
      heatmap.dailyContributions
    )
      ? heatmap.dailyContributions
      : [];

    const activity = dailyContributions
      .map((item) => ({
        date: normalizeDate(item.date),
        submissions: toNumberOrNull(item.count ?? item.value),
        accepted: null,
      }))
      .filter(
        (item) =>
          item.date && item.submissions !== null
      );

    return {
      platform: "CodeChef",
      username: cleanUsername,

      problemStats: {
        solved,
        total: null,
        attempting: null,
        difficulties: [],
      },

      contestStats: {
        attended: toNumberOrNull(contests.count),
        rating: toNumberOrNull(
          contests.rating ?? contests.currentRating
        ),
        globalRank: toNumberOrNull(
          contests.globalRanking
        ),
      },

      ratingHistory,

      activity,

      streak: {
        current: toNumberOrNull(heatmap.currentStreak),
        longest: toNumberOrNull(heatmap.longestStreak),
      },

      activitySummary: {
        totalSubmissions: toNumberOrNull(
          heatmap.totalSubmissions
        ),
        totalActiveDays: toNumberOrNull(
          heatmap.totalActiveDays
        ),
        maxDailySubmissions: toNumberOrNull(
          heatmap.maxDailySubmissions
        ),
        firstActiveDate: normalizeDate(
          heatmap.firstActiveDate
        ),
        lastActiveDate: normalizeDate(
          heatmap.lastActiveDate
        ),
        yearlyContributions:
          heatmap.yearlyContributions || [],
        availableYears: heatmap.availableYears || [],
      },
    };
  } catch (error) {
    console.error("CodeChef service error:", error.message);

    throw new Error(
      `Failed to fetch CodeChef stats: ${error.message}`
    );
  }
};

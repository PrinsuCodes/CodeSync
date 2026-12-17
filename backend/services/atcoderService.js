
const API_BASE =
  "https://kenkoooo.com/atcoder/atcoder-api/v3";

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const fetchJson = async (url) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`AtCoder API error: ${response.status}`);
  }

  return response.json();
};

const fetchAllSubmissions = async (username) => {
  const submissions = [];
  let fromSecond = 0;

  while (true) {
    const url =
      `${API_BASE}/user/submissions?user=${encodeURIComponent(username)}` +
      `&from_second=${fromSecond}`;

    const batch = await fetchJson(url);

    if (!Array.isArray(batch)) {
      throw new Error("Invalid submission data returned by AtCoder.");
    }

    if (batch.length === 0) break;

    submissions.push(...batch);

    const lastSubmission = batch[batch.length - 1];
    const nextFromSecond =
      Number(lastSubmission.epoch_second) + 1;

    if (!Number.isFinite(nextFromSecond) || nextFromSecond <= fromSecond) {
      throw new Error("Could not paginate AtCoder submissions.");
    }

    fromSecond = nextFromSecond;

    // AtCoder Problems requests clients to wait more than 1 second.
    await sleep(1100);
  }

  return submissions;
};

const fetchRatingHistory = async (username) => {
  const url =
    `https://atcoder.jp/users/${encodeURIComponent(username)}/history/json`;

  try {
    const history = await fetchJson(url);
    return Array.isArray(history) ? history : [];
  } catch {
    // Keep the rest of the profile data available if rating history fails.
    return [];
  }
};

export const fetchAtCoderStats = async (username) => {
  if (!username || !username.trim()) {
    throw new Error("AtCoder username is required.");
  }

  const cleanUsername = username.trim();

  const [submissions, rawRatingHistory] = await Promise.all([
    fetchAllSubmissions(cleanUsername),
    fetchRatingHistory(cleanUsername),
  ]);

  const acceptedProblems = new Set();
  const activityMap = new Map();

  for (const submission of submissions) {
    const timestamp = Number(submission.epoch_second);

    if (!Number.isFinite(timestamp)) continue;

    const date = new Date(timestamp * 1000)
      .toISOString()
      .slice(0, 10);

    if (!activityMap.has(date)) {
      activityMap.set(date, {
        date,
        submissions: 0,
        accepted: 0,
      });
    }

    const day = activityMap.get(date);
    day.submissions += 1;

    if (submission.result === "AC") {
      day.accepted += 1;

      if (submission.problem_id) {
        acceptedProblems.add(submission.problem_id);
      }
    }
  }

  const ratingHistory = rawRatingHistory
    .filter(
      (contest) =>
        contest.IsRated &&
        Number.isFinite(Number(contest.NewRating))
    )
    .map((contest) => {
      const oldRating = Number(contest.OldRating);
      const newRating = Number(contest.NewRating);

      return {
        contestName:
          contest.ContestNameEn ||
          contest.ContestName ||
          contest.ContestScreenName ||
          "AtCoder Contest",
        rating: newRating,
        ratingChange:
          Number.isFinite(oldRating)
            ? newRating - oldRating
            : null,
        contestDate: contest.EndTime
          ? new Date(contest.EndTime).toISOString()
          : null,
      };
    })
    .filter((contest) => contest.contestDate)
    .sort(
      (a, b) =>
        new Date(a.contestDate) - new Date(b.contestDate)
    );

  const latestRating =
    ratingHistory.length > 0
      ? ratingHistory[ratingHistory.length - 1].rating
      : null;

  return {
    problemStats: {
      solved: acceptedProblems.size,
      total: null,
      attempting: null,
      difficulties: [],
    },

    contestStats: {
      attended: ratingHistory.length,
      rating: latestRating,
      globalRank: null,
    },

    ratingHistory,

    activity: Array.from(activityMap.values()).sort(
      (a, b) => a.date.localeCompare(b.date)
    ),

    streak: {
      current: null,
      longest: null,
    },
  };
};

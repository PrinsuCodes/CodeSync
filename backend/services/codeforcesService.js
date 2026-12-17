const CODEFORCES_API = "https://codeforces.com/api";

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const fetchCodeforcesAPI = async (method, params) => {
  const query = new URLSearchParams(params);

  const response = await fetch(
    `${CODEFORCES_API}/${method}?${query.toString()}`,
    {
      signal: AbortSignal.timeout(20000),
    }
  );

  if (!response.ok) {
    throw new Error(`Codeforces request failed: ${response.status}`);
  }

  const data = await response.json();

  if (data.status !== "OK") {
    throw new Error(data.comment || "Codeforces API request failed.");
  }

  return data.result;
};

export const fetchCodeforcesStats = async (username) => {
  if (!username?.trim()) {
    throw new Error("Codeforces username is required.");
  }

  const handle = username.trim();

  // Request 1: User profile.
  const users = await fetchCodeforcesAPI("user.info", {
    handles: handle,
  });

  if (!users?.length) {
    throw new Error("Codeforces username not found.");
  }

  const user = users[0];

  // Respect the official API request limit.
  await delay(2100);

  // Request 2: Recent submissions.
  const submissions = await fetchCodeforcesAPI("user.status", {
    handle,
    from: "1",
    count: "10000",
  });

  await delay(2100);

  // Request 3: Contest rating history.
  const contests = await fetchCodeforcesAPI("user.rating", {
    handle,
  });

  // Count uniquely solved problems using accepted submissions.
  const solvedProblems = new Set();

  // Aggregate submissions by UTC date.
  const activityByDate = new Map();

  submissions.forEach((submission) => {
    const timestamp = submission.creationTimeSeconds;

    if (!Number.isFinite(timestamp)) return;

    const date = new Date(timestamp * 1000);
    const dateKey = date.toISOString().slice(0, 10);

    if (!activityByDate.has(dateKey)) {
      activityByDate.set(dateKey, {
        date: new Date(`${dateKey}T00:00:00.000Z`),
        submissions: 0,
        accepted: 0,
      });
    }

    const dailyActivity = activityByDate.get(dateKey);

    dailyActivity.submissions += 1;

    if (submission.verdict === "OK") {
      dailyActivity.accepted += 1;

      const problem = submission.problem;

      if (problem?.contestId != null && problem?.index) {
        solvedProblems.add(
          `${problem.contestId}-${problem.index}`
        );
      }
    }
  });

  const activity = Array.from(activityByDate.values()).sort(
    (a, b) => a.date - b.date
  );

  // Convert contest history into CodeSync's rating format.
  const ratingHistory = contests
    .map((contest) => ({
      contestName: contest.contestName,
      rating: contest.newRating,
      ratingChange: contest.newRating - contest.oldRating,
      contestDate: new Date(
        contest.ratingUpdateTimeSeconds * 1000
      ),
    }))
    .sort((a, b) => a.contestDate - b.contestDate);

  return {
    username: user.handle,

    problemStats: {
      solved: solvedProblems.size,
      total: null,
      attempting: null,
      difficulties: [],
    },

    contestStats: {
      attended: ratingHistory.length,
      rating: user.rating ?? null,
      globalRank: null,
    },

    ratingHistory,
    activity,

    streak: {
      current: null,
      longest: null,
    },
  };
};

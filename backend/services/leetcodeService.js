const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql";

const profileQuery = `
  query userProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        ranking
      }
      submitStats {
        acSubmissionNum {
          difficulty
          count
        }
      }
      userCalendar {
        streak
        totalActiveDays
        submissionCalendar
      }
    }

    allQuestionsCount {
      difficulty
      count
    }

    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
    }

    userContestRankingHistory(username: $username) {
      attended
      rating
      contest {
        title
        startTime
      }
    }
  }
`;

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

export const fetchLeetCodeStats = async (username) => {
  if (!username?.trim()) {
    throw new Error("LeetCode username is required.");
  }

  const response = await fetch(LEETCODE_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com/",
      "User-Agent": "CodeSync/1.0",
    },
    body: JSON.stringify({
      query: profileQuery,
      variables: {
        username: username.trim(),
      },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(
      `LeetCode request failed with status ${response.status}.`
    );
  }

  const result = await response.json();

  const matchedUser = result.data?.matchedUser;

  if (!matchedUser) {
    throw new Error("LeetCode username not found.");
  }

  // Problem statistics
  const solvedCounts =
    matchedUser.submitStats?.acSubmissionNum || [];

  const totalCounts = result.data?.allQuestionsCount || [];

  const getCount = (list, difficulty) =>
    toNumber(
      list.find((item) => item.difficulty === difficulty)?.count
    );

  const solved = getCount(solvedCounts, "All");
  const total = getCount(totalCounts, "All");

  const easySolved = getCount(solvedCounts, "Easy");
  const mediumSolved = getCount(solvedCounts, "Medium");
  const hardSolved = getCount(solvedCounts, "Hard");

  const easyTotal = getCount(totalCounts, "Easy");
  const mediumTotal = getCount(totalCounts, "Medium");
  const hardTotal = getCount(totalCounts, "Hard");

  const calculatedSolved =
    solved ??
    ([easySolved, mediumSolved, hardSolved].every(
        (value) => value !== null
    )
        ? easySolved + mediumSolved + hardSolved
        : null);

    const calculatedTotal =
    total ??
    ([easyTotal, mediumTotal, hardTotal].every(
        (value) => value !== null
    )
        ? easyTotal + mediumTotal + hardTotal
        : null);

  const problemStats = {
    solved:calculatedSolved,
    total:calculatedTotal,
    // This query does not provide a reliable attempting count.
    attempting: null,

    difficulties: [
      {
        name: "Easy",
        solved: easySolved,
        total: easyTotal,
      },
      {
        name: "Med",
        solved: mediumSolved,
        total: mediumTotal,
      },
      {
        name: "Hard",
        solved: hardSolved,
        total: hardTotal,
      },
    ],
  };

  // Contest statistics
  const contestRanking = result.data?.userContestRanking;
  const contestHistory =
    result.data?.userContestRankingHistory || [];

  const attendedContests = contestHistory
    .filter(
      (item) =>
        item.attended === true &&
        item.contest &&
        toNumber(item.rating) !== null
    )
    .sort(
      (a, b) =>
        a.contest.startTime - b.contest.startTime
    );

  let previousRating = null;

  const ratingHistory = attendedContests.map((item) => {
    const rating = toNumber(item.rating);

    const ratingChange =
      previousRating === null
        ? null
        : rating - previousRating;

    previousRating = rating;

    return {
      contestName: item.contest.title,
      rating,
      ratingChange,
      contestDate: new Date(
        item.contest.startTime * 1000
      ),
    };
  });

  const contestStats = {
    attended:
      toNumber(contestRanking?.attendedContestsCount) ??
      (contestRanking ? null : 0),

    rating: toNumber(contestRanking?.rating),
    globalRank: toNumber(contestRanking?.globalRanking),
  };

  // Activity calendar
  let calendar = {};

  try {
    const calendarData =
      matchedUser.userCalendar?.submissionCalendar;

    calendar =
      typeof calendarData === "string"
        ? JSON.parse(calendarData)
        : calendarData || {};
  } catch {
    calendar = {};
  }

  const activity = Object.entries(calendar)
    .map(([timestamp, count]) => ({
      date: new Date(Number(timestamp) * 1000),
      submissions: Number(count),
      accepted: null,
    }))
    .filter(
      (item) =>
        Number.isFinite(item.date.getTime()) &&
        Number.isFinite(item.submissions)
    )
    .sort((a, b) => a.date - b.date);

  // Current streak is available; longest streak is not
  // reliably supplied by this query.
  const streak = {
    current: toNumber(matchedUser.userCalendar?.streak),
    longest: null,
  };

  return {
    username: matchedUser.username,
    problemStats,
    contestStats,
    ratingHistory,
    activity,
    streak,
  };
};

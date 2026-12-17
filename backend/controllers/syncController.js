import PlatformStats from "../models/PlatformStats.js";
import { fetchLeetCodeStats } from "../services/leetcodeService.js";
import { fetchCodeforcesStats } from "../services/codeforcesService.js";
import { fetchAtCoderStats } from "../services/atcoderService.js";
import { fetchGFGStats } from "../services/gfgService.js";
import { fetchCodeChefStats } from "../services/codechefService.js";

export const syncLeetCode = async (req, res) => {
  try {
    const profile = req.user.codingProfiles.find(
      (item) => item.platform === "LeetCode"
    );

    if (!profile) {
      return res.status(404).json({
        message: "Please connect your LeetCode profile first.",
      });
    }

    const stats = await fetchLeetCodeStats(profile.username);

    const savedStats = await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "LeetCode",
      },
      {
        $set: {
          username: stats.username,
          problemStats: stats.problemStats,
          contestStats: stats.contestStats,
          ratingHistory: stats.ratingHistory,
          activity: stats.activity,
          streak: stats.streak,
          lastSyncedAt: new Date(),
          syncStatus: "success",
          syncError: null,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      message: "LeetCode profile synced successfully.",
      stats: savedStats,
    });
  } catch (error) {
    await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "LeetCode",
      },
      {
        $set: {
          syncStatus: "failed",
          syncError: error.message,
        },
      }
    );

    res.status(500).json({
      message: "Unable to sync LeetCode profile.",
      error: error.message,
    });
  }
};

export const syncCodeforces = async (req, res) => {
  try {
    const profile = req.user.codingProfiles.find(
      (item) => item.platform === "Codeforces"
    );

    if (!profile) {
      return res.status(404).json({
        message: "Codeforces profile is not connected.",
      });
    }

    const stats = await fetchCodeforcesStats(profile.username);

    const savedStats = await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "Codeforces",
      },
      {
        userId: req.user._id,
        platform: "Codeforces",
        username: stats.username,
        problemStats: stats.problemStats,
        contestStats: stats.contestStats,
        ratingHistory: stats.ratingHistory,
        activity: stats.activity,
        streak: stats.streak,
        lastSyncedAt: new Date(),
        syncStatus: "success",
        syncError: null,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      message: "Codeforces data synced successfully.",
      stats: savedStats,
    });
  } catch (error) {
    await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "Codeforces",
      },
      {
        syncStatus: "failed",
        syncError: error.message,
      },
      { upsert: true }
    );

    res.status(500).json({
      message: error.message || "Codeforces sync failed.",
    });
  }
};

export const syncAtCoder = async (req, res) => {
  try {
    const profile = req.user.codingProfiles.find(
      (item) => item.platform === "AtCoder"
    );

    if (!profile) {
      return res.status(400).json({
        message: "AtCoder profile is not connected.",
      });
    }

    const stats = await fetchAtCoderStats(profile.username);

    const savedStats = await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "AtCoder",
      },
      {
        userId: req.user._id,
        platform: "AtCoder",
        username: profile.username,
        problemStats: stats.problemStats,
        contestStats: stats.contestStats,
        ratingHistory: stats.ratingHistory,
        activity: stats.activity,
        streak: stats.streak,
        lastSyncedAt: new Date(),
        syncStatus: "success",
        syncError: null,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      message: "AtCoder profile synced successfully.",
      stats: savedStats,
    });
  } catch (error) {
    await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "AtCoder",
      },
      {
        $set: {
          syncStatus: "failed",
          syncError: error.message,
        },
      },
      { upsert: true }
    );

    return res.status(500).json({
      message: error.message || "Failed to sync AtCoder profile.",
    });
  }
};


export const syncGFG = async (req, res) => {
  try {
    const profile = req.user.codingProfiles.find(
      (item) => item.platform === "GFG"
    );

    if (!profile) {
      return res.status(400).json({
        success: false,
        message: "GFG profile is not connected",
      });
    }

    const data = await fetchGFGStats(profile.username);

    const savedStats = await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "GFG",
      },
      {
        $set: {
          username: profile.username,
          problemStats: data.problemStats,
          contestStats: data.contestStats,
          ratingHistory: data.ratingHistory,
          activity: data.activity,
          streak: data.streak,
          lastSyncedAt: new Date(),
          syncStatus: "success",
          syncError: null,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "GFG statistics synced successfully",
      stats: savedStats,
    });
  } catch (error) {
    console.error("GFG sync error:", error.message);

    await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "GFG",
      },
      {
        $set: {
          syncStatus: "failed",
          syncError: error.message,
        },
      }
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const syncCodeChef = async (req, res) => {
  try {
    const profile = req.user.codingProfiles.find(
      (item) => item.platform === "CodeChef"
    );

    if (!profile) {
      return res.status(400).json({
        success: false,
        message: "CodeChef profile is not connected",
      });
    }

    const data = await fetchCodeChefStats(profile.username);

    const savedStats = await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "CodeChef",
      },
      {
        $set: {
          username: profile.username,
          problemStats: data.problemStats,
          contestStats: data.contestStats,
          ratingHistory: data.ratingHistory,
          activity: data.activity,
          streak: data.streak,
          lastSyncedAt: new Date(),
          syncStatus: "success",
          syncError: null,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "CodeChef statistics synced successfully",
      stats: savedStats,
    });
  } catch (error) {
    console.error("CodeChef sync error:", error.message);

    await PlatformStats.findOneAndUpdate(
      {
        userId: req.user._id,
        platform: "CodeChef",
      },
      {
        $set: {
          syncStatus: "failed",
          syncError: error.message,
        },
      }
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
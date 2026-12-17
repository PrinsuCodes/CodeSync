
import mongoose from "mongoose";
import User from "../models/User.js";
import PlatformStats from "../models/PlatformStats.js";

export const getPublicDashboard = async (req, res) => {
  try {
    const { userId } = req.params;

    // Validate MongoDB ObjectId.
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    // Fetch only public profile fields.
    const user = await User.findById(userId).select(
      "name codingProfiles publicProfile"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (!user.publicProfile) {
      return res.status(403).json({
        message: "This user's dashboard is private.",
      });
    }

    const connectedPlatforms = user.codingProfiles || [];
    const platformNames = connectedPlatforms.map(
      (profile) => profile.platform
    );

    // Fetch cached statistics for connected platforms.
    const stats = platformNames.length
      ? await PlatformStats.find({
          userId: user._id,
          platform: { $in: platformNames },
        })
          .select(
            "platform username problemStats contestStats ratingHistory activity streak lastSyncedAt"
          )
          .lean()
      : [];

    // Match statistics with connected platforms.
    const statsByPlatform = new Map(
      stats.map((platformStats) => [
        platformStats.platform,
        platformStats,
      ])
    );

    const platformStats = connectedPlatforms.map((profile) => ({
      platform: profile.platform,
      username: profile.username,
      stats: statsByPlatform.get(profile.platform) || null,
    }));

    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        codingProfiles: connectedPlatforms,
      },
      platformStats,
    });
  } catch (error) {
    console.error("Public dashboard error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch dashboard.",
    });
  }
};







export const updatePublicProfile = async (req, res) => {
  try {
    const { publicProfile } = req.body;

    if (typeof publicProfile !== "boolean") {
      return res.status(400).json({
        message: "publicProfile must be true or false.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { publicProfile },
      { new: true, runValidators: true }
    ).select("publicProfile");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      message: publicProfile
        ? "Public profile enabled."
        : "Public profile disabled.",
      publicProfile: user.publicProfile,
    });
  } catch (error) {
    console.error("Update public profile error:", error.message);

    return res.status(500).json({
      message: "Failed to update public profile.",
    });
  }
};


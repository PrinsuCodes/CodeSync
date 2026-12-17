import User from "../models/User.js";
import { fetchLeetCodeStats } from "../services/leetcodeService.js";
import { fetchCodeforcesStats } from "../services/codeforcesService.js";
import { fetchAtCoderStats } from "../services/atcoderService.js";
import { fetchGFGStats } from "../services/gfgService.js";
import { fetchCodeChefStats } from "../services/codechefService.js";


const allowedPlatforms = [
  "LeetCode",
  "Codeforces",
  "CodeChef",
  "GFG",
  "AtCoder",
];

// Add a coding profile
export const addCodingProfile = async (req, res) => {
  try {
    const { platform, username } = req.body;

    if (!platform || !username?.trim()) {
      return res.status(400).json({
        message: "Platform and username are required.",
      });
    }

    if (!allowedPlatforms.includes(platform)) {
      return res.status(400).json({
        message: "Invalid coding platform.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const alreadyConnected = user.codingProfiles.some(
      (profile) => profile.platform === platform
    );

    if (alreadyConnected) {
      return res.status(409).json({
        message: `${platform} is already connected.`,
      });
    }

    user.codingProfiles.push({
      platform,
      username: username.trim(),
    });

    await user.save();

    return res.status(201).json({
      message: "Coding profile added successfully.",
      codingProfiles: user.codingProfiles,
    });
  } catch (error) {
    console.error("Add coding profile error:", error.message);

    return res.status(500).json({
      message: "Failed to add coding profile.",
    });
  }
};

// Remove a coding profile
export const removeCodingProfile = async (req, res) => {
  try {
    const { platform } = req.params;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const profileExists = user.codingProfiles.some(
      (profile) => profile.platform === platform
    );

    if (!profileExists) {
      return res.status(404).json({
        message: "Coding profile not found.",
      });
    }

    user.codingProfiles = user.codingProfiles.filter(
      (profile) => profile.platform !== platform
    );

    await user.save();

    return res.status(200).json({
      message: "Coding profile removed successfully.",
      codingProfiles: user.codingProfiles,
    });
  } catch (error) {
    console.error("Remove coding profile error:", error.message);

    return res.status(500).json({
      message: "Failed to remove coding profile.",
    });
  }
};


export const testLeetCode = async (req, res) => {
  try {
    const stats = await fetchLeetCodeStats(req.params.username);

    res.status(200).json({
      message: "LeetCode data fetched successfully",
      stats,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};


export const testCodeforces = async (req, res) => {
  try {
    const stats = await fetchCodeforcesStats(req.params.username);

    res.status(200).json({
      message: "Codeforces data fetched successfully",
      stats,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to fetch Codeforces data",
    });
  }
};

export const testAtCoder = async (req, res) => {
  try {
    const stats = await fetchAtCoderStats(req.params.username);

    res.status(200).json({
      message: "AtCoder data fetched successfully",
      stats,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to fetch AtCoder data",
    });
  }
};


export const testGfg = async (req, res) => {
  try {
    const stats = await fetchGFGStats(req.params.username);

    res.status(200).json({
      message: "GFG data fetched successfully",
      stats,
    });
  } catch (error) {
    console.error("GFG API error:", error);
    console.error("Underlying cause:", error.cause);

    res.status(500).json({
      message: error.message,
      cause: error.cause?.message || null,
      code: error.cause?.code || null,
    });
  }
};

export const testCodechef = async (req,res)=>{
  try {
    const stats = await fetchCodeChefStats(req.params.username);
    res.json({ success: true, stats });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

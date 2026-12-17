import PlatformStats from "../models/PlatformStats.js";

export const getMyPlatformStats = async (req, res) => {
  try {
    const stats = await PlatformStats.find({
      userId: req.user._id,
    }).sort({ platform: 1 });

    res.status(200).json({ stats });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch platform statistics.",
    });
  }
};
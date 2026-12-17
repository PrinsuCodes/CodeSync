import mongoose from "mongoose";

const difficultySchema = new mongoose.Schema({
    name: {
      type: String,
      required: true,
    },
    solved: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      default: 0,
    },
},{ _id: false });

const activitySchema = new mongoose.Schema({
    date: {
      type: Date,
      required: true,
    },
    submissions: {
      type: Number,
      default: 0,
    },
    accepted: {
      type: Number,
      default: null,
    },
},{ _id: false });

const ratingHistorySchema = new mongoose.Schema({
    contestName: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      required: true,
    },
    ratingChange: {
      type: Number,
      default: null,
    },
    contestDate: {
      type: Date,
      required: true,
    },
},{ _id: false });

const platformStatsSchema = new mongoose.Schema({
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    platform: {
      type: String,
      enum: ["LeetCode", "Codeforces", "CodeChef", "GFG", "AtCoder"],
      required: true,
    },

    username: {
      type: String,
      required: true,
    },

    problemStats: {
      solved: { type: Number, default: null },
      total: { type: Number, default: null },
      attempting: { type: Number, default: null },
      difficulties: {
        type: [difficultySchema],
        default: [],
      },
    },

    contestStats: {
      attended: { type: Number, default: null },
      rating: { type: Number, default: null },
      globalRank: { type: Number, default: null },
    },

    ratingHistory: {
      type: [ratingHistorySchema],
      default: [],
    },

    activity: {
      type: [activitySchema],
      default: [],
    },

    streak: {
      current: { type: Number, default: null },
      longest: { type: Number, default: null },
    },

    lastSyncedAt: {
      type: Date,
      default: null,
    },

    syncStatus: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
    },

    syncError: {
      type: String,
      default: null,
    },
},{ timestamps: true });

// One cached statistics document per user per platform
platformStatsSchema.index(
  { userId: 1, platform: 1 },
  { unique: true }
);

const PlatformStats = mongoose.model("PlatformStats",platformStatsSchema);

export default PlatformStats;
import api from "./api";

export const getMyPlatformStats = async () => {
  const response = await api.get("/stats/me");
  return response.data.stats;
};

export const syncLeetCode = async () => {
  const response = await api.post("/profiles/sync/leetcode");
  return response.data;
};

export const syncCodeforces = async () => {
  const response = await api.post("/profiles/sync/codeforces");
  return response.data;
};

export const syncAtCoder = async () => {
  const response = await api.post("/profiles/sync/atcoder");
  return response.data;
};

export const syncGFG = async () => {
  const response = await api.post("/profiles/sync/gfg");
  return response.data;
};

export const syncCodeChef = async () => {
  const response = await api.post("/profiles/sync/codechef");
  return response.data;
};

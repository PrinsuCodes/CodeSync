import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const platforms = [
  "LeetCode",
  "Codeforces",
  "CodeChef",
  "GFG",
  "AtCoder",
];

const AddProfile = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [platform, setPlatform] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [removingPlatform, setRemovingPlatform] = useState("");
  const [copied, setCopied] = useState(false);

  const connectedProfiles = user?.codingProfiles || [];

  const availablePlatforms = platforms.filter(
    (item) =>
      !connectedProfiles.some(
        (profile) => profile.platform === item
      )
  );

  const handleAddProfile = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!platform || !username.trim()) {
      setError("Please select a platform and enter your username.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/profiles", {
        platform,
        username: username.trim(),
      });

      setUser({
        ...user,
        codingProfiles: response.data.codingProfiles,
      });

      setUsername("");
      setPlatform("");
      setSuccess("Coding profile connected successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect this profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveProfile = async (platformToRemove) => {
    setError("");
    setSuccess("");

    try {
      setRemovingPlatform(platformToRemove);

      const response = await api.delete(
        `/profiles/${platformToRemove}`
      );

      setUser({
        ...user,
        codingProfiles: response.data.codingProfiles,
      });

      setSuccess(`${platformToRemove} profile disconnected.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to disconnect this profile."
      );
    } finally {
      setRemovingPlatform("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">
            Code<span className="text-blue-600">Sync</span>
          </h1>

          <button onClick={() => navigate("/")} className="text-sm text-gray-600 hover:text-blue-600">
            Back to Dashboard
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            Connect Coding Profile
          </h2>

          <p className="text-gray-500 mt-2">
            Add your coding platform usernames to bring your
            competitive programming activity together.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-5">
            Add a new platform
          </h3>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {availablePlatforms.length > 0 ? (
            <form onSubmit={handleAddProfile} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Platform
                </label>

                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Choose a platform</option>

                  {availablePlatforms.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Platform Username
                </label>

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your platform username"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !platform || !username.trim()}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg"
              >
                {loading ? "Connecting..." : "Connect Profile"}
              </button>
            </form>
          ) : (
            <p className="text-sm text-gray-500">
              You have connected all available platforms.
            </p>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Connected Platforms
          </h3>

          {connectedProfiles.length === 0 ? (
            <p className="text-sm text-gray-500 mt-4">
              You haven't connected any coding profiles yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-gray-100">
              {connectedProfiles.map((profile) => (
                <div
                  key={profile.platform}
                  className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {profile.platform}
                    </h4>

                    <p className="text-sm text-gray-500 mt-1">
                      @{profile.username}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      handleRemoveProfile(profile.platform)
                    }
                    disabled={removingPlatform === profile.platform}
                    className="text-sm text-red-600 hover:text-red-700 disabled:opacity-50 sm:self-center"
                  >
                    {removingPlatform === profile.platform
                      ? "Disconnecting..."
                      : "Disconnect"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AddProfile;

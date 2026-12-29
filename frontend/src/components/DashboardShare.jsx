
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Copy,
  ExternalLink,
  Globe,
  Lock,
  Loader2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const DashboardShare = () => {
  const { user, setUser } = useAuth();

  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const userId = user?.id || user?._id;

  if (!userId) return null;

  const isPublic = Boolean(user.publicProfile);
  const dashboardUrl = `${window.location.origin}/dashboard/${userId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(dashboardUrl);
      setCopied(true);
      setError("");

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy automatically. Please copy the link manually.");
    }
  };

  const handleVisibilityChange = async () => {
    try {
      setSaving(true);
      setError("");

      const response = await api.patch("/users/public-profile", {
        publicProfile: !isPublic,
      });

      setUser((previousUser) => ({
        ...previousUser,
        publicProfile: response.data.publicProfile,
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update public profile visibility."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Share Your Dashboard
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Let others see your coding progress...
          </p>
        </div>

        <Link
          to={`/dashboard/${userId}`}
          target="_blank"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Preview Dashboard
          <ExternalLink size={16} />
        </Link>
      </div>

      <div className="mt-5 p-4 rounded-lg border border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          {isPublic ? (
            <Globe className="text-green-600" size={21} />
          ) : (
            <Lock className="text-gray-500" size={21} />
          )}

          <div>
            <p className="font-medium text-gray-900">
              {isPublic ? "Public Profile" : "Private Profile"}
            </p>
            <p className="text-sm text-gray-500">
              {isPublic
                ? "Anyone with your link can view your dashboard."
                : "Only you can access your dashboard."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleVisibilityChange}
          disabled={saving}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
            isPublic
              ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
              : "bg-blue-600 text-white hover:bg-blue-700"
          } disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          {saving ? (
            <Loader2 size={16} className="animate-spin" />
          ) : null}
          {saving
            ? "Updating..."
            : isPublic
              ? "Make Private"
              : "Make Public"}
        </button>
      </div>

      <div className="mt-5 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          readOnly
          value={dashboardUrl}
          aria-label="Public dashboard URL"
          className="flex-1 min-w-0 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-600"
          onFocus={(e) => e.target.select()}
        />

        <button
          type="button"
          onClick={handleCopy}
          disabled={!isPublic}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Copy size={16} />
          {copied ? "Copied!" : "Copy Link"}
        </button>
      </div>

      {!isPublic && (
        <p className="text-sm text-gray-500 mt-3">
          Make your profile public before sharing the link.
        </p>
      )}

      {error && (
        <p className="text-sm text-red-600 mt-3">{error}</p>
      )}
    </section>
  );
};

export default DashboardShare;

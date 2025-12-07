"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

// Components & UI
import { Toolbar } from "@/components/molecules/Toolbar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CardSmallStat } from "@/components/molecules/CardSmallStat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconChartBar, IconTrendingUp, IconQuote } from "@tabler/icons-react";

// API
import { getDashboard, createQuote } from "@/lib/api";

// Types
interface AdminPageProps {
  user: {
    name: string;
    avatar?: string;
    is_staff?: boolean;
  } | null;
}

interface AdminStats {
  total_users: number;
  total_pages: number;
  total_templates: number;
  total_quotes: number;
  total_feedback: number;
}

interface Feedback {
  id: number;
  content: string;
  created_at: string;
  user: {
    username: string;
  } | null;
}

interface RecentUser {
  id: number;
  username: string;
  email: string;
  user_type?: string;
  date_joined: string;
}

interface UserDistribution {
  user_type: string;
  count: number;
}

const AdminPage = ({ user }: AdminPageProps) => {
  // Logout handler
  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      document.cookie =
        "access=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      router.push("/login");
    }
  };
  const router = useRouter();

  // State
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [userDistribution, setUserDistribution] = useState<UserDistribution[]>(
    []
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Quote state
  const [quoteText, setQuoteText] = useState("");
  const [quoteAuthor, setQuoteAuthor] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteSuccess, setQuoteSuccess] = useState<string | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  // Redirect if not authenticated or not admin
  useEffect(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("access_token")
        : null;
    // if (!token || !user?.is_staff) {
    //   router.push("/login");
    // }
  }, [user, router]);

  // Fetch admin dashboard data
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        const response = await getDashboard();
        const data = response.data as any;

        setStats(data.stats);
        setFeedback(data.recent_feedback ?? []);
        setUserDistribution(data.user_distribution ?? []);
        setRecentUsers(data.recent_users ?? []);
      } catch (err: any) {
        if (err?.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          document.cookie =
            "access=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          router.push("/login");
        } else {
          console.error("Failed to fetch admin data:", err);
          setError("Failed to load admin dashboard data");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [router]);

  // Add quote
  const handleAddQuote = async () => {
    if (!quoteText || !quoteAuthor) return;

    setQuoteLoading(true);
    setQuoteSuccess(null);
    setQuoteError(null);

    try {
      await createQuote({
        text: quoteText,
        author: quoteAuthor,
        tags: [],
        is_active: true,
      });
      setQuoteText("");
      setQuoteAuthor("");
      setQuoteSuccess("Quote added successfully!");

      // Refresh stats
      const response = await getDashboard();
      setStats((response.data as any).stats);
    } catch (err) {
      setQuoteError("Failed to add quote");
    } finally {
      setQuoteLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <div className="flex items-center justify-between">
          <Toolbar
            title="Admin Dashboard"
            userName={user?.name}
            userAvatar={user?.avatar}
          />
          <ThemeToggle />
        </div>
        <div className="flex-1 overflow-y-auto p-4 md:p-6 flex justify-center items-center">
          <div className="text-center">
            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading admin dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Toolbar
          title="Admin Dashboard"
          userName={user?.name}
          userAvatar={user?.avatar}
        />
        <div className="flex-1 overflow-y-auto p-4 md:p-6 flex justify-center items-center">
          <div className="text-center">
            <p className="text-red-500">{error}</p>
            <Button
              variant="default"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-gradient-to-br from-[#f8fafc] to-[#e0e7ff] dark:from-[#18181b] dark:to-[#1e293b]">
      <div className="flex items-center justify-between gap-4">
        <Toolbar
          title="Admin Dashboard"
          userName={user?.name}
          userAvatar={user?.avatar}
        />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="destructive" onClick={handleLogout} className="ml-2">
            Logout
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 sm:p-4 md:p-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-6 md:gap-10">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
            <CardSmallStat
              icon={<IconChartBar />}
              label="Active Users"
              value={stats?.total_users?.toString() || "0"}
            />
            <CardSmallStat
              icon={<IconTrendingUp />}
              label="Total Pages"
              value={stats?.total_pages?.toString() || "0"}
              color="var(--color-success)"
            />
            <CardSmallStat
              icon={<IconQuote />}
              label="Total Content"
              value={`${stats?.total_templates || "0"} / ${
                stats?.total_quotes || "0"
              }`}
              color="var(--color-gold)"
            />
          </div>

          {/* User Management */}
          <div className="p-4 md:p-6 rounded-2xl  dark:bg-[--color-card] border border-[--color-border] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Manage Users</h2>
              <div className="flex gap-2">
                {["all", "student", "teacher", "professional"].map((cat) => (
                  <Button
                    key={cat}
                    variant={selectedCategory === cat ? "default" : "secondary"}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-[--color-surface-01] dark:bg-[--color-surface-02]">
                    <th className="px-3 py-2 text-left">Username</th>
                    <th className="px-3 py-2 text-left">Email</th>
                    <th className="px-3 py-2 text-left">Type</th>
                    <th className="px-3 py-2 text-left">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers
                    .filter(
                      (u) =>
                        selectedCategory === "all" ||
                        u.user_type === selectedCategory
                    )
                    .map((u) => (
                      <tr key={u.id} className="border-b">
                        <td className="px-3 py-2">{u.username}</td>
                        <td className="px-3 py-2">{u.email}</td>
                        <td className="px-3 py-2">
                          {u.user_type
                            ? u.user_type.charAt(0).toUpperCase() +
                              u.user_type.slice(1)
                            : "-"}
                        </td>
                        <td className="px-3 py-2">
                          {new Date(u.date_joined).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="flex gap-4 mt-4">
              {userDistribution.map((cat) => (
                <div
                  key={cat.user_type}
                  className="px-4 py-2 rounded bg-[--color-surface-01] dark:bg-[--color-surface-02]"
                >
                  <span className="font-semibold">{cat.user_type}</span>:{" "}
                  {cat.count}
                </div>
              ))}
            </div>
          </div>

          {/* Add Quote */}
          <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-[#f7fafc] to-[#e0e7ff] dark:from-[#18181b] dark:to-[#1e293b] border border-[--color-border] shadow-xl w-full max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <IconQuote />
              <h2 className="text-xl font-bold">Add Motivational Quote</h2>
            </div>
            <div className="space-y-4">
              <textarea
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                placeholder="Enter the quote text..."
                className="w-full px-4 py-3 h-24 rounded-xl bg-[--color-surface-01] border border-[--color-border] text-[--color-text-primary] placeholder:text-[--color-text-muted] resize-none focus:ring-2 focus:ring-[--color-accent]"
              />
              <Input
                value={quoteAuthor}
                onChange={(e) => setQuoteAuthor(e.target.value)}
                placeholder="Author name"
                className="w-full px-4 py-2 rounded-xl bg-[--color-surface-01] border border-[--color-border] text-[--color-text-primary] placeholder:text-[--color-text-muted]"
              />
              <Button
                variant="default"
                size="lg"
                onClick={handleAddQuote}
                disabled={!quoteText || !quoteAuthor || quoteLoading}
                className="w-full mt-2"
              >
                {quoteLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
                    Adding...
                  </span>
                ) : (
                  "Add Quote"
                )}
              </Button>
              {quoteSuccess && (
                <p className="text-green-600 text-sm pt-1">{quoteSuccess}</p>
              )}
              {quoteError && (
                <p className="text-red-600 text-sm pt-1">{quoteError}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;

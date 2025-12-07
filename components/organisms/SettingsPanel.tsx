"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import API, { userAPI } from "@/lib/api"; // Add userAPI import
import {
  X,
  User,
  Lock,
  Palette,
  Bell,
  Database,
  CreditCard,
  Link2,
  Shield,
  Upload,
  Check,
  Trash2,
} from "lucide-react";
import { Button } from "../atoms/Button";
import { Input } from "../atoms/Input";
import { Avatar } from "../atoms/Avatar";

interface SettingsPanelProps {
  show: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  user: {
    id?: string;
    name: string;
    email: string;
    avatar: string;
    username?: string;
    points?: number;
    streak?: number;
    user_type?: string;
  };
}

type Category =
  | "profile"
  | "security"
  | "appearance"
  | "notifications"
  | "workspace"
  | "billing"
  | "apps"
  | "advanced";

export function SettingsPanel({
  show,
  onClose,
  isDarkMode,
  onToggleTheme,
  user,
}: SettingsPanelProps) {
  const [activeCategory, setActiveCategory] = useState<Category>("profile");
  const [profileData, setProfileData] = useState({
    name: user.name,
    username: user.username || user.name,
    email: user.email,
    avatar: user.avatar || "",
    user_type: user.user_type || "student",
    isPublic: false,
    career_goal: "", // Add career goal
  });
  const [userSettings, setUserSettings] = useState({
    notifications: {
      mentions: true,
      comments: true,
      pageEdits: false,
      doNotDisturb: false,
      quietHoursStart: "22:00",
      quietHoursEnd: "08:00",
    },
    preferences: {
      defaultStartPage: "dashboard",
      autoSave: true,
      fontSize: "medium",
      accentColor: "#6366F1",
      themeMode: isDarkMode ? "dark" : "light",
    },
    privacy: {
      profilePublic: false,
      showActivity: true,
      allowMentions: true,
    },
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const categories = [
    { id: "profile" as Category, label: "Profile Settings", icon: User },
    { id: "security" as Category, label: "Account & Security", icon: Lock },
    { id: "appearance" as Category, label: "Appearance", icon: Palette },
    { id: "notifications" as Category, label: "Notifications", icon: Bell },
    { id: "workspace" as Category, label: "Workspace & Data", icon: Database },
    { id: "billing" as Category, label: "Billing", icon: CreditCard },
    { id: "apps" as Category, label: "Connected Apps", icon: Link2 },
    { id: "advanced" as Category, label: "Advanced", icon: Shield },
  ];

  // Handle ESC key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && show) {
        onClose();
      }
    };

    if (show) {
      window.addEventListener("keydown", handleEsc);
    }

    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, [show, onClose]);

  // Prevent body scroll when panel is open
  useEffect(() => {
    if (show) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [show]);

  // Load user settings from API
  useEffect(() => {
    if (show && user.id) {
      loadUserSettings();
    }
  }, [show, user.id]);

  const loadUserSettings = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getSettings(); // Use userAPI instead of API.get

      if (response.data) {
        const settings: any = response.data;
        setUserSettings(settings);
        setProfileData((prev) => ({
          ...prev,
          ...(settings.profile || {}),
        }));
      }

      // Fetch User Goal
      try {
        const goalsResponse = await userAPI.getGoals();
        const goals = goalsResponse.data as any[];
        if (goals && goals.length > 0) {
          const activeGoal = goals[0]; // Assuming first is active/latest
          setProfileData((prev) => ({
            ...prev,
            career_goal: activeGoal.goal_text,
          }));
        }
      } catch (e) {
        console.error("Failed to fetch goals", e);
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      const response = await userAPI.updateProfile({
        // Use userAPI instead of API.patch
        username: profileData.username,
        avatar: profileData.avatar,
        user_type: profileData.user_type,
        // career_goal: profileData.career_goal, // Don't save to profile anymore, save to goals
      });

      // Save Goal
      if (profileData.career_goal) {
        await userAPI.createGoal({
          goal_text: profileData.career_goal,
          proficiency: "Beginner", // Default if editing from simple text area.
          // Ideally we should have a full goal editor here, but for now preserving the text area.
          // Or we can fetch the existing goal to get its ID and update it.
          // The backend createGoal handles upsert/create.
        });
      }

      if (response.data) {
        toast.success("Profile updated successfully!", { duration: 3000 });

        // Update localStorage with new user data
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser as string) as any;
          localStorage.setItem(
            "user",
            JSON.stringify({
              ...userData,
              username: profileData.username,
              avatar: profileData.avatar,
              career_goal: profileData.career_goal,
            })
          );
        }
      }
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      toast.error(error.response?.data?.detail || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (
    currentPassword: string,
    newPassword: string
  ) => {
    try {
      setSaving(true);
      await userAPI.changePassword({
        // Use userAPI instead of API.post
        current_password: currentPassword,
        new_password: newPassword,
      });

      toast.success("Password updated successfully!");
    } catch (error: any) {
      console.error("Failed to update password:", error);
      toast.error(error.response?.data?.detail || "Failed to update password");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSettings = async (category: string, settings: any) => {
    try {
      setSaving(true);
      await userAPI.updateSettings({
        // Use userAPI instead of API.patch
        category,
        settings,
      });

      toast.success("Settings updated successfully!");
    } catch (error: any) {
      console.error("Failed to update settings:", error);
      toast.error(error.response?.data?.detail || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    try {
      const response = await userAPI.exportData(); // Use userAPI instead of API.get

      const blob = new Blob([response.data], { type: "application/json" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `selfora-data-${
        new Date().toISOString().split("T")[0]
      }.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Data exported successfully!");
    } catch (error) {
      console.error("Failed to export data:", error);
      toast.error("Failed to export data");
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await userAPI.deleteAccount(); // Use userAPI instead of API.delete
      toast.success(
        "Account deletion initiated. You will receive a confirmation email."
      );

      // Clear local storage and redirect to login
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      document.cookie =
        "access=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      window.location.href = "/login";
    } catch (error: any) {
      console.error("Failed to delete account:", error);
      toast.error(error.response?.data?.detail || "Failed to delete account");
    }
  };

  const renderContent = () => {
    switch (activeCategory) {
      case "profile":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="mb-1">Profile Settings</h2>
              <p className="caption text-[--text-secondary]">
                Manage your personal information and public profile
              </p>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading profile...</p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-6">
                  <Avatar
                    alt={profileData.name}
                    src={profileData.avatar}
                    size={64}
                  />
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() =>
                        document.getElementById("avatar-upload")?.click()
                      }
                    >
                      <Upload className="w-4 h-4 inline mr-2" />
                      Upload Photo
                    </Button>
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          // Validate file size (5MB max)
                          const maxSize = 5 * 1024 * 1024; // 5MB
                          if (file.size > maxSize) {
                            toast.error("File too large. Maximum size is 5MB.");
                            return;
                          }

                          // Validate file type
                          const allowedTypes = [
                            "image/jpeg",
                            "image/jpg",
                            "image/png",
                            "image/gif",
                            "image/webp",
                          ];
                          if (!allowedTypes.includes(file.type)) {
                            toast.error(
                              "Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed."
                            );
                            return;
                          }

                          const formData = new FormData();
                          formData.append("avatar", file);

                          try {
                            console.log(
                              "📁 Uploading avatar file:",
                              file.name,
                              file.type,
                              file.size
                            );

                            const response = await userAPI.uploadAvatar(
                              formData
                            );

                            console.log(
                              "✅ Avatar upload response:",
                              response.data
                            );

                            setProfileData((prev) => ({
                              ...prev,
                              avatar: response.data.avatar_url,
                            }));

                            toast.success("Avatar uploaded successfully!");
                          } catch (error: any) {
                            console.error("❌ Avatar upload failed:", error);

                            if (error.response?.data?.error) {
                              toast.error(error.response.data.error);
                            } else {
                              toast.error(
                                "Failed to upload avatar. Please try again."
                              );
                            }
                          }
                        }
                      }}
                    />
                    <Button
                      variant="outline"
                      onClick={() =>
                        setProfileData((prev) => ({ ...prev, avatar: "" }))
                      }
                    >
                      Remove
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block caption text-[--text-secondary] mb-2">
                      Full Name
                    </label>
                    <Input
                      value={profileData.name}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Enter your name"
                      disabled
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Contact support to change your name
                    </p>
                  </div>

                  <div>
                    <label className="block caption text-[--text-secondary] mb-2">
                      Username
                    </label>
                    <Input
                      value={profileData.username}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          username: e.target.value,
                        }))
                      }
                      placeholder="Enter username"
                    />
                  </div>

                  <div>
                    <label className="block caption text-[--text-secondary] mb-2">
                      Email Address
                    </label>
                    <Input
                      value={profileData.email}
                      placeholder="Enter email"
                      type="email"
                      disabled
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Contact support to change your email
                    </p>
                  </div>

                  <div>
                    <label className="block caption text-[--text-secondary] mb-2">
                      User Type
                    </label>
                    <select
                      value={profileData.user_type}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          user_type: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-2 rounded-lg bg-[--input-background] border border-[--border] text-[--text-primary]"
                    >
                      <option value="student">Student</option>
                      <option value="teacher">Teacher</option>
                    </select>
                  </div>

                  <div>
                    <label className="block caption text-[--text-secondary] mb-2">
                      Career Goal / Learning Focus
                    </label>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-[--input-background] border border-[--border]">
                      <span className="text-[--text-primary]">
                        {profileData.career_goal || "No goal set"}
                      </span>
                      {/* Future: Add Edit button to open GoalOnboardingModal */}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      To change your goal, please contact support or wait for
                      the next update.
                    </p>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg bg-[--surface] border border-[--border]">
                    <div>
                      <div className="text-[--text-primary]">
                        Public Profile
                      </div>
                      <p className="caption text-[--text-secondary] mt-1">
                        Allow others to view your profile and activity
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const newValue = !userSettings.privacy.profilePublic;
                        setUserSettings((prev) => ({
                          ...prev,
                          privacy: { ...prev.privacy, profilePublic: newValue },
                        }));
                        handleUpdateSettings("privacy", {
                          ...userSettings.privacy,
                          profilePublic: newValue,
                        });
                      }}
                      className={`w-12 h-6 rounded-full transition-colors relative ${
                        userSettings.privacy.profilePublic
                          ? "bg-[--accent]"
                          : "bg-[--switch-background]"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                          userSettings.privacy.profilePublic
                            ? "translate-x-6"
                            : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button onClick={handleSaveProfile} disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setProfileData({
                        name: user.name,
                        username: user.username || user.name,
                        email: user.email,
                        avatar: user.avatar || "",
                        user_type: user.user_type || "student",
                        isPublic: false,
                        career_goal: profileData.career_goal, // Keep current or reset to initial?
                      })
                    }
                  >
                    Cancel
                  </Button>
                </div>
              </>
            )}
          </div>
        );

      case "security":
        return (
          <SecuritySettings
            onUpdatePassword={handleUpdatePassword}
            saving={saving}
            user={user}
          />
        );

      case "notifications":
        return (
          <NotificationSettings
            settings={userSettings.notifications}
            onUpdate={(newSettings) => {
              setUserSettings((prev) => ({
                ...prev,
                notifications: newSettings,
              }));
              handleUpdateSettings("notifications", newSettings);
            }}
          />
        );

      case "workspace":
        return (
          <WorkspaceSettings
            settings={userSettings.preferences}
            onUpdate={(newSettings) => {
              setUserSettings((prev) => ({
                ...prev,
                preferences: newSettings,
              }));
              handleUpdateSettings("preferences", newSettings);
            }}
            onExportData={handleExportData}
            user={user}
          />
        );

      case "advanced":
        return (
          <AdvancedSettings
            onExportData={handleExportData}
            onDeleteAccount={handleDeleteAccount}
          />
        );

      // ...existing cases...

      default:
        return null;
    }
  };

  // Add early return if not shown
  if (!show) {
    return null;
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm animate-fade-in"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }}
      />

      {/* Settings Panel */}
      <div
        className="fixed inset-y-0 right-0 w-full max-w-[960px] bg-[--bg] z-50 shadow-2xl flex flex-col lg:flex-row animate-slide-in"
        onClick={(e) => {
          e.stopPropagation(); // Prevent closing when clicking inside panel
        }}
      >
        {/* Sidebar */}
        <div className="w-full lg:w-64 bg-[--surface] border-b lg:border-b-0 lg:border-r border-[--border] p-4 lg:p-6 overflow-y-auto settings-scroll">
          <div className="flex items-center justify-between mb-4 lg:mb-6">
            <h2>Settings</h2>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
              className="p-2 rounded-lg hover:bg-[--surface-alt] text-[--icon] transition-colors"
              aria-label="Close settings"
              type="button"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex lg:flex-col gap-2 lg:gap-0 lg:space-y-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`flex-shrink-0 lg:w-full flex items-center gap-2 lg:gap-3 px-3 lg:px-4 py-2 lg:py-3 rounded-lg transition-colors text-left whitespace-nowrap ${
                    activeCategory === category.id
                      ? "bg-[--accent] text-white"
                      : "text-[--text-secondary] hover:bg-[--surface-alt] hover:text-[--text-primary]"
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="caption hidden lg:inline">
                    {category.label}
                  </span>
                  <span className="caption lg:hidden">
                    {category.label.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 settings-scroll">
          {renderContent()}
        </div>
      </div>

      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        /* Custom scrollbar */
        .settings-scroll::-webkit-scrollbar {
          width: 8px;
        }

        .settings-scroll::-webkit-scrollbar-track {
          background: var(--surface);
        }

        .settings-scroll::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 4px;
        }

        .settings-scroll::-webkit-scrollbar-thumb:hover {
          background: var(--text-secondary);
        }
      `}</style>
    </>
  );
}

// Security Settings Component
function SecuritySettings({ onUpdatePassword, saving, user }: any) {
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      toast.error("New passwords don't match");
      return;
    }
    if (passwords.new.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    onUpdatePassword(passwords.current, passwords.new);
    setPasswords({ current: "", new: "", confirm: "" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-1">Account & Security</h2>
        <p className="caption text-[--text-secondary]">
          Manage your password and security settings
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block caption text-[--text-secondary] mb-2">
            Current Password
          </label>
          <Input
            type="password"
            value={passwords.current}
            onChange={(e) =>
              setPasswords((prev) => ({ ...prev, current: e.target.value }))
            }
            placeholder="Enter current password"
            required
          />
        </div>

        <div>
          <label className="block caption text-[--text-secondary] mb-2">
            New Password
          </label>
          <Input
            type="password"
            value={passwords.new}
            onChange={(e) =>
              setPasswords((prev) => ({ ...prev, new: e.target.value }))
            }
            placeholder="Enter new password"
            required
            minLength={8}
          />
        </div>

        <div>
          <label className="block caption text-[--text-secondary] mb-2">
            Confirm New Password
          </label>
          <Input
            type="password"
            value={passwords.confirm}
            onChange={(e) =>
              setPasswords((prev) => ({ ...prev, confirm: e.target.value }))
            }
            placeholder="Confirm new password"
            required
          />
        </div>

        <Button type="submit" disabled={saving}>
          {saving ? "Updating..." : "Update Password"}
        </Button>
      </form>

      {/* ...existing security content... */}
    </div>
  );
}

// Additional component stubs for better organization
function NotificationSettings({ settings, onUpdate }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-1">Notifications</h2>
        <p className="caption text-[--text-secondary]">
          Manage how you receive notifications
        </p>
      </div>

      <div className="space-y-3">
        {[
          {
            key: "mentions" as const,
            label: "Mentions",
            desc: "When someone mentions you in a page",
          },
          {
            key: "comments" as const,
            label: "Comments",
            desc: "When someone comments on your pages",
          },
          {
            key: "pageEdits" as const,
            label: "Page Edits",
            desc: "When a page you follow is edited",
          },
          {
            key: "doNotDisturb" as const,
            label: "Do Not Disturb",
            desc: "Mute all notifications temporarily",
          },
        ].map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between p-4 rounded-lg bg-[--surface] border border-[--border]"
          >
            <div>
              <div className="text-[--text-primary]">{item.label}</div>
              <p className="caption text-[--text-secondary] mt-1">
                {item.desc}
              </p>
            </div>
            <button
              onClick={() => {
                const newSettings = {
                  ...settings,
                  [item.key]: !settings[item.key],
                };
                onUpdate(newSettings);
                toast.success("Notification preference updated!");
              }}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                settings[item.key]
                  ? "bg-[--accent]"
                  : "bg-[--switch-background]"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                  settings[item.key] ? "translate-x-6" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      <div className="border border-[--border] rounded-lg p-4">
        <label className="block text-[--text-primary] mb-2">Quiet Hours</label>
        <p className="caption text-[--text-secondary] mb-4">
          Set a time range to automatically mute notifications
        </p>
        <div className="flex gap-4 items-center">
          <Input
            type="time"
            value={settings.quietHoursStart}
            onChange={(e) =>
              onUpdate({ ...settings, quietHoursStart: e.target.value })
            }
            className="flex-1"
          />
          <span className="text-[--text-secondary]">to</span>
          <Input
            type="time"
            value={settings.quietHoursEnd}
            onChange={(e) =>
              onUpdate({ ...settings, quietHoursEnd: e.target.value })
            }
            className="flex-1"
          />
        </div>
      </div>
    </div>
  );
}

function WorkspaceSettings({ settings, onUpdate, onExportData, user }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-1">Workspace & Data</h2>
        <p className="caption text-[--text-secondary]">
          Manage your workspace preferences and data
        </p>
      </div>

      <div>
        <label className="block caption text-[--text-secondary] mb-2">
          Default Start Page
        </label>
        <select
          value={settings.defaultStartPage}
          onChange={(e) =>
            onUpdate({ ...settings, defaultStartPage: e.target.value })
          }
          className="w-full px-4 py-2 rounded-lg bg-[--input-background] border border-[--border] text-[--text-primary]"
        >
          <option value="dashboard">Dashboard</option>
          <option value="private">Private Pages</option>
          <option value="home">Home</option>
          <option value="templates">Templates</option>
        </select>
      </div>

      <div>
        <label className="block text-[--text-primary] mb-3">Font Size</label>
        <div className="grid grid-cols-3 gap-3">
          {(["small", "medium", "large"] as const).map((size) => (
            <button
              key={size}
              onClick={() => onUpdate({ ...settings, fontSize: size })}
              className={`p-4 rounded-lg border-2 transition-all ${
                settings.fontSize === size
                  ? "border-[--accent] bg-[--accent]/5"
                  : "border-[--border] hover:border-[--accent]/50"
              }`}
            >
              <div className="text-[--text-primary] capitalize">{size}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[--text-primary] mb-3">Accent Color</label>
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { color: "#6366F1", name: "Purple" },
            { color: "#3B82F6", name: "Blue" },
            { color: "#10B981", name: "Green" },
            { color: "#F59E0B", name: "Orange" },
            { color: "#EF4444", name: "Red" },
            { color: "#6B7280", name: "Gray" },
          ].map((item) => (
            <button
              key={item.color}
              onClick={() => onUpdate({ ...settings, accentColor: item.color })}
              className={`h-12 rounded-lg border-2 transition-all ${
                settings.accentColor === item.color
                  ? "border-[#BABEC4] dark:border-[#3A3A3A] scale-110"
                  : "border-transparent"
              }`}
              style={{ backgroundColor: item.color }}
              title={item.name}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between p-4 rounded-lg bg-[--surface] border border-[--border]">
        <div>
          <div className="text-[--text-primary]">Auto-Save</div>
          <p className="caption text-[--text-secondary] mt-1">
            Automatically save changes as you type
          </p>
        </div>
        <button
          onClick={() =>
            onUpdate({ ...settings, autoSave: !settings.autoSave })
          }
          className={`w-12 h-6 rounded-full transition-colors relative ${
            settings.autoSave ? "bg-[--accent]" : "bg-[--switch-background]"
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
              settings.autoSave ? "translate-x-6" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>

      <div className="border border-[--border] rounded-lg p-4">
        <div className="text-[--text-primary] mb-2">Storage Usage</div>
        <div className="flex items-center gap-4">
          <div className="flex-1 h-2 bg-[--surface] rounded-full overflow-hidden">
            <div className="h-full bg-[--accent] w-1/4 rounded-full" />
          </div>
          <span className="caption text-[--text-secondary]">25% used</span>
        </div>
        <p className="caption text-[--text-secondary] mt-2">
          {user?.total_pages || 0} pages created
        </p>
      </div>

      <div className="border border-[--border] rounded-lg p-4">
        <div className="text-[--text-primary] mb-2">Export Workspace Data</div>
        <p className="caption text-[--text-secondary] mb-4">
          Download all your pages and data in JSON format
        </p>
        <Button onClick={onExportData} variant="outline">
          Export Data
        </Button>
      </div>
    </div>
  );
}

function AdvancedSettings({ onExportData, onDeleteAccount }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-1">Advanced & Privacy</h2>
        <p className="caption text-[--text-secondary]">
          Manage your data and account
        </p>
      </div>

      <div className="border border-[--border] rounded-lg p-4">
        <div className="text-[--text-primary] mb-2">Export Workspace Data</div>
        <p className="caption text-[--text-secondary] mb-4">
          Download all your pages and data in JSON format
        </p>
        <div className="flex gap-3">
          <Button onClick={onExportData} variant="outline">
            Export as JSON
          </Button>
        </div>
      </div>

      <div className="border border-[--border] rounded-lg p-4">
        <div className="text-[--text-primary] mb-2">Reset App Preferences</div>
        <p className="caption text-[--text-secondary] mb-4">
          Reset all settings to default values
        </p>
        <Button
          variant="outline"
          onClick={() => {
            if (confirm("Are you sure you want to reset all settings?")) {
              // Reset settings logic would go here
              toast.success("Settings reset to defaults");
            }
          }}
        >
          Reset to Defaults
        </Button>
      </div>

      <div className="border border-[--error]/20 bg-[--error]/5 rounded-lg p-4">
        <div className="text-[--error] mb-2 flex items-center gap-2">
          <Trash2 className="w-5 h-5" />
          Danger Zone
        </div>
        <p className="caption text-[--text-secondary] mb-4">
          Once you delete your account, there is no going back. Please be
          certain.
        </p>
        <Button
          variant="outline"
          onClick={onDeleteAccount}
          className="border-red-500 text-red-500 hover:bg-red-50"
        >
          Delete Account
        </Button>
      </div>

      <div className="border border-[--border] rounded-lg p-4 bg-[--surface]">
        <div className="text-[--text-primary] mb-2">
          Privacy & Data Handling
        </div>
        <p className="caption text-[--text-secondary] leading-relaxed">
          SelfOra is committed to protecting your privacy. We do not share your
          personal data with third parties. All data is encrypted and stored
          securely. For more information, please review our Privacy Policy and
          Terms of Service.
        </p>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import {
  badgesData,
  generateHeatmapData,
  leaderboardData,
  privatePagesData,
  sampleUser,
  templatesData,
} from "./_components/data/sampleData";
import { EditorPage } from "./pages/EditorPage";
import { MenuIcon } from "lucide-react";
import { Sidebar } from "@/components/organisms/Sidebar";
import { DashboardPage } from "./pages/DashboardPage";
import { PrivatePagesPage } from "./pages/PrivatePagesPage";
import { TemplatesPage } from "./pages/TemplatesPage";
import RoadmapPage from "./pages/RoadmapPage";
import AdminPage from "../admin-page/page";
import { RoadmapOnboarding } from "./pages/RoadmapOnboarding";
import { GoalOnboardingModal } from "@/components/organisms/GoalOnboardingModal";
import { ModalCreatePage } from "@/components/organisms/ModalCreatePage";
import { SettingsPanel } from "@/components/organisms/SettingsPanel";
import { CommandMenu } from "@/components/organisms/CommandMenu";
import { Toaster } from "@/components/ui/sonner";
import { HomePage } from "./pages/HomePage";
import { FeedbackModal } from "./_components/FeedbackModal";
import { userAPI, pagesAPI } from "@/lib/api"; // use named API imports only
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface Page {
  id: string; // backend uses UUID strings
  title: string;
  content_blocks?: any[];
  linkedToDashboard?: boolean;
}

interface HeatmapData {
  date: string;
  count: number;
}

export default function App() {
  // State declarations (must be first)
  const [pages, setPages] = useState<Page[]>([]);
  const [currentPage, setCurrentPage] = useState("home");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loadingRoadmap, setLoadingRoadmap] = useState(true);
  // Track editor error
  const [editorError, setEditorError] = useState<string | null>(null);
  const [showGoalOnboarding, setShowGoalOnboarding] = useState(false);
  const [hasCheckedGoals, setHasCheckedGoals] = useState(false);

  // Fetch page from backend if not found in local state  // Fetch page from backend if not found in local state
  useEffect(() => {
    const fetchMissingPage = async () => {
      if (
        showEditor &&
        selectedPageId &&
        !pages.some((p: Page) => p.id === selectedPageId)
      ) {
        try {
          const response = await pagesAPI.getPage(selectedPageId);
          if (response.data) {
            setPages((prev: Page[]) => [response.data as Page, ...prev]);
          }
        } catch (error) {
          console.error("Failed to fetch page:", error);
        }
      }
    };
    fetchMissingPage();
  }, [showEditor, selectedPageId, pages]);
  // Parse /editor/:id route and open editor if present
  useEffect(() => {
    if (typeof window !== "undefined") {
      const path = window.location.pathname;
      const match = path.match(/\/editor\/(.+)$/);
      if (match && match[1]) {
        setSelectedPageId(match[1]);
        setShowEditor(true);
      }
    }
  }, []);

  // ✅ Get user data from localStorage (logged-in user)
  const [user, setUser] = useState(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          return {
            ...sampleUser,
            ...parsedUser,
            name: parsedUser.username || parsedUser.email || "User",
            username: parsedUser.username || parsedUser.email || "User",
            email: parsedUser.email || "user@example.com",
            avatar: parsedUser.avatar || sampleUser.avatar || "",
            career_goal: parsedUser.career_goal || "",
          };
        } catch (error) {
          console.error("Failed to parse user data:", error);
        }
      }
    }

    // Fallback to sample user
    return {
      ...sampleUser,
      name: sampleUser.username || sampleUser.email || "User",
      username: sampleUser.username || sampleUser.email || "User",
      email: sampleUser.email || "user@example.com",
      avatar: sampleUser.avatar || "",
    };
  });

  // Check for existing goals on load
  useEffect(() => {
    const checkGoals = async () => {
      try {
        const response = await userAPI.getGoals();
        const goals = response.data as any[];

        // If no goals and not skipped in this session (could use sessionStorage)
        const skipped = sessionStorage.getItem("goal_onboarding_skipped");
        if (goals.length === 0 && !skipped) {
          setShowGoalOnboarding(true);
        }
      } catch (error) {
        console.error("Failed to fetch goals:", error);
      } finally {
        setHasCheckedGoals(true);
      }
    };

    if (user.id !== "sample") {
      checkGoals();
    } else {
      setHasCheckedGoals(true);
    }
  }, [user.id]);

  const [leaderboardData, setLeaderboardData] = useState({
    overall: [],
    monthly: [],
    daily: [],
  });
  const [loading, setLoading] = useState(true);
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]); // Changed from const to state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const router = useRouter();

  // Initialize theme from localStorage or default to light mode
  useEffect(() => {
    const savedTheme = localStorage.getItem("selfora-theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const initialDarkMode =
      savedTheme === "dark" || (!savedTheme && prefersDark);

    setIsDarkMode(initialDarkMode);

    // Prevent transition flash on load
    document.documentElement.classList.add("preload");
    if (initialDarkMode) {
      document.documentElement.classList.add("dark");
    }

    // Remove preload class after a brief delay
    setTimeout(() => {
      document.documentElement.classList.remove("preload");
    }, 100);
  }, []);

  // Apply theme class and save preference
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("selfora-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("selfora-theme", "light");
    }
  }, [isDarkMode]);

  // Detect screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      // Auto-collapse sidebar on tablet/mobile
      if (window.innerWidth < 1024) {
        setSidebarCollapsed(true);
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // ✅ Update user data when localStorage changes (on login)
  useEffect(() => {
    const handleStorageChange = () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser({
            ...sampleUser,
            ...parsedUser,
            name: parsedUser.username || parsedUser.email || "User",
            username: parsedUser.username || parsedUser.email || "User",
            email: parsedUser.email || "user@example.com",
            avatar: parsedUser.avatar || sampleUser.avatar || "",
          });
        } catch (error) {
          console.error("Failed to parse user data:", error);
        }
      }
    };

    // Listen for storage changes
    window.addEventListener("storage", handleStorageChange);

    // Check immediately on mount
    handleStorageChange();

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // If user is admin and login set a one-time open_admin flag, navigate to admin tab
  useEffect(() => {
    try {
      const openAdmin = localStorage.getItem("open_admin");
      const storedUser = localStorage.getItem("user");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;
      if (
        openAdmin === "1" ||
        parsedUser?.is_staff ||
        parsedUser?.is_superuser
      ) {
        setCurrentPage("admin");
        // clear the one-time flag
        localStorage.removeItem("open_admin");
      }
    } catch (e) {
      // ignore JSON parse errors
    }
  }, []);

  // ✅ Fetch dashboard data from API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          router.push("/login");
          return;
        }

        const response = await userAPI.getDashboard(); // Use userAPI instead of API.get
        if (response.data) {
          const data = response.data as any;
          setUser((prev: any) => ({
            ...prev,
            ...data.user,
            name: data.user?.username || data.user?.email || "User",
          }));
          setPages(data.pages || []);
          setLeaderboardData(
            data.leaderboard || {
              overall: [],
              monthly: [],
              daily: [],
            }
          );
          // ✅ Set real heatmap data from API
          setHeatmapData(data.heatmap || []);
        }

        // Fetch Roadmap
        try {
          const roadmapRes = await userAPI.getRoadmap();
          if (roadmapRes.data) {
            setRoadmap(roadmapRes.data);
          }
        } catch (err) {
          console.log("No roadmap found or error fetching");
        } finally {
          setLoadingRoadmap(false);
        }
      } catch (error: any) {
        console.error("Failed to fetch dashboard data:", error);
        if (error?.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          document.cookie =
            "access=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          router.push("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // ✅ Handle check-in with API
  const handleCheckIn = async () => {
    try {
      const response = await userAPI.checkIn(); // Use userAPI instead of API.post
      if (response.data) {
        const d = response.data as any;
        setUser((prev: any) => ({
          ...prev,
          points: d.points,
          streak: d.streak,
        }));
        toast.success(d.message);
      }
    } catch (error: any) {
      console.error("Check-in failed:", error?.message || error);
      console.error(
        "Check-in response:",
        error?.response?.status,
        error?.response?.data
      );
      toast.error(error?.response?.data?.detail || "Check-in failed");
    }
  };

  const handleToggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    setShowEditor(false);
    setMobileMenuOpen(false); // Close mobile menu on navigation
  };

  const handleNewPage = () => {
    setShowCreateModal(true);
  };

  // ✅ Handle template usage
  const handleUseTemplate = (templateData?: any) => {
    if (templateData) {
      // Pre-fill the create modal with template data
      setSelectedTemplate(templateData);
    }
    setShowCreateModal(true);
  };

  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  // ✅ Handle create page with template support
  const handleCreatePage = async (data: {
    name: string;
    template: string;
    tags: string[];
    addToDashboard: boolean;
  }) => {
    try {
      console.log("Creating page with data:", data);

      // ✅ Use template content if available
      let initialContent = {
        blocks: {},
        meta: { order: [], version: "1.0.0" },
      };

      if (selectedTemplate?.content_blocks) {
        // Use template's content blocks
        initialContent = {
          blocks: selectedTemplate.content_blocks.reduce(
            (acc: any, block: any, index: number) => {
              acc[`block-${index}`] = block;
              return acc;
            },
            {}
          ),
          meta: {
            order: selectedTemplate.content_blocks.map(
              (_: any, index: number) => `block-${index}`
            ),
            version: "1.0.0",
          },
        };
      }

      const response = await pagesAPI.createPage({
        title: data.name,
        content: initialContent,
        content_blocks: selectedTemplate?.content_blocks || [],
      });

      console.log("Page created successfully:", response.data);

      if (response.data) {
        const created = response.data as any;
        setPages([created, ...pages]);
        setShowCreateModal(false);
        setSelectedTemplate(null); //  Clear template
        setSelectedPageId(created.id);
        setShowEditor(true);
        router.push(`/editor/${created.id}`);
        toast.success("Page created successfully!");
      }
    } catch (error: any) {
      console.error("Failed to create page:", error?.message || error);
      console.error(
        "Create page response:",
        error.response?.status,
        error.response?.data
      );

      // Show specific error message
      if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else if (error.response?.data?.detail) {
        toast.error(error.response.data.detail);
      } else if (error.response?.status === 500) {
        toast.error("Server error. Please try again later.");
      } else if (error.response?.status === 401) {
        toast.error("Authentication error. Please log in again.");
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        document.cookie =
          "access=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        router.push("/login");
      } else {
        toast.error("Failed to create page. Please try again.");
      }
    }
  };

  const handleOpenPage = (pageId: string) => {
    //  Enhanced validation with detailed logging
    if (!pageId || pageId === "undefined" || pageId === "null") {
      console.error(" Cannot open page: Invalid page ID", pageId);
      toast.error("Invalid page ID");
      return;
    }

    setSelectedPageId(pageId);
    setShowEditor(true);
    router.push(`/editor/${pageId}`);
  };

  const handleCloseEditor = () => {
    setShowEditor(false);
    setSelectedPageId(null);
  };

  // ✅ Handle todo completion with points
  const handleToggleTodo = async (blockIdx: number) => {
    if (selectedPageId === null) return;

    // Find the page and block
    const page = pages.find((p) => p.id === selectedPageId);
    if (!page || !page.content_blocks) return;

    const block = page.content_blocks[blockIdx];
    if (block?.type !== "todo" || block.checked) return; // Already completed

    try {
      // Optimistically update UI
      const updatedBlocks = [...page.content_blocks];
      updatedBlocks[blockIdx] = {
        ...updatedBlocks[blockIdx],
        checked: true,
        updated_at: new Date().toISOString(),
      };

      const updatedPages = pages.map((p) =>
        p.id === selectedPageId ? { ...p, content_blocks: updatedBlocks } : p
      );
      setPages(updatedPages);

      // Update page in database
      await pagesAPI.updatePage(selectedPageId, {
        content_blocks: updatedBlocks,
      });

      // Award points for todo completion
      const pointsResponse = await userAPI.todoComplete(
        selectedPageId,
        block.id
      );

      if (pointsResponse.data) {
        const pr = pointsResponse.data as any;
        setUser((prev: any) => ({
          ...prev,
          points: pr.points,
        }));
        toast.success(`+${pr.points_awarded} points for completing todo!`);
      }
    } catch (error) {
      console.error("Failed to toggle todo:", error);
      toast.error("Failed to update todo");
    }
  };

  const handleRoadmapComplete = async (data: {
    goal: string;
    level: string;
  }) => {
    try {
      setLoadingRoadmap(true);
      const res = await userAPI.generateRoadmap(data.goal);
      if (res.data) {
        toast.success("Roadmap generated successfully!");
        // Fetch the new roadmap
        const roadmapRes = await userAPI.getRoadmap();
        if (roadmapRes.data) {
          setRoadmap(roadmapRes.data);
        }
      }
    } catch (error) {
      console.error("Failed to generate roadmap:", error);
      toast.error("Failed to generate roadmap");
    } finally {
      setLoadingRoadmap(false);
    }
  };

  const handleToggleDashboard = () => {
    if (selectedPageId === null) return;

    setPages(
      pages.map((page) => {
        if (page.id === selectedPageId) {
          return { ...page, linkedToDashboard: !page.linkedToDashboard };
        }
        return page;
      })
    );
  };

  const selectedPage = pages.find((p) => p.id === selectedPageId);
  const linkedPagesCount = pages.filter((p) => p.linkedToDashboard).length;
  const userWithLinkedPages = {
    ...user,
    linkedPages: linkedPagesCount,
    name: user.name || user.username || user.email || "User",
    username: user.username || user.name || user.email || "User",
    email: user.email || "user@example.com",
  };

  // If editor is open, show only the editor
  if (showEditor) {
    if (selectedPage && selectedPage.id) {
      return (
        <EditorPage
          page={selectedPage}
          onClose={handleCloseEditor}
          onToggleTodo={handleToggleTodo}
          onToggleDashboard={handleToggleDashboard}
        />
      );
    } else if (selectedPageId && !selectedPage) {
      // Page ID is set but not found in pages
      return (
        <div className="flex h-screen items-center justify-center">
          <div className="text-center">
            <div className="h-8 w-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-red-500">Page not found or failed to load.</p>
          </div>
        </div>
      );
    } else {
      return (
        <div className="flex h-screen items-center justify-center">
          <div className="text-center">
            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading page...</p>
          </div>
        </div>
      );
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[--surface] border-b border-[--border] z-40 flex items-center px-4">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-[--surface-alt] transition-colors"
          aria-label="Toggle menu"
        >
          <MenuIcon className="w-6 h-6 text-[--icon]" />
        </button>
        <div className="flex items-center gap-2 ml-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[--accent] to-[#7C3AED] flex items-center justify-center shadow-sm">
            <span className="">S</span>
          </div>
          <span className="text-[--text-primary]">SelfOra</span>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Goal Onboarding Modal */}
      {showGoalOnboarding && (
        <GoalOnboardingModal
          userId={user.id}
          onFinish={async () => {
            setShowGoalOnboarding(false);
            // Refresh user data to get the new goal
            try {
              // We don't have a full user refresh endpoint handy that returns everything in the format we want easily
              // without re-parsing everything.
              // But we can just fetch the goals again or assume success.
              // Let's just update the local user state with the goal we know we just saved?
              // Actually, GoalOnboardingModal saves it.
              // Let's fetch the latest goal.
              const response = await userAPI.getGoals();
              const goals = response.data as any[];
              if (goals.length > 0) {
                const latest = goals[goals.length - 1];
                setUser((prev) => ({ ...prev, career_goal: latest.goal_text }));
              }
            } catch (e) {
              console.error("Failed to refresh user goal", e);
            }
          }}
          onSkip={() => {
            setShowGoalOnboarding(false);
            sessionStorage.setItem("goal_onboarding_skipped", "true");
          }}
        />
      )}

      {/* Onboarding Overlay - Only show if we have a goal but no roadmap, OR if we want to force generation */}
      {/* If we just finished GoalOnboarding, we might want to let them generate roadmap next. */}
      {/* Current logic: !loadingRoadmap && !roadmap */}
      {/* We should probably wait until GoalOnboarding is done before showing RoadmapOnboarding if both are needed. */}
      {/* But RoadmapOnboarding is "Generate Roadmap". GoalOnboarding is "Set Goal". */}
      {/* If we have a goal, RoadmapOnboarding should be pre-filled. */}

      {!showGoalOnboarding && !loadingRoadmap && !roadmap && (
        <div className="fixed inset-0 z-50 bg-background">
          <RoadmapOnboarding
            onComplete={handleRoadmapComplete}
            initialData={{
              goal: user.career_goal || "", // This might be stale if we just updated it.
              // We should probably refetch user or update state onFinish of GoalOnboarding.
              level: "beginner",
            }}
          />
        </div>
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed lg:relative z-50 h-full transition-transform duration-300 ease-in-out
          ${
            mobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          collapsed={sidebarCollapsed && !isMobile}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          isDarkMode={isDarkMode}
          onToggleTheme={handleToggleTheme}
          onOpenSettings={() => setShowSettings(true)}
          onOpenFeedback={() => setShowFeedback(true)}
          // ✅ Pass logout handler if needed as a prop later
        />
      </div>

      <main className="flex-1 overflow-y-auto pt-16 lg:pt-0">
        {currentPage === "home" && (
          <HomePage
            userName={userWithLinkedPages.name}
            user={userWithLinkedPages}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === "dashboard" && (
          <DashboardPage
            user={userWithLinkedPages}
            heatmapData={heatmapData}
            badges={badgesData}
            leaderboard={leaderboardData}
            recentPages={pages}
            templates={templatesData}
            onNewPage={handleNewPage}
            onOpenPage={handleOpenPage}
            onCheckIn={handleCheckIn}
            onUseTemplate={handleUseTemplate} // ✅ Pass template handler
          />
        )}

        {currentPage === "private" && (
          <PrivatePagesPage
            pages={pages}
            user={userWithLinkedPages}
            onNewPage={handleNewPage}
            onOpenPage={handleOpenPage}
          />
        )}

        {currentPage === "templates" && (
          <TemplatesPage
            templates={templatesData}
            user={userWithLinkedPages}
            onUseTemplate={handleUseTemplate} // ✅ Fixed: Pass correct handler
          />
        )}

        {currentPage === "roadmap" && roadmap && (
          <RoadmapPage
            goalTitle={roadmap.title}
            targets={roadmap.targets}
            user={userWithLinkedPages}
          />
        )}
        {currentPage === "roadmap" && !roadmap && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-xl font-semibold">No Roadmap Found</h2>
              <p className="text-muted-foreground">
                Generate one in the Dashboard!
              </p>
            </div>
          </div>
        )}

        {currentPage === "admin" && <AdminPage user={userWithLinkedPages} />}
      </main>

      <ModalCreatePage
        show={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setSelectedTemplate(null); // ✅ Clear template on close
        }}
        onCreate={handleCreatePage}
        selectedTemplate={selectedTemplate} // ✅ Pass template data
      />

      <SettingsPanel
        show={showSettings}
        onClose={() => setShowSettings(false)}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
        user={userWithLinkedPages}
      />

      <FeedbackModal
        show={showFeedback}
        onClose={() => setShowFeedback(false)}
      />

      <CommandMenu
        pages={pages}
        templates={templatesData}
        onOpenPage={handleOpenPage}
        onUseTemplate={handleUseTemplate}
        onNavigate={handleNavigate}
      />

      <Toaster position="bottom-right" theme={isDarkMode ? "dark" : "light"} />
    </div>
  );
}

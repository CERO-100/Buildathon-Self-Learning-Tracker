"use client";

import { Button } from "@/components/ui/button";
import { LayoutDashboardIcon, SparklesIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { pagesAPI } from "@/lib/api";

interface Quote {
  id: string;
  text: string;
  author: string;
  category: string;
}

interface HomePageProps {
  userName: string;
  user?: any; // Add user prop for real data
  onNavigate: (page: string) => void;
}

const defaultQuotes = [
  {
    text: "Your only limit is you",
    gradient: "linear-gradient(135deg, #FFD166 0%, #FF7AB6 100%)",
  },
  {
    text: "Dream big. Work hard. Stay focused.",
    gradient: "linear-gradient(135deg, #6B5CF6 0%, #1FA2FF 100%)",
  },
  {
    text: "Small progress is still progress",
    gradient: "linear-gradient(135deg, #1FA2FF 0%, #6B5CF6 100%)",
  },
  {
    text: "Believe in your infinite potential",
    gradient: "linear-gradient(135deg, #FF7AB6 0%, #FFD166 100%)",
  },
  {
    text: "Success is the sum of small efforts repeated day in and day out.",
    gradient: "linear-gradient(135deg, #43E97B 0%, #38F9D7 100%)",
  },
  {
    text: "Push yourself, because no one else is going to do it for you.",
    gradient: "linear-gradient(135deg, #F7971E 0%, #FFD200 100%)",
  },
  {
    text: "Great things never come from comfort zones.",
    gradient: "linear-gradient(135deg, #F953C6 0%, #B91D73 100%)",
  },
  {
    text: "Don’t watch the clock; do what it does. Keep going.",
    gradient: "linear-gradient(135deg, #FC5C7D 0%, #6A82FB 100%)",
  },
];

export const HomePage = ({ userName, user, onNavigate }: HomePageProps) => {
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 18
      ? "Good afternoon"
      : "Good evening";
  const [currentQuote, setCurrentQuote] = useState(0);
  const [quotes, setQuotes] = useState(defaultQuotes);

  // Fetch quotes from API and combine with defaults
  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        const response = await pagesAPI.getQuotes();
        if (
          response.data &&
          Array.isArray(response.data) &&
          response.data.length > 0
        ) {
          // Transform API quotes to expected format with gradients
          const apiQuotes = response.data.map(
            (quote: Quote, index: number) => ({
              text: `"${quote.text}" - ${quote.author}`,
              gradient: defaultQuotes[index % defaultQuotes.length].gradient,
            })
          );
          // Combine API quotes with defaults
          setQuotes([...apiQuotes, ...defaultQuotes]);
        } else {
          // Use defaults if no API quotes
          setQuotes(defaultQuotes);
        }
      } catch (error) {
        console.error("Failed to fetch quotes:", error);
        // Use defaults on error
        setQuotes(defaultQuotes);
      }
    };

    fetchQuotes();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % quotes.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [quotes.length]);

  return (
    <div className="flex-1 flex items-center justify-center p-4 md:p-6 overflow-y-auto">
      <div className="max-w-3xl w-full text-center space-y-6 md:space-y-8 py-4 md:py-8">
        <div className="space-y-3 md:space-y-4">
          <div className="flex items-center justify-center gap-2 text-[--color-accent]">
            <SparklesIcon />
            <span className="caption">Welcome to SelfOra</span>
          </div>

          <h1 className="!text-[32px] md:!text-[48px] !leading-tight px-4">
            {greeting}, {userName || "User"}
          </h1>

          <p className="text-[--color-text-muted] max-w-lg mx-auto px-4">
            Track your progress, build consistency, and achieve your goals with
            a minimal, focused workspace.
          </p>
        </div>

        {/* Motivational Quote - Poppy Section */}
        <div className="relative group my-8 md:my-12">
          <div
            className="absolute inset-0 rounded-2xl opacity-20 blur-xl transition-opacity duration-500 group-hover:opacity-30"
            style={{ background: quotes[currentQuote].gradient }}
          />
          <div
            className="relative p-6 md:p-12 rounded-2xl border-2 border-transparent transition-all duration-500"
            style={{
              background: `${quotes[currentQuote].gradient}`,
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
            }}
          >
            <div className="space-y-3 md:space-y-4">
              <div className="text-[24px] md:text-[42px] font-bold leading-tight text-white drop-shadow-lg">
                {quotes[currentQuote].text}
              </div>
              <div className="flex justify-center gap-2 pt-4">
                {quotes.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentQuote(index)}
                    className="w-2 h-2 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor:
                        currentQuote === index
                          ? "white"
                          : "rgba(255, 255, 255, 0.4)",
                      transform:
                        currentQuote === index ? "scale(1.2)" : "scale(1)",
                    }}
                    aria-label={`Quote ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 px-4">
          <Button
            variant="default"
            size="lg"
            onClick={() => onNavigate("dashboard")}
          >
            <LayoutDashboardIcon className="!text-white" />
            <span className="hidden sm:inline">Go to Dashboard</span>
            <span className="sm:hidden">Dashboard</span>
          </Button>
        </div>

        {/* Stats preview - Use real database data */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 max-w-md mx-auto pt-6 md:pt-8 px-4">
          <div className="p-3 md:p-4 rounded-[--radius] bg-[--color-card] border border-[--color-border] hover:border-[--color-accent] transition-colors">
            <p className="caption text-[--color-text-muted] mb-1">Points</p>
            <p className="text-sm md:text-base">{user?.points || 0}</p>
          </div>
          <div className="p-3 md:p-4 rounded-[--radius] bg-[--color-card] border border-[--color-border] hover:border-[--color-accent] transition-colors">
            <p className="caption text-[--color-text-muted] mb-1">Streak</p>
            <p className="text-sm md:text-base">{user?.streak || 0} days</p>
          </div>
          <div className="p-3 md:p-4 rounded-[--radius] bg-[--color-card] border border-[--color-border] hover:border-[--color-accent] transition-colors">
            <p className="caption text-[--color-text-muted] mb-1">Pages</p>
            <p className="text-sm md:text-base">{user?.total_pages || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  Search,
  Brain,
  Newspaper,
  TrendingUp,
  Activity,
  ExternalLink,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

type Article = {
  id: number;
  research_title: string;
  summary: string;
  main_topic: string;
  sentiment: string;
  business_insight: string;
  source_url: string;
  author: string;
  category: string;
};

type SentimentData = {
  name: string;
  value: number;
};

const COLORS = [
  "#22c55e",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#a855f7",
  "#14b8a6",
];

const cardClass =
  "rounded-3xl border border-zinc-800/80 bg-zinc-900/80 backdrop-blur-sm shadow-lg shadow-black/20 transition-all duration-200";

const inputClass =
  "w-full rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white outline-none transition-all duration-200 placeholder:text-zinc-500 focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700";

function normalizeSentiment(value?: string) {
  return value?.trim().toLowerCase() || "unknown";
}

function formatSentiment(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState("");
  const [selectedSentiment, setSelectedSentiment] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchArticles = useCallback(async () => {
    try {
      setError("");

      const { data, error } = await supabase
        .from("ai_research_reports")
        .select("*")
        .order("id", { ascending: false });

      if (error) {
        throw error;
      }

      setArticles(data || []);
    } catch (err) {
      console.error(err);
      setError("Unable to load analytics data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles();

    const interval = setInterval(() => {
      fetchArticles();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchArticles]);

  const analytics = useMemo(() => {
    const sentimentMap: Record<string, number> = {};

    let positiveCount = 0;
    let neutralCount = 0;

    articles.forEach((article) => {
      const normalized = normalizeSentiment(article.sentiment);

      if (normalized === "positive") {
        positiveCount++;
      }

      if (normalized === "neutral") {
        neutralCount++;
      }

      const formatted = formatSentiment(normalized);

      sentimentMap[formatted] =
        (sentimentMap[formatted] || 0) + 1;
    });

    const sentimentData: SentimentData[] = Object.entries(
      sentimentMap
    )
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value);

    const topSentiment =
      sentimentData.length > 0
        ? sentimentData[0].name
        : "Unknown";

    return {
      positiveCount,
      neutralCount,
      sentimentData,
      topSentiment,
    };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const normalizedSentiment = normalizeSentiment(
        article.sentiment
      );

      const matchesSearch =
        article.research_title
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        article.summary
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        article.main_topic
          ?.toLowerCase()
          .includes(search.toLowerCase());

      const matchesSentiment =
        selectedSentiment === "all" ||
        normalizedSentiment === selectedSentiment;

      return matchesSearch && matchesSentiment;
    });
  }, [articles, search, selectedSentiment]);

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* HEADER */}
        <header className="sticky top-0 z-40 mb-8 border-b border-zinc-900/80 bg-zinc-950/80 backdrop-blur-xl">
          <div className="flex flex-col gap-6 py-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs font-medium text-zinc-300">
                <Activity className="h-3.5 w-3.5 text-emerald-400" />
                Live AI Intelligence Dashboard
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-white">
                AI Research Analytics
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
                Monitor AI research trends, sentiment insights,
                and strategic intelligence in real time.
              </p>
            </div>

            {/* FILTERS */}
            <div className="flex w-full flex-col gap-4 lg:w-auto lg:flex-row">
              <div className="group flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 transition-all duration-200 focus-within:border-zinc-700 focus-within:ring-1 focus-within:ring-zinc-700 lg:w-[340px]">
                <Search className="h-4 w-4 text-zinc-500 transition-colors group-focus-within:text-zinc-300" />

                <input
                  type="text"
                  placeholder="Search reports, topics, insights..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
                />
              </div>

              <select
                value={selectedSentiment}
                onChange={(e) =>
                  setSelectedSentiment(e.target.value)
                }
                className={`${inputClass} lg:w-[220px]`}
              >
                <option value="all">All Sentiments</option>

                {analytics.sentimentData.map((item) => (
                  <option
                    key={item.name}
                    value={item.name.toLowerCase()}
                  >
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* ERROR STATE */}
        {error && (
          <div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* KPI CARDS */}
        <section className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div
            className={`${cardClass} p-6 hover:border-zinc-700`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-zinc-400">
                  Total Reports
                </p>

                <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                  {loading ? "—" : articles.length}
                </h2>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3">
                <Newspaper className="h-5 w-5 text-zinc-300" />
              </div>
            </div>
          </div>

          <div
            className={`${cardClass} p-6 hover:border-zinc-700`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-zinc-400">
                  Positive Sentiment
                </p>

                <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                  {loading
                    ? "—"
                    : analytics.positiveCount}
                </h2>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3">
                <TrendingUp className="h-5 w-5 text-emerald-400" />
              </div>
            </div>
          </div>

          <div
            className={`${cardClass} p-6 hover:border-zinc-700`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-zinc-400">
                  Neutral Sentiment
                </p>

                <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                  {loading
                    ? "—"
                    : analytics.neutralCount}
                </h2>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3">
                <Brain className="h-5 w-5 text-blue-400" />
              </div>
            </div>
          </div>
        </section>

        {/* ANALYTICS */}
        <section className="mb-10 grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_0.8fr]">
          {/* DONUT CHART */}
          <div className={`${cardClass} p-6`}>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Sentiment Analytics
                </h2>

                <p className="mt-1 text-sm text-zinc-400">
                  AI research sentiment distribution across
                  reports
                </p>
              </div>
            </div>

            <div className="h-[360px]">
              {loading ? (
                <div className="flex h-full items-center justify-center">
                  <div className="h-12 w-12 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.sentimentData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={75}
                      outerRadius={110}
                      paddingAngle={3}
                      strokeWidth={0}
                      label={false}
                    >
                      {analytics.sentimentData.map(
                        (entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={
                              COLORS[
                                index % COLORS.length
                              ]
                            }
                          />
                        )
                      )}
                    </Pie>

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#18181b",
                        border: "1px solid #27272a",
                        borderRadius: "16px",
                        color: "#ffffff",
                      }}
                    />

                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      wrapperStyle={{
                        paddingTop: "24px",
                        color: "#a1a1aa",
                        fontSize: "14px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* INSIGHTS */}
          <div className={`${cardClass} p-6`}>
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-white">
                Platform Insights
              </h2>

              <p className="mt-1 text-sm text-zinc-400">
                Executive overview of current analytics
              </p>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5">
                <p className="text-sm text-zinc-400">
                  Dominant Sentiment
                </p>

                <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                  {loading
                    ? "Loading..."
                    : analytics.topSentiment}
                </h3>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5">
                <p className="text-sm text-zinc-400">
                  Filtered Reports
                </p>

                <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                  {filteredArticles.length}
                </h3>
              </div>

              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">
                <p className="text-sm text-emerald-300">
                  Dashboard Status
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-400" />

                  <span className="text-sm font-medium text-emerald-200">
                    Live Data Connected
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ARTICLES */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                Research Reports
              </h2>

              <p className="mt-1 text-sm text-zinc-400">
                Curated AI intelligence and analytics
              </p>
            </div>

            <div className="text-sm text-zinc-500">
              {filteredArticles.length} results
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className={`${cardClass} animate-pulse p-6`}
                >
                  <div className="mb-4 h-4 w-32 rounded bg-zinc-800" />

                  <div className="mb-6 h-8 w-4/5 rounded bg-zinc-800" />

                  <div className="space-y-3">
                    <div className="h-4 rounded bg-zinc-800" />
                    <div className="h-4 rounded bg-zinc-800" />
                    <div className="h-4 w-5/6 rounded bg-zinc-800" />
                  </div>

                  <div className="mt-6 flex gap-3">
                    <div className="h-8 w-24 rounded-full bg-zinc-800" />
                    <div className="h-8 w-24 rounded-full bg-zinc-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredArticles.length === 0 ? (
            <div
              className={`${cardClass} flex min-h-[220px] items-center justify-center p-10 text-center`}
            >
              <div>
                <h3 className="text-lg font-semibold">
                  No reports found
                </h3>

                <p className="mt-2 text-sm text-zinc-400">
                  Try adjusting your search or sentiment
                  filters.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className={`${cardClass} group p-6 hover:-translate-y-0.5 hover:border-zinc-700`}
                >
                  <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-zinc-500">
                    <span>{article.author}</span>

                    <span>•</span>

                    <span>{article.category}</span>
                  </div>

                  <h3 className="text-2xl font-semibold leading-tight tracking-tight text-white">
                    {article.research_title}
                  </h3>

                  <p className="mt-5 line-clamp-4 whitespace-pre-line text-sm leading-7 text-zinc-300">
                    {article.summary}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <span className="rounded-full border border-zinc-700 bg-zinc-950/80 px-3 py-1 text-xs font-medium text-zinc-300">
                      {formatSentiment(
                        normalizeSentiment(
                          article.sentiment
                        )
                      )}
                    </span>

                    <span className="rounded-full border border-zinc-700 bg-zinc-950/80 px-3 py-1 text-xs font-medium text-zinc-300">
                      {article.main_topic}
                    </span>
                  </div>

                  <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5">
                    <h4 className="text-sm font-semibold text-white">
                      Business Insight
                    </h4>

                    <p className="mt-3 text-sm leading-7 text-zinc-400">
                      {article.business_insight}
                    </p>
                  </div>

                  <a
                    href={article.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-blue-400 transition-colors duration-200 hover:text-blue-300"
                  >
                    Read Source
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  Search,
  Brain,
  Newspaper,
  TrendingUp,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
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

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchArticles();
  }, []);

  async function fetchArticles() {
    const { data, error } = await supabase
      .from("ai_research_reports")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setArticles(data);
    }
  }

  const filteredArticles = useMemo(() => {
    return articles.filter((article) =>
      article.research_title
        ?.toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [articles, search]);

  const positiveCount = articles.filter(
    (a) => a.sentiment?.toLowerCase() === "positive"
  ).length;

  const neutralCount = articles.filter(
    (a) => a.sentiment?.toLowerCase() === "neutral"
  ).length;
  const sentimentData = [
  {
    name: "Positive",
    value: positiveCount,
  },
  {
    name: "Neutral",
    value: neutralCount,
  },
  {
    name: "Negative",
    value: articles.filter(
      (a) => a.sentiment?.toLowerCase() === "negative"
    ).length,
  },
];
useEffect(() => {
  fetchArticles();

  const interval = setInterval(() => {
    fetchArticles();
  }, 30000);

  return () => clearInterval(interval);
}, []);
  return (
    <main className="min-h-screen bg-black text-white p-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold">
            AI Research Dashboard
          </h1>

          <p className="text-gray-400 mt-2">
            AI-powered analytics platform
          </p>
        </div>

        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 w-[320px]">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search articles..."
            className="bg-transparent outline-none w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-400">Total Reports</h2>
            <Newspaper />
          </div>

          <p className="text-4xl font-bold mt-4">
            {articles.length}
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-400">Positive Sentiment</h2>
            <TrendingUp />
          </div>

          <p className="text-4xl font-bold mt-4">
            {positiveCount}
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-400">Neutral Sentiment</h2>
            <Brain />
          </div>

          <p className="text-4xl font-bold mt-4">
            {neutralCount}
          </p>
        </div>
      </div>
      {/* ANALYTICS */}
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
    <h2 className="text-2xl font-bold mb-6">
      Sentiment Analytics
    </h2>

    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={sentimentData}
            dataKey="value"
            nameKey="name"
            outerRadius={100}
            label
          >
            <Cell fill="#22c55e" />
            <Cell fill="#3b82f6" />
            <Cell fill="#ef4444" />
          </Pie>

          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>

  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
    <h2 className="text-2xl font-bold mb-6">
      Platform Insights
    </h2>

    <div className="space-y-5">
      <div>
        <p className="text-gray-400 text-sm">
          Most Common Sentiment
        </p>

        <p className="text-2xl font-bold mt-1">
          Neutral
        </p>
      </div>

      <div>
        <p className="text-gray-400 text-sm">
          Total AI Reports
        </p>

        <p className="text-2xl font-bold mt-1">
          {articles.length}
        </p>
      </div>

      <div>
        <p className="text-gray-400 text-sm">
          Dashboard Status
        </p>

        <p className="text-green-400 font-semibold mt-1">
          Live Data Connected
        </p>
      </div>
    </div>
  </div>
</div>

      {/* ARTICLES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredArticles.map((article) => (
          <div
            key={article.id}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6"
          >
            <div className="flex items-center gap-2 mb-3 text-sm text-gray-400">
              <span>{article.author}</span>
              <span>•</span>
              <span>{article.category}</span>
            </div>

            <h2 className="text-2xl font-bold mb-4">
              {article.research_title}
            </h2>

            <p className="text-gray-300 whitespace-pre-line leading-7">
              {article.summary}
            </p>

            <div className="flex gap-3 mt-5 flex-wrap">
              <span className="px-3 py-1 rounded-full border border-zinc-700 text-sm">
                {article.sentiment}
              </span>

              <span className="px-3 py-1 rounded-full border border-zinc-700 text-sm">
                {article.main_topic}
              </span>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold mb-2">
                Business Insight
              </h3>

              <p className="text-gray-400">
                {article.business_insight}
              </p>
            </div>

            <a
              href={article.source_url}
              target="_blank"
              className="inline-block mt-6 text-blue-400 hover:underline"
            >
              Read Source →
            </a>
          </div>
        ))}
      </div>
    </main>
  );
}
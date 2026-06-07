/* eslint-disable react-hooks/purity */
"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  Bot,
  Send,
  Sparkles,
  Leaf,
  Loader2,
  User,
  ChevronRight,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  insights?: string[];
  suggestions?: string[];
  timestamp: number;
}

const SUGGESTED_PROMPTS = [
  { icon: "📦", text: "sản phẩm PROD-RICE-001" },
  { icon: "🏆", text: "chất lượng sản phẩm" },
  { icon: "💳", text: "giao dịch gần đây" },
  { icon: "🔗", text: "chuỗi cung ứng" },
  { icon: "🔐", text: "bảo mật" },
  { icon: "📋", text: "help" },
];

export function AIAgent() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Xin chào! 👋 Tôi là **Trợ Lý AI AgriChain** - chuyên phân tích dữ liệu chuỗi cung ứng nông sản trên blockchain.\n\nTôi có thể giúp bạn:\n- 🔍 Tra cứu thông tin sản phẩm\n- 📊 Phân tích chất lượng\n- 💳 Kiểm tra giao dịch\n- 🔗 Đánh giá chuỗi cung ứng\n- 🔐 Giải thích về bảo mật blockchain\n\nHãy thử một trong các gợi ý bên dưới hoặc đặt câu hỏi của bạn!",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = {
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
      });

      if (!res.ok) throw new Error("API error");

      const data = await res.json();

      const assistantMsg: Message = {
        role: "assistant",
        content: data.answer,
        insights: data.insights,
        suggestions: data.suggestions,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Xin lỗi, có lỗi xảy ra khi xử lý yêu cầu. Vui lòng thử lại.",
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleSuggestionClick = (text: string) => {
    sendMessage(text);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-white/6">
        <div className="flex items-center justify-center shadow-lg size-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-500/20">
          <Bot className="text-white size-5" />
        </div>
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            Trợ Lý AI AgriChain
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-400 border border-emerald-500/20">
              <Sparkles className="size-3" />
              AI
            </span>
          </h2>
          <p className="text-xs text-zinc-500">
            Phân tích chuỗi cung ứng nông sản trên blockchain
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 py-4 space-y-4 overflow-y-auto">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "flex gap-3",
              msg.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            {msg.role === "assistant" && (
              <div className="flex items-center justify-center border rounded-lg size-8 shrink-0 bg-emerald-500/10 border-emerald-500/20">
                <Bot className="size-4 text-emerald-400" />
              </div>
            )}

            <div
              className={cn(
                "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                msg.role === "user"
                  ? "bg-emerald-500/10 border border-emerald-500/20 text-zinc-200"
                  : "bg-zinc-800/50 border border-white/5 text-zinc-200"
              )}
            >
              {/* Render markdown-like content */}
              <div className="prose prose-sm prose-invert max-w-none [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-emerald-400 [&_h2]:mb-2 [&_strong]:text-white [&_code]:bg-zinc-700/50 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs">
                {msg.content.split("\n").map((line, j) => {
                  if (line.startsWith("## ")) {
                    return (
                      <h2 key={j} className="mt-3 mb-2 text-base font-bold text-emerald-400 first:mt-0">
                        {line.replace("## ", "")}
                      </h2>
                    );
                  }
                  if (line.startsWith("- ")) {
                    return (
                      <div key={j} className="flex items-start gap-2 ml-1 text-zinc-300">
                        <ChevronRight className="mt-1 size-3 shrink-0 text-emerald-500" />
                        <span>{line.replace("- ", "")}</span>
                      </div>
                    );
                  }
                  if (line.startsWith("**") && line.includes(":**")) {
                    return (
                      <p key={j} className="my-1 text-zinc-300">
                        {line}
                      </p>
                    );
                  }
                  if (line.trim() === "") return <div key={j} className="h-2" />;
                  return (
                    <p key={j} className="my-1 text-zinc-300">
                      {line}
                    </p>
                  );
                })}
              </div>

              {/* Insights */}
              {msg.insights && msg.insights.length > 0 && (
                <div className="pt-3 mt-3 border-t border-white/5">
                  <p className="mb-2 text-xs font-medium text-emerald-400">
                    🔍 Phân tích chi tiết
                  </p>
                  <div className="space-y-1.5">
                    {msg.insights.map((insight, j) => (
                      <div
                        key={j}
                        className="flex items-start gap-2 text-xs text-zinc-400"
                      >
                        <span className="mt-0.5 shrink-0">•</span>
                        <span>{insight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {msg.suggestions && msg.suggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {msg.suggestions.map((s, j) => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => handleSuggestionClick(s)}
                      className="inline-flex items-center gap-1 px-3 py-1 text-xs transition border rounded-full bg-zinc-700/50 text-zinc-300 hover:bg-zinc-600/50 hover:text-white border-white/5"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {msg.role === "user" && (
              <div className="flex items-center justify-center border rounded-lg size-8 shrink-0 bg-zinc-700/50 border-white/5">
                <User className="size-4 text-zinc-400" />
              </div>
            )}
          </div>
        ))}

        {/* Loading indicator */}
        {loading && (
          <div className="flex gap-3">
            <div className="flex items-center justify-center border rounded-lg size-8 shrink-0 bg-emerald-500/10 border-emerald-500/20">
              <Bot className="size-4 text-emerald-400" />
            </div>
            <div className="flex items-center gap-2 px-4 py-3 border rounded-2xl bg-zinc-800/50 border-white/5">
              <Loader2 className="size-4 animate-spin text-emerald-400" />
              <span className="text-sm text-zinc-500">Đang phân tích...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts (when few messages) */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 pb-3">
          {SUGGESTED_PROMPTS.map((prompt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSuggestionClick(prompt.text)}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800/50 border border-white/5 px-3 py-1.5 text-xs text-zinc-400 hover:bg-zinc-700/50 hover:text-white transition"
            >
              <span>{prompt.icon}</span>
              {prompt.text}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex gap-2 pt-3 border-t border-white/6"
      >
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi về sản phẩm, chất lượng, giao dịch..."
            className="w-full px-4 py-3 pr-10 text-sm transition border rounded-xl bg-zinc-800/50 border-white/10 text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20"
            disabled={loading}
          />
          <Leaf className="absolute -translate-y-1/2 right-3 top-1/2 size-4 text-zinc-600" />
        </div>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex items-center justify-center transition border size-11 shrink-0 rounded-xl bg-emerald-500/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
        </button>
      </form>
    </div>
  );
}

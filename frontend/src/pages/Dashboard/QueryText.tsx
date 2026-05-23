import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import BackNextButtons from "../../components/common/BackNextButtons";
import { apiQueryText, QueryResponse } from "../../api/assistant.api";
import QueryResult from "../../components/assistant/QueryResult";

const fade = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

export default function QueryText() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [data, setData] = useState<QueryResponse | null>(null);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    return {
      chars: trimmed.length,
      words: trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0,
      ready: trimmed.length >= 3,
    };
  }, [text]);

  const onSubmit = async () => {
    setErr(null);
    setData(null);

    if (!stats.ready) {
      setErr("Enter at least 3 characters.");
      return;
    }

    try {
      setLoading(true);
      const res = await apiQueryText(text.trim());
      setData(res);
    } catch (e: any) {
      const msg =
        e?.response?.data?.detail || e?.message || "Query failed. Try again.";
      setErr(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      variants={fade}
      initial="hidden"
      animate="show"
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* TOP HEADER */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            Query Text
          </h1>
          <p className="mt-2 text-white/70">
            Enter a query → model predicts subject → fetches top 10 research
            papers with links.
          </p>
        </div>

        {/* Back/Next buttons */}
        <div className="hidden sm:block">
          <BackNextButtons />
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-4">
        {/* LEFT: INPUT */}
        <div className="glass rounded-[32px] p-6 md:p-7 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#28623a]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-28 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-lg font-extrabold">Input</div>
                <div className="text-sm text-white/60">
                  Best results when you paste a detailed abstract / question.
                </div>
              </div>

              <div className="hidden md:flex items-center gap-2">
                <span className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                  Model + Multi-source
                </span>
              </div>
            </div>

            <div className="mt-5">
              <textarea
                className="input min-h-[180px] md:min-h-[220px]"
                placeholder="Example: quantum computing for healthcare..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            {/* INPUT STATS */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="glass-soft rounded-2xl p-3 border border-white/10">
                <div className="text-xs text-white/60">Characters</div>
                <div className="text-lg font-extrabold">{stats.chars}</div>
              </div>
              <div className="glass-soft rounded-2xl p-3 border border-white/10">
                <div className="text-xs text-white/60">Words</div>
                <div className="text-lg font-extrabold">{stats.words}</div>
              </div>
              <div className="glass-soft rounded-2xl p-3 border border-white/10">
                <div className="text-xs text-white/60">Status</div>
                <div
                  className={`text-lg font-extrabold ${
                    stats.ready ? "text-emerald-200" : "text-white/70"
                  }`}
                >
                  {stats.ready ? "Ready" : "Min 3"}
                </div>
              </div>
            </div>

            {/* ERROR */}
            {err && (
              <div className="mt-4 glass-soft border border-red-400/25 text-red-200 rounded-2xl p-3 text-sm">
                {err}
              </div>
            )}

            {/* ACTIONS */}
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <button
                className="btn-primary flex-1"
                onClick={onSubmit}
                disabled={loading}
              >
                {loading ? "Searching papers..." : "Run Query"}
              </button>

              <button
                className="btn-secondary"
                onClick={() => {
                  setText("");
                  setErr(null);
                  setData(null);
                }}
                disabled={loading}
              >
                Clear
              </button>
            </div>

            {/* MOBILE BACK/NEXT */}
            <div className="sm:hidden mt-4 flex justify-end">
              <BackNextButtons />
            </div>
          </div>
        </div>

        {/* RIGHT: TIPS / PROCESS */}
        <div className="glass-soft rounded-[32px] p-6 md:p-7 border border-white/10">
          <div className="text-lg font-extrabold">How it works</div>
          <p className="mt-2 text-white/65 text-sm leading-relaxed">
            Your backend runs a full pipeline and stores results in MongoDB.
          </p>

          <div className="mt-5 space-y-3">
            <div className="glass-soft rounded-2xl p-4 border border-white/10">
              <div className="font-semibold">1) Vectorize</div>
              <p className="text-sm text-white/65 mt-1">
                Converts your text to model-ready numeric form.
              </p>
            </div>
            <div className="glass-soft rounded-2xl p-4 border border-white/10">
              <div className="font-semibold">2) Predict Subject</div>
              <p className="text-sm text-white/65 mt-1">
                Top label + confidence, plus top-k predictions.
              </p>
            </div>
            <div className="glass-soft rounded-2xl p-4 border border-white/10">
              <div className="font-semibold">3) Fetch Papers</div>
              <p className="text-sm text-white/65 mt-1">
                Aggregates 4 sources and returns the best unique 10 papers.
              </p>
            </div>
          </div>

          <div className="mt-6 text-xs text-white/55">
            Tip: Use specific keywords like “dataset”, “survey”, “methods” for
            better results.
          </div>
        </div>
      </div>

      {/* RESULT */}
      {loading && (
        <div className="glass rounded-[28px] p-6 md:p-7 border border-white/10">
          <div className="animate-pulse space-y-4">
            <div className="h-5 w-56 bg-white/10 rounded" />
            <div className="h-3 w-[75%] bg-white/10 rounded" />
            <div className="h-3 w-[60%] bg-white/10 rounded" />
            <div className="h-20 w-full bg-white/10 rounded-2xl" />
          </div>
        </div>
      )}

      {data && <QueryResult data={data} />}
    </motion.div>
  );
}

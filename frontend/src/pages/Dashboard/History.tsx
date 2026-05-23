import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BackNextButtons from "../../components/common/BackNextButtons";
import {
  apiHistory,
  apiDeleteHistoryItem,
  apiDeleteAllHistory,
  HistoryItem,
  PaperItem,
} from "../../api/assistant.api";

const fade = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

function pct(v: number) {
  const n = Math.max(0, Math.min(1, v));
  return Math.round(n * 1000) / 10; // 1 decimal
}

function safeDate(d?: string) {
  try {
    if (!d) return "";
    return new Date(d).toLocaleString();
  } catch {
    return "";
  }
}

function normalizeForSearch(s: string) {
  return (s || "").toLowerCase().trim();
}

function getText(h: HistoryItem) {
  return h.text || h.input_text || "";
}

function getSubject(h: HistoryItem) {
  return (
    h.subject_area ||
    h.predicted_topics?.[0]?.label ||
    h.top_predictions?.[0]?.label ||
    "Unknown"
  );
}

function getConfidence(h: HistoryItem): number | null {
  if (typeof h.confidence === "number") return h.confidence;
  if (typeof h.top_predictions?.[0]?.score === "number") return h.top_predictions[0].score;
  if (typeof h.predicted_topics?.[0]?.score === "number") return h.predicted_topics[0].score;
  return null;
}

function getPapers(h: HistoryItem): PaperItem[] {
  if (Array.isArray(h.papers)) return h.papers;
  return [];
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
      {children}
    </span>
  );
}

function ConfirmModal({
  open,
  title,
  description,
  confirmText = "Confirm",
  danger = false,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmText?: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-md glass rounded-[28px] p-6 border border-white/10"
          >
            <div className="text-xl font-black">{title}</div>
            <p className="mt-2 text-sm text-white/70">{description}</p>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                className={`btn-primary ${
                  danger ? "bg-red-500/80 hover:bg-red-500/70" : ""
                }`}
                onClick={onConfirm}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PapersModal({
  open,
  onClose,
  subject,
  papers,
}: {
  open: boolean;
  onClose: () => void;
  subject: string;
  papers: PaperItem[];
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-3xl glass rounded-[28px] border border-white/10 overflow-hidden"
          >
            {/* header */}
            <div className="sticky top-0 z-10 glass border-b border-white/10 px-5 py-4 flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-sm text-white/60">Papers for</div>
                <div className="text-lg font-black truncate">{subject}</div>
              </div>

              <button onClick={onClose} className="btn-secondary px-3 py-2 rounded-xl">
                ✕
              </button>
            </div>

            {/* content */}
            <div className="p-5 max-h-[70vh] overflow-y-auto">
              {!papers.length ? (
                <div className="text-white/70 text-center py-12">
                  No papers found for this history item.
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {papers.slice(0, 10).map((p, idx) => (
                    <a
                      key={idx}
                      href={p.url || "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="block glass-soft rounded-[22px] p-4 border border-white/10 hover:border-white/20 hover:shadow-glow"
                    >
                      <div className="text-xs text-white/55 font-semibold">
                        Paper {idx + 1}
                      </div>
                      <div className="mt-1 font-extrabold leading-snug">
                        {p.title || "Untitled"}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {p.year ? <Chip>{p.year}</Chip> : null}
                        {p.venue ? <Chip>{p.venue}</Chip> : null}
                        {p.source ? <Chip>{p.source}</Chip> : null}
                      </div>

                      {p.url ? (
                        <div className="mt-3 text-xs text-emerald-200/90 break-all">
                          {p.url}
                        </div>
                      ) : (
                        <div className="mt-3 text-xs text-white/50 italic">
                          No direct link.
                        </div>
                      )}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function History() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // pagination
  const [limit] = useState(12);
  const [skip, setSkip] = useState(0);

  // ui state
  const [search, setSearch] = useState("");
  const [sortNewest, setSortNewest] = useState(true);

  const [expandedTextId, setExpandedTextId] = useState<string | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  // papers modal
  const [openPapersForId, setOpenPapersForId] = useState<string | null>(null);

  const page = Math.floor(skip / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const load = async (nextSkip = skip) => {
    try {
      setErr(null);
      setLoading(true);
      const res = await apiHistory(limit, nextSkip);
      setItems(res.items || []);
      setTotal(res.total || 0);
    } catch (e: any) {
      setErr(e?.response?.data?.detail || e?.message || "Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(skip);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip]);

  const filtered = useMemo(() => {
    const q = normalizeForSearch(search);
    let arr = [...items];

    arr.sort((a, b) => {
      const da = new Date(a.created_at || "").getTime() || 0;
      const db = new Date(b.created_at || "").getTime() || 0;
      return sortNewest ? db - da : da - db;
    });

    if (!q) return arr;

    return arr.filter((h) => {
      const t = normalizeForSearch(getText(h));
      const s = normalizeForSearch(getSubject(h));
      return t.includes(q) || s.includes(q);
    });
  }, [items, search, sortNewest]);

  const modalPapers = useMemo(() => {
    if (!openPapersForId) return { subject: "", papers: [] as PaperItem[] };
    const h = items.find((x) => x.id === openPapersForId);
    if (!h) return { subject: "", papers: [] as PaperItem[] };
    return { subject: getSubject(h), papers: getPapers(h) };
  }, [openPapersForId, items]);

  const onDeleteOne = async (id: string) => {
    try {
      setLoading(true);
      await apiDeleteHistoryItem(id);
      await load(skip);
    } catch (e: any) {
      setErr(e?.response?.data?.detail || e?.message || "Delete failed");
    } finally {
      setLoading(false);
      setDeleteId(null);
    }
  };

  const onDeleteAll = async () => {
    try {
      setLoading(true);
      await apiDeleteAllHistory();
      setSkip(0);
      await load(0);
    } catch (e: any) {
      setErr(e?.response?.data?.detail || e?.message || "Delete all failed");
    } finally {
      setLoading(false);
      setConfirmDeleteAll(false);
    }
  };

  return (
    <motion.div
      variants={fade}
      initial="hidden"
      animate="show"
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-5"
    >
      {/* HEADER */}
      <div className="glass rounded-[32px] p-6 md:p-7">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">History</h1>
            <p className="mt-2 text-white/70">
              Saved assistant queries <span className="text-white/85">({total})</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="btn-secondary"
              onClick={() => setSortNewest((s) => !s)}
              disabled={!items.length}
              title="Toggle sorting"
            >
              {sortNewest ? "Newest" : "Oldest"}
            </button>

            <button
              className="btn-secondary"
              onClick={() => setConfirmDeleteAll(true)}
              disabled={!total}
              title="Delete all history"
            >
              Delete All
            </button>
          </div>
        </div>

        {/* SEARCH + PAGINATION */}
        <div className="mt-5 grid md:grid-cols-[1fr_auto] gap-3 items-center">
          <input
            className="input"
            placeholder="Search by subject or text…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="flex items-center justify-between md:justify-end gap-3">
            <div className="text-sm text-white/65 hidden md:block">
              Page <b className="text-white">{page}</b> / {totalPages}
            </div>

            <div className="flex gap-2">
              <button
                className="btn-secondary"
                onClick={() => setSkip((s) => Math.max(0, s - limit))}
                disabled={skip === 0 || loading}
              >
                Prev
              </button>
              <button
                className="btn-secondary"
                onClick={() => setSkip((s) => (s + limit < total ? s + limit : s))}
                disabled={skip + limit >= total || loading}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <BackNextButtons />
        </div>
      </div>

      {/* STATES */}
      {loading && (
        <div className="glass rounded-[28px] p-6 border border-white/10 animate-pulse">
          <div className="h-5 w-52 bg-white/10 rounded" />
          <div className="h-3 w-[70%] bg-white/10 rounded mt-3" />
          <div className="h-3 w-[55%] bg-white/10 rounded mt-2" />
          <div className="h-24 w-full bg-white/10 rounded-2xl mt-4" />
        </div>
      )}

      {err && (
        <div className="glass-soft border border-red-400/25 text-red-200 rounded-2xl p-3 text-sm">
          {err}
        </div>
      )}

      {!loading && !filtered.length && (
        <div className="text-white/70 text-center glass-soft rounded-[28px] p-10 border border-white/10">
          No history yet.
        </div>
      )}

      {/* LIST */}
      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {filtered.map((h) => {
            const subject = getSubject(h);
            const text = getText(h);
            const conf = getConfidence(h);
            const papers = getPapers(h);
            const isTextOpen = expandedTextId === h.id;

            return (
              <motion.div
                key={h.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.25 }}
                className="glass rounded-[28px] p-5 md:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="text-lg md:text-xl font-black truncate">
                        {subject}
                      </div>

                      <Chip>{safeDate(h.created_at)}</Chip>

                      {h.input_type ? <Chip>{h.input_type.toUpperCase()}</Chip> : null}
                    </div>

                    {/* confidence bar */}
                    {conf != null && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-white/65">
                          <span>Confidence</span>
                          <span className="text-white/80 font-semibold">
                            {pct(conf)}%
                          </span>
                        </div>
                        <div className="mt-2 h-2.5 rounded-full bg-white/10 overflow-hidden border border-white/10">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(2, Math.min(100, conf * 100))}%`,
                              background:
                                "linear-gradient(90deg, rgba(40,98,58,0.95), rgba(40,98,58,0.4))",
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="mt-4 text-sm text-white/80 leading-relaxed">
                      {text ? (
                        <>
                          {isTextOpen ? text : text.slice(0, 280)}
                          {text.length > 280 && (
                            <button
                              className="ml-2 text-white/70 hover:text-white underline underline-offset-4"
                              onClick={() =>
                                setExpandedTextId((prev) => (prev === h.id ? null : h.id))
                              }
                            >
                              {isTextOpen ? "Show less" : "Read more"}
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="text-white/60">No text</span>
                      )}
                    </div>

                    {/* papers */}
                    <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
                      <div className="text-sm text-white/70">
                        Papers: <b className="text-white/85">{papers.length}</b>
                      </div>

                      {!!papers.length && (
                        <button
                          className="btn-secondary"
                          onClick={() => setOpenPapersForId(h.id)}
                        >
                          View Papers
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    className="btn-secondary"
                    onClick={() => setDeleteId(h.id)}
                    disabled={loading}
                    title="Delete this item"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* MODALS */}
      <ConfirmModal
        open={!!deleteId}
        title="Delete history item?"
        description="This action cannot be undone."
        confirmText="Delete"
        danger
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && onDeleteOne(deleteId)}
      />

      <ConfirmModal
        open={confirmDeleteAll}
        title="Delete ALL history?"
        description="This will permanently remove all your history items."
        confirmText="Delete All"
        danger
        onClose={() => setConfirmDeleteAll(false)}
        onConfirm={onDeleteAll}
      />

      <PapersModal
        open={!!openPapersForId}
        onClose={() => setOpenPapersForId(null)}
        subject={modalPapers.subject}
        papers={modalPapers.papers}
      />
    </motion.div>
  );
}

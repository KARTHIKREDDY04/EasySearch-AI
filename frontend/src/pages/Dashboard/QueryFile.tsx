import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import BackNextButtons from "../../components/common/BackNextButtons";
import { apiQueryFile, QueryResponse } from "../../api/assistant.api";
import QueryResult from "../../components/assistant/QueryResult";

const fade = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

function bytesToMB(bytes: number) {
  return Math.round((bytes / (1024 * 1024)) * 10) / 10;
}

export default function QueryFile() {
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [data, setData] = useState<QueryResponse | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const meta = useMemo(() => {
    if (!file) return null;

    const ext = (file.name.split(".").pop() || "").toLowerCase();
    const sizeMB = bytesToMB(file.size);

    const okExt = ext === "pdf" || ext === "docx";
    const maxMB = 20;
    const okSize = sizeMB <= maxMB;

    return {
      ext,
      sizeMB,
      okExt,
      okSize,
      maxMB,
      typeLabel: ext === "pdf" ? "PDF" : ext === "docx" ? "DOCX" : "Unsupported",
    };
  }, [file]);

  const reset = () => {
    setErr(null);
    setData(null);
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const validateFile = (f: File | null) => {
    if (!f) return "Please select PDF or DOCX.";
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    if (!["pdf", "docx"].includes(ext)) return "Only PDF and DOCX supported.";
    const sizeMB = bytesToMB(f.size);
    if (sizeMB > 20) return "File too large. Max 20MB allowed.";
    return null;
  };

  const onPick = (f: File | null) => {
    setErr(null);
    setData(null);

    const v = validateFile(f);
    if (v) {
      setFile(null);
      setErr(v);
      return;
    }
    setFile(f);
  };

  const onDrop: React.DragEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDrag(false);

    const f = e.dataTransfer.files?.[0] || null;
    onPick(f);
  };

  const onSubmit = async () => {
    setErr(null);
    setData(null);

    const v = validateFile(file);
    if (v) {
      setErr(v);
      return;
    }

    try {
      setLoading(true);
      const res = await apiQueryFile(file!);
      setData(res);
    } catch (e: any) {
      const msg =
        e?.response?.data?.detail || e?.message || "Upload failed. Try again.";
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
            Query File
          </h1>
          <p className="mt-2 text-white/70">
            Upload PDF/DOCX → extract text → predict subject → fetch top 10
            research papers.
          </p>
        </div>

        <div className="hidden sm:block">
          <BackNextButtons />
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-4">
        {/* LEFT: DROPZONE */}
        <div className="glass rounded-[32px] p-6 md:p-7 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#28623a]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-28 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-lg font-extrabold">Upload</div>
                <div className="text-sm text-white/60">
                  Drag & drop or choose a file (max 20MB).
                </div>
              </div>

              <div className="hidden md:flex items-center gap-2">
                <span className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                  PDF / DOCX
                </span>
              </div>
            </div>

            {/* DROP AREA */}
            <div
              onDragEnter={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDrag(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDrag(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDrag(false);
              }}
              onDrop={onDrop}
              className={`mt-5 rounded-[28px] border border-dashed p-6 md:p-7 text-center cursor-pointer select-none
                ${
                  drag
                    ? "bg-white/10 border-white/30"
                    : "bg-white/5 border-white/15 hover:bg-white/7 hover:border-white/20"
                }`}
              onClick={() => inputRef.current?.click()}
            >
              <div className="text-xl font-extrabold">
                {drag ? "Drop file here" : "Drop your file"}
              </div>
              <p className="mt-2 text-sm text-white/65">
                Supported: PDF, DOCX • Max size: 20MB
              </p>

              <div className="mt-5 flex items-center justify-center gap-3">
                <button className="btn-primary" type="button">
                  Choose File
                </button>
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    reset();
                  }}
                  disabled={loading}
                >
                  Reset
                </button>
              </div>

              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => onPick(e.target.files?.[0] || null)}
              />
            </div>

            {/* FILE PREVIEW */}
            {file && meta && (
              <div className="mt-4 glass-soft rounded-[26px] p-4 border border-white/10">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm text-white/60">Selected File</div>
                    <div className="mt-1 font-extrabold truncate">
                      {file.name}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                        Type: {meta.typeLabel}
                      </span>
                      <span
                        className={`text-xs px-3 py-1 rounded-full border ${
                          meta.okSize
                            ? "bg-emerald-500/10 border-emerald-400/25 text-emerald-200"
                            : "bg-red-500/10 border-red-400/25 text-red-200"
                        }`}
                      >
                        Size: {meta.sizeMB}MB
                      </span>
                    </div>
                  </div>

                  <button
                    className="btn-secondary"
                    type="button"
                    onClick={reset}
                    disabled={loading}
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}

            {/* ERROR */}
            {err && (
              <div className="mt-4 glass-soft border border-red-400/25 text-red-200 rounded-2xl p-3 text-sm">
                {err}
              </div>
            )}

            {/* ACTION */}
            <div className="mt-5">
              <button
                className="btn-primary w-full"
                onClick={onSubmit}
                disabled={loading || !file}
              >
                {loading ? "Uploading & searching..." : "Run File Query"}
              </button>

              {/* MOBILE BACK/NEXT */}
              <div className="sm:hidden mt-4 flex justify-end">
                <BackNextButtons />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: PIPELINE INFO */}
        <div className="glass-soft rounded-[32px] p-6 md:p-7 border border-white/10">
          <div className="text-lg font-extrabold">Pipeline</div>
          <p className="mt-2 text-white/65 text-sm leading-relaxed">
            Your backend extracts text from the document and runs the full model
            + paper search pipeline.
          </p>

          <div className="mt-5 space-y-3">
            <div className="glass-soft rounded-2xl p-4 border border-white/10">
              <div className="font-semibold">1) Upload & Validate</div>
              <p className="text-sm text-white/65 mt-1">
                File type and size validation for reliability.
              </p>
            </div>
            <div className="glass-soft rounded-2xl p-4 border border-white/10">
              <div className="font-semibold">2) Extract Text</div>
              <p className="text-sm text-white/65 mt-1">
                PDF/DOCX parsing into clean text.
              </p>
            </div>
            <div className="glass-soft rounded-2xl p-4 border border-white/10">
              <div className="font-semibold">3) Predict & Fetch</div>
              <p className="text-sm text-white/65 mt-1">
                Predict subject area and fetch 10 relevant papers.
              </p>
            </div>
          </div>

          <div className="mt-6 text-xs text-white/55">
            Tip: Upload a paper abstract (first 1–2 pages) for best predictions.
          </div>
        </div>
      </div>

      {/* LOADING SHIMMER */}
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

      {/* RESULT */}
      {data && <QueryResult data={data} />}
    </motion.div>
  );
}

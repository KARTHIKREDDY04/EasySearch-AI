import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, FileText, Search, ShieldCheck } from "lucide-react";

const fade = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

export default function Landing() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* premium glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#28623a]/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-white/5 blur-3xl" />

      <div className="min-h-screen px-6 flex items-center justify-center">
        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="w-full max-w-5xl"
        >
          {/* MAIN HERO CARD */}
          <div className="glass rounded-[40px] border border-white/10 overflow-hidden">
            <div className="grid lg:grid-cols-2">
              {/* LEFT */}
              <div className="p-8 md:p-10">
                <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">
                  <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(52,211,153,0.55)]" />
                  AI Research Assistant • ML + Paper Finder
                </div>

                <h1 className="mt-6 text-3xl md:text-5xl font-black tracking-tight leading-tight">
                  Research Paper <span className="text-emerald-200">Assistant</span>
                </h1>

                <p className="mt-4 text-white/70 leading-relaxed max-w-xl">
                  Type a topic or upload a PDF/DOCX — your trained model predicts the
                  subject area and fetches <b className="text-white">10</b> relevant
                  research papers with links.
                </p>

                {/* CTA */}
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <Link to="/login" className="btn-primary inline-flex items-center justify-center">
                    Login <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Link to="/register" className="btn-secondary inline-flex items-center justify-center">
                    Create Account
                  </Link>
                </div>

                {/* small links */}
                <div className="mt-4 text-sm text-white/60 flex gap-4">
                  <Link className="hover:text-white" to="/forgot-password">
                    Forgot Password
                  </Link>
                  <span className="text-white/25">•</span>
                  <a
                    className="hover:text-white"
                    href="http://127.0.0.1:8000/docs"
                    target="_blank"
                    rel="noreferrer"
                  >
                    API Docs
                  </a>
                </div>
              </div>

              {/* RIGHT */}
              <div className="relative p-8 md:p-10 border-t lg:border-t-0 lg:border-l border-white/10">
                {/* accent blobs */}
                <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#28623a]/30 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

                <div className="relative space-y-4">
                  <div className="glass-soft rounded-[28px] p-6 border border-white/10">
                    <div className="flex items-center justify-between">
                      <div className="font-extrabold text-lg">How it works</div>
                      <span className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                        Pipeline
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3">
                      <div className="flex items-start gap-3">
                        <div className="h-11 w-11 rounded-2xl bg-white/7 border border-white/10 flex items-center justify-center">
                          <Search className="h-5 w-5 text-emerald-200" />
                        </div>
                        <div>
                          <div className="font-semibold">Predict Subject</div>
                          <div className="text-sm text-white/65">
                            Model infers the subject area for your query.
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="h-11 w-11 rounded-2xl bg-white/7 border border-white/10 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-emerald-200" />
                        </div>
                        <div>
                          <div className="font-semibold">Fetch 10 Papers</div>
                          <div className="text-sm text-white/65">
                            Semantic Scholar + Crossref + OpenAlex + arXiv.
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="h-11 w-11 rounded-2xl bg-white/7 border border-white/10 flex items-center justify-center">
                          <ShieldCheck className="h-5 w-5 text-emerald-200" />
                        </div>
                        <div>
                          <div className="font-semibold">Save History</div>
                          <div className="text-sm text-white/65">
                            Results are stored in MongoDB per user session.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* mini stats row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-soft rounded-3xl p-4 border border-white/10">
                      <div className="text-xs text-white/55">Backend</div>
                      <div className="mt-1 font-extrabold">FastAPI</div>
                      <div className="text-xs text-white/50 mt-1">JWT secured</div>
                    </div>
                    <div className="glass-soft rounded-3xl p-4 border border-white/10">
                      <div className="text-xs text-white/55">Database</div>
                      <div className="mt-1 font-extrabold">MongoDB</div>
                      <div className="text-xs text-white/50 mt-1">Query history</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* FOOTER STRIP */}
            <div className="px-8 md:px-10 py-5 border-t border-white/10 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
              <div className="text-sm text-white/60">
                Built with ML model inference + multi-source paper search (free APIs).
              </div>
              <div className="text-xs text-white/45">
                © {new Date().getFullYear()} Research Paper Assistant
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

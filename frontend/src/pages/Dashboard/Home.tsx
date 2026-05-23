import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import {
  Sparkles,
  Cpu,
  Database,
  ShieldCheck,
  FileText,
  UploadCloud,
  History as HistoryIcon,
  ArrowRight,
} from "lucide-react";

const fade = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

function Chip({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/75">
      <span className="text-emerald-200">{icon}</span>
      <span>{label}</span>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();

  return (
    <motion.div
      variants={fade}
      initial="hidden"
      animate="show"
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* HERO */}
      <div className="glass rounded-[32px] p-7 md:p-9 overflow-hidden relative">
        {/* premium glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#28623a]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

        <div className="relative">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            {/* LEFT */}
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-white/8 border border-white/12 flex items-center justify-center shadow">
                  <Sparkles className="h-5 w-5 text-emerald-200" />
                </div>
                <div className="text-sm text-white/70">
                  Research Paper Assistant Dashboard
                </div>
              </div>

              <h1 className="mt-4 text-3xl md:text-4xl font-black tracking-tight">
                Welcome{user?.name ? `, ${user.name}` : ""} 👋
              </h1>

              <p className="mt-3 text-white/70 max-w-2xl leading-relaxed">
                Use{" "}
                <b className="text-white">Query Text</b> or{" "}
                <b className="text-white">Query File</b> to predict subject area
                using your trained model and fetch{" "}
                <b className="text-white">10</b> high-quality research papers
                with direct links.
              </p>

              {/* Status chips */}
              <div className="mt-5 flex flex-wrap gap-2">
                <Chip icon={<Cpu className="h-3.5 w-3.5" />} label="Keras Model" />
                <Chip icon={<Database className="h-3.5 w-3.5" />} label="MongoDB History" />
                <Chip icon={<ShieldCheck className="h-3.5 w-3.5" />} label="JWT Protected" />
              </div>

              {/* CTA */}
              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <NavLink to="/dashboard/query-text" className="btn-primary">
                  <span className="inline-flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Start with Text
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </NavLink>

                <NavLink to="/dashboard/query-file" className="btn-secondary">
                  <span className="inline-flex items-center gap-2">
                    <UploadCloud className="h-4 w-4" />
                    Upload PDF/DOCX
                  </span>
                </NavLink>

                <NavLink to="/dashboard/history" className="btn-secondary">
                  <span className="inline-flex items-center gap-2">
                    <HistoryIcon className="h-4 w-4" />
                    View History
                  </span>
                </NavLink>
              </div>
            </div>

            {/* RIGHT (Quick stats) */}
            <div className="grid grid-cols-2 gap-3 w-full lg:max-w-sm">
              {[
                { title: "Pipeline", value: "Model → Papers", hint: "Fast inference" },
                { title: "Results", value: "Top 10", hint: "Research papers" },
                { title: "Storage", value: "MongoDB", hint: "Query history" },
                { title: "Access", value: "JWT", hint: "Secure routes" },
              ].map((x) => (
                <motion.div
                  key={x.title}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="glass-soft rounded-3xl p-4 border border-white/10"
                >
                  <div className="text-xs text-white/60">{x.title}</div>
                  <div className="mt-1 text-lg font-extrabold">{x.value}</div>
                  <div className="text-xs text-white/55 mt-1">{x.hint}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FEATURE CARDS */}
      <div className="grid lg:grid-cols-3 gap-4">
        {[
          {
            title: "Model Prediction",
            badge: "ML Engine",
            desc:
              "Your trained Keras model predicts the subject area with confidence and top-k predictions.",
            link: "/dashboard/query-text",
            cta: "Try prediction →",
            icon: <Cpu className="h-4 w-4 text-emerald-200" />,
          },
          {
            title: "Papers Fetch",
            badge: "Multi-source",
            desc:
              "Fetches relevant papers using Semantic Scholar + Crossref + OpenAlex + arXiv.",
            link: "/dashboard/query-file",
            cta: "Upload a document →",
            icon: <UploadCloud className="h-4 w-4 text-emerald-200" />,
          },
          {
            title: "History",
            badge: "Saved",
            desc:
              "Every query is stored with predictions + papers. Delete single items or clear all.",
            link: "/dashboard/history",
            cta: "Open history →",
            icon: <Database className="h-4 w-4 text-emerald-200" />,
          },
        ].map((f) => (
          <motion.div
            key={f.title}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="glass-soft rounded-[28px] p-6 border border-white/10"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-white/7 border border-white/10 flex items-center justify-center">
                  {f.icon}
                </div>
                <div className="text-lg font-extrabold">{f.title}</div>
              </div>

              <span className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                {f.badge}
              </span>
            </div>

            <p className="mt-3 text-white/65 text-sm leading-relaxed">
              {f.desc}
            </p>

            <div className="mt-5">
              <NavLink
                to={f.link}
                className="text-sm font-semibold text-emerald-200 hover:text-emerald-100"
              >
                {f.cta}
              </NavLink>
            </div>
          </motion.div>
        ))}
      </div>

      {/* NEXT ACTIONS */}
      <div className="glass rounded-[28px] p-6 md:p-7 border border-white/10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="text-xl font-extrabold">Next action</div>
            <p className="text-white/70 text-sm mt-1">
              Start querying now to generate predictions + papers.
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <NavLink to="/dashboard/query-text" className="btn-primary">
              Query Now
            </NavLink>
            <NavLink to="/dashboard/history" className="btn-secondary">
              View Saved Results
            </NavLink>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

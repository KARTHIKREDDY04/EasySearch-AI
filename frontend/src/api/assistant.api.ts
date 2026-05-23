import api from "./axios";

export type Prediction = {
  label: string;
  score: number;
};

export type PaperItem = {
  title: string;
  url?: string | null;
  authors?: string[] | null;
  year?: number | null;
  venue?: string | null;
  abstract?: string | null;
  source?: string | null;
};

export type QueryResponse = {
  subject_area: string;
  model_confidence: number;
  top_predictions: Prediction[];
  top_papers: PaperItem[];
  gpt_answer?: string | null;
  meta?: any;
};

export type HistoryItem = {
  id: string;
  user_id: string;
  created_at: string;

  // from /query-text pipeline
  text?: string;
  subject_area?: string;
  confidence?: number;
  top_predictions?: Prediction[];
  papers?: PaperItem[];
  gpt_answer?: string | null;

  // from /analyze-text legacy (old)
  input_type?: string;
  input_text?: string;
  predicted_topics?: Prediction[];
};

export type HistoryResponse = {
  items: HistoryItem[];
  total: number;
  limit: number;
};

export async function apiQueryText(text: string) {
  const res = await api.post<QueryResponse>("/assistant/query-text", { text });
  return res.data;
}

export async function apiQueryFile(file: File) {
  const form = new FormData();
  form.append("file", file);

  const res = await api.post<QueryResponse>("/assistant/query-file", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
}

export async function apiHistory(limit = 20, skip = 0) {
  const res = await api.get<HistoryResponse>("/assistant/history", {
    params: { limit, skip },
  });
  return res.data;
}

export async function apiDeleteHistoryItem(id: string) {
  const res = await api.delete(`/assistant/history/${id}`);
  return res.data;
}

export async function apiDeleteAllHistory() {
  const res = await api.delete(`/assistant/history`);
  return res.data;
}

export type LLMMode = "auto" | "cloud" | "offline";
export type ProviderPreference = "auto" | "groq" | "gemini" | "ollama";
export type StudyMode = "study" | "exam" | "eli5";
export type ThemeMode = "dark" | "light";

export interface AuthUser {
  user_id: string;
  email: string;
  display_name: string;
  created_at?: string;
}

export interface AuthSessionResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export interface DocumentItem {
  doc_id: string;
  file_name: string;
  subject: string;
  page_count: number;
  scanned_pages: number[];
  ocr_pages: number[];
  warnings: string[];
  created_at: string;
  ready_for_chat?: boolean;
  indexed_vectors?: boolean;
  status?: string;
}

export interface UploadResponse {
  doc_id: string;
  file_name: string;
  subject: string;
  page_count: number;
  parent_chunks_count: number;
  child_chunks_count: number;
  scanned_pages: number[];
  ocr_pages: number[];
  warnings: string[];
  ready_for_chat?: boolean;
  indexed_vectors?: boolean;
  status?: string;
}

export interface UploadJobStatus {
  job_id: string;
  doc_id: string;
  file_name: string;
  subject: string;
  status:
    | "queued"
    | "parsing"
    | "chunking"
    | "ready_bm25"
    | "ready_for_chat"
    | "indexing"
    | "completed"
    | "failed";
  stage: string;
  progress: number;
  ready_for_chat?: boolean;
  indexed_vectors?: boolean;
  result?: UploadResponse | null;
  error?: string | null;
}

export interface SubjectCountItem {
  subject: string;
  document_count: number;
  total_pages: number;
  chat_count: number;
  pinned: boolean;
}

export interface WeakAreaItem {
  subject: string;
  topic: string;
  review_again_count: number;
  mastered_count: number;
  low_quiz_count: number;
  priority: number;
}

export interface RagasModelScores {
  embedding: string;
  llm: string;
  faithfulness: number;
  context_precision: number;
  context_recall: number;
  page_hit_at_5: number;
}

export interface RagasBenchmarkSummary {
  evaluated_at: string;
  sample_count: number;
  mode?: string;
  base_model: RagasModelScores;
  finetuned_model: RagasModelScores;
  deltas: {
    faithfulness: number;
    context_precision: number;
    context_recall: number;
    page_hit_at_5: number;
  };
}

export interface EvaluationMetrics {
  avg_citation_confidence: number;
  groundedness_rate: number;
  total_answers: number;
  thumbs_up: number;
  thumbs_down: number;
  feedback_total: number;
  ragas_benchmark?: RagasBenchmarkSummary | null;
}

export interface StreakDay {
  date: string;
  active: boolean;
}

export interface DashboardSummary {
  user: AuthUser;
  subjects: SubjectCountItem[];
  streak_days: number;
  longest_streak?: number;
  active_today?: boolean;
  streak_at_risk?: boolean;
  last_7_days?: StreakDay[];
  total_active_days: number;
  cards_mastered: number;
  cards_review_again: number;
  quizzes_scored: number;
  avg_quiz_score: number | null;
  weak_areas: WeakAreaItem[];
  evaluation: EvaluationMetrics;
}

export interface DocumentPageItem {
  page_number: number;
  heading: string;
  content: string;
}

export interface DocumentPagesResponse {
  doc_id: string;
  file_name: string;
  subject: string;
  page_count: number;
  pages: DocumentPageItem[];
}

export interface SearchHit {
  child_id: string;
  parent_id: string;
  doc_id: string;
  subject: string;
  file_name: string;
  page_number: number;
  page_numbers: number[];
  heading: string;
  rrf_score: number;
  dense_score: number | null;
  bm25_score: number | null;
  dense_rank: number | null;
  bm25_rank: number | null;
  child_text: string;
  parent_text: string;
}

export interface SearchTestResponse {
  query: string;
  total_results: number;
  results: SearchHit[];
}

export interface HealthResponse {
  status: string;
  documents_count: number;
  parent_chunks_count: number;
  child_chunks_count: number;
  qdrant_ready: boolean;
  embedding_model: string;
  enable_reranker: boolean;
  reranker_model: string;
  llm_mode: string;
  providers: {
    groq_configured: boolean;
    gemini_configured: boolean;
    ollama_host: string;
    ollama_local_only?: boolean;
    is_cloud_deployment?: boolean;
    database_mode?: string;
    supabase_storage_configured?: boolean;
  };
}

export interface CitationItem {
  source_id: number;
  doc_id: string;
  file_name: string;
  subject: string;
  page_number: number;
  page_numbers: number[];
  section_heading: string;
  parent_id: string;
  child_id: string;
  rerank_score: number;
  snippet: string;
}

export interface SavedCitation extends CitationItem {
  id: string;
  saved_at: string;
  query?: string;
}

export interface TraceStep {
  node: string;
  contextualized?: boolean;
  allow_external?: boolean;
  rewritten_query?: string;
  target_subject?: string;
  sub_queries?: string[];
  candidates_count?: number;
  passages_count?: number;
  fast_full_doc?: boolean;
  concepts?: string[];
  is_relevant?: boolean;
  reason?: string;
  retry_count?: number;
  rewritten_queries?: string[];
  model?: string | null;
  citations_count?: number;
}

export interface ChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  traces?: TraceStep[];
  citations?: CitationItem[];
  model?: string | null;
  retries?: number;
  rating?: 1 | -1 | null;
  isStreaming?: boolean;
  error?: string;
}

export interface ChatThread {
  id: string;
  title: string;
  subject: string | null;
  pinned?: boolean;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
}

export interface SharePayload {
  share_id: string;
  title: string;
  subject: string | null;
  messages: ChatMessage[];
  created_at: string;
}

export interface UploadedAttachment {
  doc_id: string;
  file_name: string;
  subject: string;
  page_count: number;
}

export interface ToastNotification {
  id: string;
  message: string;
  variant: "success" | "error" | "info";
}

export type FlashcardDifficulty = "Easy" | "Medium" | "Hard";
export type SM2Rating = "again" | "good" | "easy";

export interface FlashcardQuickNotes {
  bullets: string[];
  key_formula_or_definition: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  quick_notes?: FlashcardQuickNotes;
  doc_id: string;
  file_name: string;
  page_number: number;
  difficulty: FlashcardDifficulty;
}

export interface FlashcardReviewSchedule {
  review_id: string;
  card_id: string;
  subject?: string | null;
  topic?: string | null;
  front?: string | null;
  rating: SM2Rating;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_at: string;
  last_reviewed_at: string;
  is_due?: boolean;
}

export interface GalaxyChunkPoint {
  child_id: string;
  parent_id: string;
  doc_id: string;
  subject: string;
  file_name: string;
  page_number: number;
  heading: string;
  token_count: number;
  x: number;
  y: number;
  z: number;
}

export interface GalaxyChunksResponse {
  total_chunks: number;
  chunks: GalaxyChunkPoint[];
}

export interface QuizQuestionItem {
  id: string;
  question_type: "mcq" | "short_answer";
  question: string;
  topic: string;
  marks: number;
  options: string[];
  doc_id: string;
  file_name: string;
  page_number: number;
}

export interface QuizGenerateResponse {
  quiz_id: string;
  subject: string;
  topic: string | null;
  total_marks: number;
  questions: QuizQuestionItem[];
}

export interface QuizQuestionBreakdown {
  question_id: string;
  question_type: "mcq" | "short_answer";
  question: string;
  topic: string;
  marks: number;
  earned_marks: number;
  is_correct: boolean;
  selected_option: number | null;
  correct_option: number | null;
  expected_answer: string;
  feedback: string;
  doc_id: string;
  file_name: string;
  page_number: number;
}

export interface QuizGradeResponse {
  quiz_id: string;
  subject: string;
  earned_marks: number;
  total_marks: number;
  score_percent: number;
  weak_topics: string[];
  breakdown: QuizQuestionBreakdown[];
}

export interface TopicLinkItem {
  from_topic: string;
  from_file: string;
  from_page: number;
  from_doc_id: string;
  relation: string;
  to_topic: string;
  to_file: string;
  to_page: number;
  to_doc_id: string;
  explanation: string;
}

export interface FlashcardsResponse {
  cards: FlashcardItem[];
  topic_links: TopicLinkItem[];
}

export interface ActivePdfTarget {
  doc_id: string;
  file_name: string;
  page_number: number;
  subject?: string;
  highlight_snippet?: string;
}

export interface UserPreferences {
  theme: ThemeMode;
  showReasoning: boolean;
  strictGrounding: boolean;
  offlineMode: boolean;
  provider: ProviderPreference;
  studyMode: StudyMode;
  lowPower3D?: boolean;
}

// ── HTW Learn module ─────────────────────────────────────────────────────────

export type LearnLevel = "eli5" | "student" | "engineer";

export interface LearnLink {
  n: string;
  d: string;
  u: string;
  cost?: string;
  type?: string;
}

export interface LearnDeepDive {
  how_it_works: string[];
  why_it_matters: string;
  common_mistakes: string[];
  try_it: string;
}

export interface LearnNode {
  id: string;
  position: number;
  name: string;
  role: string;
  eli5: string;
  student: string;
  engineer: string;
  deep?: LearnDeepDive;
  code?: string;
  facts?: Record<string, string>;
  tools: LearnLink[];
  resources: LearnLink[];
  completed: boolean;
}

export interface LearnQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
}

export interface LearnDecision {
  situation: string;
  pick: string;
  why: string;
}

export interface LearnTopicCard {
  id: string;
  title: string;
  category?: string | null;
  summary?: string | null;
  node_count: number;
  quiz_count: number;
  completed_nodes: number;
  best_quiz?: { score: number; total: number } | null;
}

export interface LearnTopic {
  id: string;
  title: string;
  category?: string | null;
  summary?: string | null;
  last_checked?: string;
  links_checked?: string;
  pricing_note?: string;
  decision_guide?: LearnDecision[];
  nodes: LearnNode[];
  quiz: LearnQuizQuestion[];
  completed_nodes: number;
}

export interface LearnSummary {
  topics: LearnTopicCard[];
  total_nodes: number;
  completed_nodes: number;
  quiz_attempts: { attempt_id: string; topic_id: string; score: number; total: number; created_at: string }[];
  recent_questions: { question: string; topic_id?: string | null; grounded: boolean; created_at: string }[];
  streak_days: number;
  longest_streak: number;
  active_today: boolean;
  streak_at_risk: boolean;
  last_7_days: StreakDay[];
  ask_today: number;
  ask_limit: number;
}

export interface LearnQuizResult {
  topic_id: string;
  score: number;
  total: number;
  attempt_number?: number;
  previous_percent?: number | null;
  best_percent_before?: number | null;
  results: {
    question_id: string;
    chosen_index: number | null;
    correct_index: number;
    correct: boolean;
    explanation: string;
  }[];
}

export interface LearnLabResponse {
  doc_id: string;
  text: string;
  chunks: { index: number; start: number; end: number; heading: string; text: string }[];
  retrieved: { index: number; score: number }[];
  retriever: string;
  settings: { min_chars: number; max_chars: number; overlap: number };
}

export interface LearnEvalResponse {
  available: boolean;
  measured_at?: string;
  settings?: Record<string, string | number>;
  summary?: Record<string, number | null>;
}

export interface LearnDonePayload {
  answer: string;
  grounded?: boolean;
  refused?: boolean;
  level?: LearnLevel;
  first_token_ms?: number | null;
  total_ms?: number | null;
}

export type TabType = "jobs" | "articles" | "applications" | "users";

export interface DashboardComponentProps {
  searchQuery: string;
}

// ---------------------------------------------------------
// JOB TYPES
// ---------------------------------------------------------

export interface TranslationString {
  en: string;
  fr: string;
}

export interface TranslationArray {
  en: string[];
  fr: string[];
}

// Represents the structure returned by GET /api/jobs
export interface Job {
  key: number;
  id: string; // The API returns the slug as 'id' in the GET request
  location: string;
  department: TranslationString;
  type: TranslationString;
  title: TranslationString;
  subtitle: TranslationString;
  description: TranslationString;
  responsibilities: TranslationArray;
  requirements: TranslationArray;
}

export interface GetJobsResponse {
  success: boolean;
  data: Job[];
}

export interface GetJobResponse {
  success: boolean;
  data: Job;
}

// Represents the flat structure expected by POST/PUT /api/jobs
export interface JobPayload {
  slug: string;
  location: string;
  type_en: string;
  type_fr: string;
  title_en: string;
  title_fr: string;
  subtitle_en: string;
  subtitle_fr: string;
  description_en: string;
  description_fr: string;
  responsibilities_en: string[];
  responsibilities_fr: string[];
  requirements_en: string[];
  requirements_fr: string[];
}



export interface Inquiry {
  id: number;
  fullName: string;
  company: string;
  email: string;
  service: string;
  projectBrief: string;
  created_at: string;
  updated_at: string;
}

export interface InquiryPayload {
  fullName: string;
  company: string;
  email: string;
  service: string;
  projectBrief: string;
}

export interface GetInquiriesResponse {
  success: boolean;
  count: number;
  data: Inquiry[];
}
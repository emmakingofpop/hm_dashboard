export interface JobLocalizedText {
  en: string
  fr: string
}

export interface JobLocalizedArray {
  en: string[]
  fr: string[]
}

export interface JobDTO {
  key:number
  id: string
  location: string

  department: JobLocalizedText
  type: JobLocalizedText
  title: JobLocalizedText
  subtitle: JobLocalizedText
  description: JobLocalizedText

  responsibilities: JobLocalizedArray
  requirements: JobLocalizedArray
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface DashboardComponentProps {
  searchQuery: string;
}

// --- JOB TYPES ---
export interface JobTranslation {
  en: string;
  fr: string;
}

export interface Job {
  key: number;
  id: string; // The slug
  location: string;
  type?: JobTranslation;
  title?: JobTranslation;
  subtitle?: JobTranslation;
  description?: JobTranslation;
  responsibilities?: {
    en: string[];
    fr: string[];
  };
  requirements?: {
    en: string[];
    fr: string[];
  };
  created_at?: string;
  updated_at?: string;
}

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

export interface GetJobsResponse {
  success: boolean;
  data: Job[];
}

// --- APPLICATION TYPES ---
export interface Application {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  cvUrl: string;
  coverLetterUrl: string;
  jobId: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationFormState {
  fullName: string;
  email: string;
  phone: string;
  jobId: number | "";
  cv: File | null;
  coverLetter: File | null;
}

export interface GetApplicationsResponse {
  success: boolean;
  data: Application[];
}

export interface GetApplicationByIdResponse {
  success: boolean;
  data: Application;
}

// API response for GET /api/jobs/applications
export interface JobWithApplications extends Omit<JobPayload, 'responsibilities_en' | 'responsibilities_fr' | 'requirements_en' | 'requirements_fr'> {
  id: number;
  created_at: string;
  updated_at: string;
  responsibilities_en: string[];
  responsibilities_fr: string[];
  requirements_en: string[];
  requirements_fr: string[];
  applications: Application[];
}

export interface GetJobsWithApplicationsResponse {
  success: boolean;
  count: number;
  data: JobWithApplications[];
}
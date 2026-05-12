export interface ArticleLocalizedText {
  en: string
  fr: string
}

export interface ArticleDTO {
  key: number
  id: string

  category: ArticleLocalizedText

  date: string
  author: string

  author_image: string
  image: string

  title: ArticleLocalizedText
  intro: ArticleLocalizedText

  section1Title: ArticleLocalizedText
  section1Body: ArticleLocalizedText

  quote: ArticleLocalizedText

  section2Title: ArticleLocalizedText
  section2Body: ArticleLocalizedText
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}


// --- ARTICLE TYPES ---
export interface ArticleTranslation {
  en: string;
  fr: string;
}

export interface Article {
  key: number;
  id: string; // The slug
  category: ArticleTranslation;
  date: string;
  author: string;
  author_image: string;
  image: string;
  title: ArticleTranslation;
  intro: ArticleTranslation;
  section1Title: ArticleTranslation;
  section1Body: ArticleTranslation;
  quote: ArticleTranslation;
  section2Title: ArticleTranslation;
  section2Body: ArticleTranslation;
}

export interface ArticleFormState {
  article_slug: string;
  category_en: string;
  category_fr: string;
  published_date: string;
  author: string;
  title_en: string;
  title_fr: string;
  intro_en: string;
  intro_fr: string;
  section1_title_en: string;
  section1_title_fr: string;
  section1_body_en: string;
  section1_body_fr: string;
  quote_en: string;
  quote_fr: string;
  section2_title_en: string;
  section2_title_fr: string;
  section2_body_en: string;
  section2_body_fr: string;
  author_image: File | null;
  image: File | null;
}

export interface GetArticlesResponse {
  success: boolean;
  data: Article[];
}
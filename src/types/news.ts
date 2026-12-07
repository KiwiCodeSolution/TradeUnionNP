// Новина у відповіді бека GET /news (поля, які читає фронт).
export interface News {
  _id: string;
  slug: string;
  title: string;
  previewText?: string;
  previewImg?: string;
  content?: string;
  publishDate?: string;
  sections: string[];
  status: string;
  views?: number;
}

// Картка новини для списків: без повного тексту, обкладинка вже обчислена.
export interface NewsCard {
  _id: string;
  slug: string;
  title: string;
  previewText: string;
  publishDate: string | null;
  sections: string[];
  status: string;
  cover: string | null;
}

// Відповідь бека на GET /news?page&limit&section (і /gallerey): одна сторінка карток.
export interface CardsPage {
  items: NewsCard[];
  total: number;
  page: number;
  limit: number;
}

export type StudioTab = 'app' | 'brand' | 'tokens' | 'components';

export type AppScreen =
  | 'home'
  | 'encyclopedia'
  | 'article'
  | 'search'
  | 'library'
  | 'settings';

export type ThemeMode = 'light' | 'dark' | 'system';

export type FontSizeOption = 'sm' | 'md' | 'lg' | 'xl';

export type LanguageMode = 'fa' | 'en';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type CategoryId =
  | 'digital-security'
  | 'privacy'
  | 'networking'
  | 'vpn-proxy'
  | 'cryptography'
  | 'open-source'
  | 'ai'
  | 'internet-freedom';

export type DiagramId =
  | 'e2ee-flow'
  | 'packet-journey'
  | 'asymmetric-keys'
  | 'zero-trust-layers'
  | 'vpn-tunnel'
  | 'llm-tokens';

export interface Category {
  id: CategoryId;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  articleCount: number;
  lightBg: string;
  lightInk: string;
  lightAccent: string;
  darkBg: string;
  darkInk: string;
  darkAccent: string;
}

export type ArticleBlock =
  | {
      type: 'heading';
      id: string;
      text: string;
    }
  | {
      type: 'paragraph';
      text: string;
    }
  | {
      type: 'definition';
      term: string;
      termEn: string;
      body: string;
    }
  | {
      type: 'note';
      label: string;
      body: string;
    }
  | {
      type: 'quote';
      text: string;
      attribution: string;
    }
  | {
      type: 'diagram';
      diagramId: DiagramId;
      caption: string;
    }
  | {
      type: 'list';
      items: string[];
    };

export interface ArticleReference {
  title: string;
  author: string;
  year: string;
  source: string;
}

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  categoryId: CategoryId;
  author: string;
  authorRole: string;
  difficulty: DifficultyLevel;
  readTimeMin: number;
  publishedDate: string;
  updatedDate: string;
  sizeKb: number;
  imageUrl?: string;
  imageAlt: string;
  imageScale?: boolean;
  isFeatured?: boolean;
  isEditorPick?: boolean;
  isRecent?: boolean;
  tags: string[];
  blocks: ArticleBlock[];
  references: ArticleReference[];
  relatedIds: string[];
}

export interface UserCollection {
  id: string;
  name: string;
  description: string;
  articleIds: string[];
  createdAt: string;
}

export interface ContentManifest {
  schemaVersion: number;
  version: string;
  sha256: string;
  generatedAt: string;
  articleCount: number;
  categoryCount: number;
  totalSizeKb: number;
}

export interface ReadingHistoryItem {
  articleId: string;
  timestamp: string;
  progress: number;
}

export interface NotificationPrefs {
  weeklyDigest: boolean;
  newArticles: boolean;
  readingReminders: boolean;
  editorialNotes: boolean;
}

export interface FaradidState {
  themeMode: ThemeMode;
  fontSize: FontSizeOption;
  comfortableSpacing: boolean;
  justifiedText: boolean;
  persianNumerals: boolean;
  distractionFree: boolean;
  language: LanguageMode;
  bookmarks: string[];
  offlineIds: string[];
  readingProgress: Record<string, number>;
  history: ReadingHistoryItem[];
  recentSearches: string[];
  collections: UserCollection[];
  notifications: NotificationPrefs;
}

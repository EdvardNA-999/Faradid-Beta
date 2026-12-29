import articlesRaw from '../generated/articles.json';
import contentIndexRaw from '../generated/content-index.json';
import type { Article, Category, ContentManifest, UserCollection } from '../types';
import { resolveAssetUrl } from '../utils/assets';

/**
 * Compatibility facade over build-time generated JSON produced by
 * `scripts/build-content.mjs` from `content/articles/*.md`,
 * `content/categories.json`, and `content/topics.json`.
 *
 * In Phase 2 (remote content feed with offline cache), only this data layer
 * needs to swap the bundled JSON source for a cached-remote-with-fallback store.
 */

export const CONTENT_MANIFEST: ContentManifest = contentIndexRaw.manifest;

export const DISCOVERY_ATLAS_IMAGE: string =
  resolveAssetUrl(contentIndexRaw.discoveryAtlasImage) ?? '';

export const CATEGORIES: Category[] = contentIndexRaw.categories as Category[];

export const ARTICLES: Article[] = articlesRaw as Article[];

export const SUGGESTED_TOPICS: string[] = contentIndexRaw.suggestedTopics;

export const INITIAL_COLLECTIONS: UserCollection[] =
  contentIndexRaw.initialCollections as UserCollection[];

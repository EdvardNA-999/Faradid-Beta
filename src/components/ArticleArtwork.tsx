import React, { useEffect, useState } from 'react';
import type { Article, Category } from '../types';
import { resolveAssetUrl } from '../utils/assets';
import { CategoryMotif } from './CategoryMotifs';

interface ArticleArtworkProps {
  article: Article;
  category?: Category;
  aspectClass?: string;
  roundedClass?: string;
  className?: string;
}

export const ArticleArtwork: React.FC<ArticleArtworkProps> = ({
  article,
  category,
  aspectClass = 'aspect-[4/3]',
  roundedClass = 'rounded-2xl',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const resolvedUrl = resolveAssetUrl(article.imageUrl);

  useEffect(() => {
    setFailed(false);
  }, [article.id, resolvedUrl]);

  const showFallback = !resolvedUrl || failed;

  return (
    <div
      className={`relative overflow-hidden ${aspectClass} ${roundedClass} ${className}`}
      style={{
        backgroundColor: 'var(--bg-recessed)',
      }}
    >
      {showFallback ? (
        <div
          className="w-full h-full flex items-center justify-center relative paper-texture"
          style={{
            backgroundColor: category?.lightBg ?? 'var(--bg-recessed)',
          }}
        >
          <div className="dark:opacity-90">
            <CategoryMotif categoryId={article.categoryId} className="w-24 h-24" />
          </div>
          <span className="sr-only">{article.imageAlt}</span>
        </div>
      ) : (
        <img
          src={resolvedUrl}
          alt={article.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover object-center risograph-img ${
            article.imageScale ? 'scale-[1.22]' : ''
          }`}
        />
      )}
    </div>
  );
};

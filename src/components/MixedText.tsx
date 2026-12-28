import React from 'react';

interface MixedTextProps {
  text: string;
  className?: string;
}

/**
 * Isolates Latin technical terms (e.g. TLS 1.3, VPN, End-to-End, AES-256)
 * inside Persian RTL prose using Inter and unicode-bidi: isolate.
 */
const LATIN_SEGMENT_REGEX = /([A-Za-z][A-Za-z0-9./+\-–— ]*[A-Za-z0-9]|[A-Za-z]{2,})/g;

export const MixedText: React.FC<MixedTextProps> = ({ text, className = '' }) => {
  const parts = text.split(LATIN_SEGMENT_REGEX);
  return (
    <span className={className}>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <span key={idx} className="ltr-term">
            {part}
          </span>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        ),
      )}
    </span>
  );
};

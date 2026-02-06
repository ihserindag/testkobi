import React from 'react';

export const Skeleton = ({ className, width, height, circle }) => {
  return (
    <div
      className={`skeleton ${className} ${circle ? 'rounded-full' : ''}`}
      style={{
        width: width || '100%',
        height: height || '1rem',
      }}
    />
  );
};

import React from 'react';
const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
export default function Spinner({ size = 'md' }) {
  return <div className={`animate-spin rounded-full border-2 border-gray-200 border-t-orange-500 ${sizes[size]}`} />;
}

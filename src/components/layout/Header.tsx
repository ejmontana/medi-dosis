import React from 'react';
import { LABELS } from '../../utils/constants';

export function Header() {
  return (
    <header className="bg-primary-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-4">
        <h1 className="text-2xl font-bold text-center">{LABELS.APP_TITLE}</h1>
      </div>
    </header>
  );
}

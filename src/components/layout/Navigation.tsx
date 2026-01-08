import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LABELS } from '../../utils/constants';

export function Navigation() {
  const location = useLocation();

  const navItems = [
    {
      path: '/',
      label: LABELS.CALCULATOR,
      icon: '🧮',
    },
    {
      path: '/saved-medications',
      label: LABELS.SAVED_MEDICATIONS,
      icon: '💊',
    },
    {
      path: '/info',
      label: LABELS.INFO,
      icon: 'ℹ️',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-300 shadow-lg sm:relative sm:border-t-0 sm:shadow-none sm:bg-gray-100 sm:mt-8">
      <div className="container mx-auto">
        <div className="grid grid-cols-3 sm:flex sm:justify-center sm:gap-4 sm:py-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex flex-col items-center justify-center py-3 px-2 text-xs font-medium
                  transition-colors
                  ${
                    isActive
                      ? 'text-primary-600 bg-primary-50 sm:bg-primary-100'
                      : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                  }
                  sm:px-6 sm:py-2 sm:rounded-lg
                `}
              >
                <span className="text-2xl mb-1">{item.icon}</span>
                <span className="text-xs">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

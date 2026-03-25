/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Home from './components/Home';
import Reader from './components/Reader';
import Creator from './components/Creator';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Comic } from './types';
import { BookOpen } from 'lucide-react';
import { get, set } from 'idb-keyval';

export default function App() {
  const [view, setView] = useState<'home' | 'reader' | 'creator'>('home');
  const [comics, setComics] = useState<Comic[]>([]);
  const [selectedComic, setSelectedComic] = useState<Comic | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from IndexedDB
  useEffect(() => {
    get('ai-comics')
      .then((val) => {
        if (val) {
          setComics(val);
        }
        setIsLoaded(true);
      })
      .catch((e) => {
        console.error('Failed to load comics from IndexedDB', e);
        setIsLoaded(true);
      });
  }, []);

  // Save to IndexedDB
  useEffect(() => {
    if (isLoaded) {
      set('ai-comics', comics).catch((e) => {
        console.error('Failed to save comics to IndexedDB', e);
      });
    }
  }, [comics, isLoaded]);

  const handleCreateNew = () => {
    setView('creator');
  };

  const handleSelectComic = (comic: Comic) => {
    setSelectedComic(comic);
    setView('reader');
  };

  const handleCreated = (comic: Comic) => {
    setComics([comic, ...comics]);
    setView('home');
  };

  const handleCloseReader = () => {
    setSelectedComic(null);
    setView('home');
  };

  const handleCancelCreator = () => {
    setView('home');
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
        {/* Navigation Bar */}
        <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <div 
              className="flex items-center gap-2 cursor-pointer group"
              onClick={() => setView('home')}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                AI 漫画网
              </span>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="py-8">
          {view === 'home' && (
            <Home
              comics={comics}
              onSelectComic={handleSelectComic}
              onCreateNew={handleCreateNew}
            />
          )}
          {view === 'creator' && (
            <Creator onCreated={handleCreated} onCancel={handleCancelCreator} />
          )}
        </main>

        {/* Fullscreen Reader */}
        {view === 'reader' && selectedComic && (
          <Reader comic={selectedComic} onClose={handleCloseReader} />
        )}
      </div>
    </ErrorBoundary>
  );
}

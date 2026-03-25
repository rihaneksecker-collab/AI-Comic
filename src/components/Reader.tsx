import { useState } from 'react';
import { Comic } from '../types';
import { ChevronLeft, ChevronRight, X, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ReaderProps {
  comic: Comic;
  onClose: () => void;
}

export default function Reader({ comic, onClose }: ReaderProps) {
  const [currentPage, setCurrentPage] = useState(0);

  const handleNext = () => {
    if (currentPage < comic.panels.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const panel = comic.panels[currentPage];

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-4 text-white/80 border-b border-white/10">
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-medium">{comic.title}</h2>
          <span className="text-sm text-white/50 ml-4">
            {currentPage + 1} / {comic.panels.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Reader Area */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-4xl max-h-full p-4 flex flex-col items-center justify-center h-full"
          >
            <div className="relative max-h-[80vh] w-full flex justify-center items-center group">
              <img
                src={panel.imageUrl}
                alt={`Page ${currentPage + 1}`}
                className="max-h-full max-w-full object-contain rounded-lg shadow-2xl border border-white/10"
                referrerPolicy="no-referrer"
              />
              
              {/* Dialogue Overlay */}
              {panel.dialogue && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-11/12 max-w-2xl bg-black/80 backdrop-blur-md text-white p-4 rounded-xl border border-white/20 shadow-xl">
                  <p className="text-lg md:text-xl text-center leading-relaxed font-serif">
                    {panel.dialogue}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Controls */}
        <button
          onClick={handlePrev}
          disabled={currentPage === 0}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-4 bg-black/50 hover:bg-black/80 text-white rounded-full disabled:opacity-20 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
        <button
          onClick={handleNext}
          disabled={currentPage === comic.panels.length - 1}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-4 bg-black/50 hover:bg-black/80 text-white rounded-full disabled:opacity-20 disabled:cursor-not-allowed transition-all"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-white/10 w-full">
        <div
          className="h-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${((currentPage + 1) / comic.panels.length) * 100}%` }}
        />
      </div>
    </div>
  );
}

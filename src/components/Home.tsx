import { Comic } from '../types';
import { BookOpen, PlusCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface HomeProps {
  comics: Comic[];
  onSelectComic: (comic: Comic) => void;
  onCreateNew: () => void;
}

export default function Home({ comics, onSelectComic, onCreateNew }: HomeProps) {
  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          <BookOpen className="w-8 h-8 text-indigo-600" />
          我的漫画库
        </h1>
        <button
          onClick={onCreateNew}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-full hover:bg-indigo-700 transition-colors shadow-md"
        >
          <PlusCircle className="w-5 h-5" />
          <span>创建漫画</span>
        </button>
      </div>

      {comics.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
            <BookOpen className="w-12 h-12 text-indigo-300" />
          </div>
          <h2 className="text-xl font-medium text-gray-600 mb-2">还没有漫画</h2>
          <p className="text-gray-400 mb-6">点击右上角按钮，使用 AI 创作你的第一本漫画吧！</p>
          <button
            onClick={onCreateNew}
            className="bg-indigo-600 text-white px-6 py-3 rounded-full hover:bg-indigo-700 transition-colors shadow-md"
          >
            开始创作
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {comics.map((comic, index) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              key={comic.id}
              onClick={() => onSelectComic(comic)}
              className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer group border border-gray-100 flex flex-col h-full"
            >
              <div className="aspect-[3/4] relative overflow-hidden bg-gray-100">
                <img
                  src={comic.coverUrl}
                  alt={comic.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <span className="text-white font-medium flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    阅读
                  </span>
                </div>
              </div>
              <div className="p-4 flex-grow flex flex-col justify-between">
                <h3 className="font-bold text-lg text-gray-800 line-clamp-2">{comic.title}</h3>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(comic.createdAt).toLocaleDateString('zh-CN')}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Comic, ComicPanel } from '../types';
import { generateComicScript, generateImage } from '../services/geminiService';
import { Loader2, Sparkles, Wand2, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface CreatorProps {
  onCreated: (comic: Comic) => void;
  onCancel: () => void;
}

const STYLES = [
  { id: 'anime', name: '日系动漫', desc: '色彩鲜艳，线条流畅的日系风格' },
  { id: 'watercolor', name: '清新水彩', desc: '柔和的水彩画风，适合治愈系故事' },
  { id: 'cyberpunk', name: '赛博朋克', desc: '霓虹灯光，未来科技感' },
  { id: 'ink', name: '水墨国风', desc: '传统中国水墨画风格' },
  { id: 'comic-book', name: '美漫风格', desc: '粗线条，高对比度的美式漫画' },
];

export default function Creator({ onCreated, onCancel }: CreatorProps) {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState(STYLES[0].id);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState({ step: '', percent: 0 });

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    try {
      setProgress({ step: '正在构思剧本...', percent: 10 });
      const script = await generateComicScript(prompt, STYLES.find(s => s.id === style)?.name || style);
      
      const panels: ComicPanel[] = [];
      const totalPanels = script.panels.length;
      
      for (let i = 0; i < totalPanels; i++) {
        setProgress({ step: `正在绘制第 ${i + 1}/${totalPanels} 页...`, percent: 10 + ((i + 1) / totalPanels) * 80 });
        const panelData = script.panels[i];
        const imageUrl = await generateImage(panelData.description);
        panels.push({
          imageUrl,
          dialogue: panelData.dialogue,
          description: panelData.description,
        });
      }

      setProgress({ step: '正在装订成册...', percent: 95 });
      
      if (panels.length === 0) {
        throw new Error("未能生成任何漫画画面");
      }

      const newComic: Comic = {
        id: Date.now().toString(),
        title: script.title,
        coverUrl: panels[0].imageUrl,
        panels,
        createdAt: Date.now(),
      };

      setProgress({ step: '完成！', percent: 100 });
      setTimeout(() => onCreated(newComic), 500);

    } catch (error) {
      console.error("Generation failed:", error);
      alert("生成失败，请稍后重试。");
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <button
        onClick={onCancel}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-8 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        返回漫画库
      </button>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-8 text-white">
          <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
            <Wand2 className="w-8 h-8" />
            AI 漫画工坊
          </h1>
          <p className="text-indigo-100">输入你的故事想法，AI 将为你自动生成完整的漫画本。</p>
        </div>

        <div className="p-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                故事大纲
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="例如：一只梦想成为宇航员的橘猫，在朋友们的帮助下造出了一艘纸板火箭..."
                className="w-full h-32 p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
                disabled={isGenerating}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                选择画风
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {STYLES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStyle(s.id)}
                    disabled={isGenerating}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      style === s.id
                        ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                        : 'border-gray-100 hover:border-indigo-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-medium text-gray-800 mb-1">{s.name}</div>
                    <div className="text-xs text-gray-500">{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100">
              {isGenerating ? (
                <div className="space-y-4">
                  <div className="flex justify-between text-sm font-medium text-indigo-600">
                    <span>{progress.step}</span>
                    <span>{Math.round(progress.percent)}%</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress.percent}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleGenerate}
                  disabled={!prompt.trim()}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-6 h-6" />
                  开始创作漫画
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

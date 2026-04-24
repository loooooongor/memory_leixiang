
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Category, Card, AppMode } from './types';
import { INITIAL_DATA } from './constants';
import FlashcardView from './components/FlashcardView';
import QuizView from './components/QuizView';
import ListView from './components/ListView';

import AssociationView from './components/AssociationView';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.VIEW);
  const [cards, setCards] = useState<Card[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadInitialData = useCallback(() => {
    const initial: Card[] = INITIAL_DATA.map((d, i) => ({
      ...d,
      id: `card-${i}`,
      mastered: false,
    }));
    setCards(initial);
    localStorage.setItem('manwu_cards_v2', JSON.stringify(initial));
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('manwu_cards_v2');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Automatically update if data count is different or if forced update is needed
      // We check INITIAL_DATA.length to ensure we have all items
      if (parsed.length !== INITIAL_DATA.length) {
        loadInitialData();
      } else {
        setCards(parsed);
      }
    } else {
      loadInitialData();
    }
  }, [loadInitialData]);

  useEffect(() => {
    if (cards.length > 0) {
      localStorage.setItem('manwu_cards_v2', JSON.stringify(cards));
    }
  }, [cards]);

  const toggleMastered = useCallback((id: string) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, mastered: !c.mastered } : c));
  }, []);

  const filteredCards = useMemo(() => {
    return cards.filter(card => {
      const matchCategory = selectedCategory === 'ALL' || card.category === selectedCategory;
      const matchSearch = card.front.includes(searchQuery) || card.back.includes(searchQuery);
      return matchCategory && matchSearch;
    });
  }, [cards, selectedCategory, searchQuery]);

  const categories = Object.values(Category);
  const catMap: Record<string, string> = {
    '地支類象': '地支',
    '八卦類象': '八卦',
    '天干類象': '天干',
    '十二神將': '神將',
    '六親類象': '六親',
    '十二長生': '長生',
    '作用關係': '關係',
    '爻位類象': '爻位',
    '神煞': '神煞',
    '二十八星宿': '星宿'
  };

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-stone-800 flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-stone-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-bold">萬物類象記憶</h1>
              <p className="text-xs text-stone-400">系統化玄學類象訓練</p>
            </div>
          </div>
          
          <div className="flex bg-stone-100 rounded-xl p-1">
            <button 
              onClick={() => setMode(AppMode.VIEW)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === AppMode.VIEW ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}
            >檢視</button>
            <button 
              onClick={() => setMode(AppMode.LEARN)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === AppMode.LEARN ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}
            >學習</button>
            <button 
              onClick={() => setMode(AppMode.ASSOCIATE)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === AppMode.ASSOCIATE ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}
            >取象</button>
            <button 
              onClick={() => setMode(AppMode.QUIZ)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === AppMode.QUIZ ? 'bg-white shadow-sm text-stone-900 ring-1 ring-stone-900' : 'text-stone-500 hover:text-stone-700'}`}
            >測驗</button>
          </div>
        </div>
      </header>

      {/* Search & Categories */}
      <div className="max-w-6xl mx-auto w-full px-6 pt-8 space-y-6">
        {mode !== AppMode.QUIZ && mode !== AppMode.ASSOCIATE && (
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">🔍</span>
            <input 
              type="text"
              placeholder="搜尋名稱或類象..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-stone-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-stone-400 outline-none shadow-sm text-lg"
            />
          </div>
        )}

        {mode !== AppMode.ASSOCIATE && (
          <div className="flex flex-wrap gap-2 justify-center">
            <button 
              onClick={() => setSelectedCategory('ALL')}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${selectedCategory === 'ALL' ? 'bg-stone-800 border-stone-800 text-white shadow-md' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'}`}
            >全部</button>
            {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${selectedCategory === cat ? 'bg-stone-800 border-stone-800 text-white shadow-md' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'}`}
              >{catMap[cat] || cat}</button>
            ))}
          </div>
        )}
      </div>

      {/* Main Area */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-6">
        {mode === AppMode.VIEW && <ListView cards={filteredCards} onToggleMastered={toggleMastered} />}
        {mode === AppMode.LEARN && <FlashcardView cards={filteredCards} onToggleMastered={toggleMastered} selectedCategory={selectedCategory} />}
        {mode === AppMode.QUIZ && <QuizView cards={filteredCards.length > 0 ? filteredCards : cards} category={selectedCategory} />}
        {mode === AppMode.ASSOCIATE && <AssociationView cards={cards} />}
      </main>
    </div>
  );
};

export default App;

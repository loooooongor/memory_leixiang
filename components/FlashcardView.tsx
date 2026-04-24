
import React, { useState, useEffect } from 'react';
import { Card, Category } from '../types';

interface FlashcardViewProps {
  cards: Card[];
  onToggleMastered: (id: string) => void;
  selectedCategory: Category | 'ALL';
}

const FlashcardView: React.FC<FlashcardViewProps> = ({ cards, onToggleMastered, selectedCategory }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [cards, selectedCategory]);

  if (cards.length === 0) return null;

  const currentCard = cards[currentIndex];

  return (
    <div className="flex flex-col items-center py-6 max-w-4xl mx-auto">
      <div className="mb-6 flex justify-between w-full text-stone-400 text-sm font-medium px-4">
        <span>剩餘複習: {cards.length - currentIndex} 張</span>
        <span>分類: {currentCard.category}</span>
      </div>

      <div 
        className="w-full aspect-[4/3] max-h-[500px] perspective-1000 cursor-pointer mb-12"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`relative w-full h-full transition-transform duration-700 preserve-3d shadow-[0_20px_50px_rgba(0,0,0,0.05)] rounded-[3rem] ${isFlipped ? 'rotate-y-180' : ''}`}>
          {/* Front */}
          <div className="absolute inset-0 bg-white backface-hidden rounded-[3rem] flex flex-col items-center justify-center p-12 text-center">
            <h2 className="text-8xl font-bold text-stone-800 mb-8">{currentCard.front}</h2>
            <p className="text-stone-300 text-lg">點擊翻面</p>
          </div>
          
          {/* Back */}
          <div className="absolute inset-0 bg-white rotate-y-180 backface-hidden rounded-[3rem] flex flex-col items-center justify-center p-12 overflow-auto">
            <div className="space-y-6 w-full">
              {currentCard.back.split(/[。]/).filter(t => t.trim()).map((block, bi) => (
                <div key={bi} className="flex flex-wrap gap-3 justify-center">
                  {block.split(/[，、；,;]/).filter(t => t.trim()).map((tag, i) => (
                    <span key={i} className="px-5 py-3 bg-stone-50 text-stone-700 rounded-2xl text-xl font-medium border border-stone-100">
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <div className="mt-12 flex gap-4">
              <button 
                onClick={(e) => { e.stopPropagation(); onToggleMastered(currentCard.id); }}
                className={`px-6 py-2 rounded-full border transition-all ${currentCard.mastered ? 'bg-green-500 border-green-500 text-white' : 'border-stone-200 text-stone-400'}`}
              >已掌握</button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        <button 
          onClick={() => { setIsFlipped(false); setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length); }}
          className="w-16 h-16 rounded-full bg-white shadow-md hover:scale-105 transition-all flex items-center justify-center text-2xl"
        >←</button>
        <button 
          onClick={() => { setIsFlipped(false); setCurrentIndex((prev) => (prev + 1) % cards.length); }}
          className="w-16 h-16 rounded-full bg-stone-900 text-white shadow-lg hover:scale-105 transition-all flex items-center justify-center text-2xl"
        >→</button>
      </div>
    </div>
  );
};

export default FlashcardView;

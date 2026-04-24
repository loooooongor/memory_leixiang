
import React, { useMemo } from 'react';
import { Card } from '../types';

interface ListViewProps {
  cards: Card[];
  onToggleMastered: (id: string) => void;
}

const ListView: React.FC<ListViewProps> = ({ cards, onToggleMastered }) => {
  const groupedCards = useMemo(() => {
    const groups: Record<string, Card[]> = {};
    cards.forEach(card => {
      if (!groups[card.category]) {
        groups[card.category] = [];
      }
      groups[card.category].push(card);
    });
    return groups;
  }, [cards]);

  return (
    <div className="space-y-12 pb-20">
      {(Object.entries(groupedCards) as [string, Card[]][]).map(([category, catCards]) => (
        <div key={category} className="space-y-6">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-stone-800">{category}</h2>
            <div className="flex-1 h-px bg-stone-200"></div>
            <span className="text-stone-400 text-sm">{catCards.length} 項</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {catCards.map(card => (
              <div key={card.id} className="bg-white rounded-[2rem] p-8 border border-stone-100 shadow-sm flex flex-col h-full relative group hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-stone-300 text-[10px] font-black tracking-widest uppercase">{card.category}</span>
                  <button 
                    onClick={() => onToggleMastered(card.id)}
                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all ${card.mastered ? 'bg-green-500 border-green-500 text-white' : 'border-stone-200 text-transparent hover:border-stone-400'}`}
                  >✓</button>
                </div>
                
                <h3 className="text-4xl font-bold text-stone-900 mb-6">{card.front}</h3>
                
                <div className="space-y-4">
                  {/* Split by full stops first to keep logical blocks together */}
                  {card.back.split(/[。]/).filter(t => t.trim()).map((block, bi) => (
                    <div key={bi} className="flex flex-wrap gap-2">
                       {block.split(/[，、；,;]/).filter(t => t.trim()).map((tag, i) => (
                        <span 
                          key={i} 
                          className="px-3 py-1.5 bg-stone-50 text-stone-600 rounded-lg text-sm border border-stone-100"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ListView;

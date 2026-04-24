
import React, { useState, useMemo } from 'react';
import { Card, Category } from '../types';

interface AssociationViewProps {
  cards: Card[];
}

const AssociationView: React.FC<AssociationViewProps> = ({ cards }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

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

  const selectedCards = useMemo(() => 
    cards.filter(c => selectedIds.includes(c.id)),
  [cards, selectedIds]);

  const toggleCard = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const cardMeanings = useMemo(() => {
    return selectedCards.map(card => {
      // For more comprehensive tag extraction, we split by common characters but don't remove markers like "取法：" 
      // unless they are explicitly requested to be removed. 
      // The user wants "完整顯示所有意思", so I'll be careful.
      const tags = card.back.split(/[，、；,;。]/).map(t => t.trim()).filter(t => t.length > 0);
      return { id: card.id, front: card.front, tags };
    });
  }, [selectedCards]);

  const tagStats = useMemo(() => {
    const stats: Record<string, { count: number; cardIds: string[] }> = {};
    cardMeanings.forEach(cm => {
      cm.tags.forEach(tag => {
        // We look for partial matches or exact matches for overlap
        // For now exact match on the "meaning" tag
        if (!stats[tag]) {
          stats[tag] = { count: 0, cardIds: [] };
        }
        stats[tag].count += 1;
        stats[tag].cardIds.push(cm.id);
      });
    });
    return stats;
  }, [cardMeanings]);

  const groupedCards = useMemo(() => {
    const groups: Record<string, Card[]> = {};
    cards.forEach(card => {
      if (!groups[card.category]) {
        groups[card.category] = [];
      }
      groups[card.category].push(card);
    });
    
    // Sort groups according to user requested order
    const categoryOrder = [
      Category.LIU_QIN,
      Category.SHEN_JIANG,
      Category.DI_ZHI,
      Category.YAO_WEI,
      Category.CHANG_SHENG,
      Category.GUAN_XI,
      Category.BA_GUA,
      Category.TIAN_GAN,
      Category.SHEN_SHA,
      Category.XING_SU
    ];

    const sortedEntries = (Object.entries(groups) as [Category, Card[]][]).sort((a, b) => {
      return categoryOrder.indexOf(a[0]) - categoryOrder.indexOf(b[0]);
    });

    return sortedEntries;
  }, [cards]);

  const colors = [
    'bg-blue-500', 'bg-red-500', 'bg-green-500', 'bg-amber-500', 
    'bg-purple-500', 'bg-pink-500', 'bg-teal-500', 'bg-indigo-500'
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-[calc(100vh-120px)]">
      {/* Left: Card Selection */}
      <div className="w-full lg:w-96 flex flex-col bg-white rounded-3xl border border-stone-100 shadow-sm overflow-hidden border-r">
        <div className="p-4 border-b border-stone-50">
          <input 
            type="text"
            placeholder="搜尋名稱..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-stone-50 border-none rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-stone-200 outline-none text-sm"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {groupedCards.map(([category, catCards]) => {
            const visibleCards = catCards.filter(c => 
              !searchQuery || c.front.includes(searchQuery) || c.back.includes(searchQuery)
            );
            if (visibleCards.length === 0) return null;

            return (
              <div key={category} className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-3 bg-stone-800 rounded-full"></div>
                  <h4 className="text-xs font-bold text-stone-900">{catMap[category] || category}</h4>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-4 gap-1.5">
                  {visibleCards.map(card => {
                    const isSelected = selectedIds.includes(card.id);
                    const colorIndex = selectedIds.indexOf(card.id);
                    // Remove parentheses and their content from the front label
                    const cleanLabel = card.front.replace(/[（(].*?[）)]/g, '').trim();
                    
                    return (
                      <button
                        key={card.id}
                        onClick={() => toggleCard(card.id)}
                        title={card.front}
                        className={`min-h-[2.5rem] px-2 py-1 flex items-center justify-center rounded-lg text-xs font-bold transition-all border ${
                          isSelected 
                            ? `${colors[colorIndex % colors.length]} text-white border-transparent shadow-lg scale-90` 
                            : 'bg-white border-stone-100 text-stone-500 hover:border-stone-400 hover:bg-stone-50'
                        }`}
                      >
                        {cleanLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Analysis Area */}
      <div className="w-full lg:w-2/3 flex flex-col gap-6 overflow-y-auto pr-2">
        {selectedIds.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-stone-300 py-20">
            <div className="text-6xl mb-4">🔍</div>
            <p>請從左側選擇類象進行對比分析</p>
          </div>
        ) : (
          <>
            {/* Common Meanings (The "Overlap") */}
            <div className="bg-stone-900 text-white rounded-3xl p-8 shadow-xl">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <span className="w-2 h-6 bg-amber-400 rounded-full"></span>
                共同象意 (交集)
              </h3>
              <div className="flex flex-wrap gap-3">
                {Object.entries(tagStats)
                  .filter(([_, stat]) => stat.count > 1)
                  .sort((a, b) => b[1].count - a[1].count)
                  .map(([tag, stat]) => (
                    <div key={tag} className="group relative">
                      <div className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl border border-white/10 transition-all flex items-center gap-2">
                        <span className="font-bold text-lg">{tag}</span>
                        <span className="bg-amber-400 text-stone-900 text-[10px] font-black px-1.5 py-0.5 rounded-md">
                          {stat.count}
                        </span>
                      </div>
                      {/* Tooltip showing which cards have this tag */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                        <div className="bg-white text-stone-900 text-xs py-2 px-3 rounded-lg shadow-xl whitespace-nowrap border border-stone-100">
                          存在於: {stat.cardIds.map(id => cards.find(c => c.id === id)?.front).join(', ')}
                        </div>
                      </div>
                    </div>
                  ))}
                {Object.values(tagStats).filter(s => s.count > 1).length === 0 && (
                  <p className="text-stone-500 italic">目前選中的類象尚無共同象意</p>
                )}
              </div>
            </div>

            {/* Individual Card Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cardMeanings.map((cm, idx) => (
                <div key={cm.id} className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-3 h-3 rounded-full ${colors[idx % colors.length]}`}></div>
                    <h4 className="text-xl font-bold">{cm.front}</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {cm.tags.map((tag, i) => {
                      const isCommon = tagStats[tag].count > 1;
                      return (
                        <span 
                          key={i} 
                          className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                            isCommon 
                              ? 'bg-amber-50 text-amber-700 border border-amber-100 font-bold' 
                              : 'bg-stone-50 text-stone-500 border border-transparent'
                          }`}
                        >
                          {tag}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AssociationView;

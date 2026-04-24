
import React, { useState } from 'react';
import { Card, QuizQuestion, Category } from '../types';

interface QuizViewProps {
  cards: Card[];
  category: Category | 'ALL';
}

const QuizView: React.FC<QuizViewProps> = ({ cards, category }) => {
  const [isStarted, setIsStarted] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const startQuiz = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 10);
    const newQuestions: QuizQuestion[] = selected.map(card => {
      const distractors = cards.filter(c => c.id !== card.id).sort(() => Math.random() - 0.5).slice(0, 3).map(c => c.front);
      return {
        id: card.id,
        type: 'choice',
        question: card.back,
        answer: card.front,
        options: [card.front, ...distractors].sort(() => Math.random() - 0.5),
        category: card.category
      };
    });
    setQuestions(newQuestions);
    setScore(0);
    setCurrentIndex(0);
    setShowResult(false);
    setIsStarted(true);
    setFeedback(null);
  };

  const handleAnswer = (option: string) => {
    if (feedback) return;
    const isCorrect = option === questions[currentIndex].answer;
    setFeedback(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) setScore(s => s + 1);
    setTimeout(() => {
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(i => i + 1);
        setFeedback(null);
      } else {
        setShowResult(true);
      }
    }, 1200);
  };

  if (!isStarted) {
    return (
      <div className="flex flex-col items-center py-20">
        <div className="bg-white rounded-[3rem] p-12 shadow-sm border border-stone-100 max-w-lg w-full text-center">
          <h2 className="text-3xl font-bold mb-6">準備好開始測驗嗎？</h2>
          <p className="text-stone-500 mb-10">將從目前選中的分類中抽選 10 題</p>
          <button onClick={startQuiz} className="w-full bg-stone-900 text-white py-5 rounded-2xl font-bold text-xl hover:scale-[1.02] transition-all">開始測驗</button>
        </div>
      </div>
    );
  }

  if (showResult) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <div className="text-7xl mb-6">🎉</div>
        <h2 className="text-4xl font-bold mb-4">測驗結束</h2>
        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-stone-100 mb-8 w-64">
          <p className="text-stone-400 mb-1">您的得分</p>
          <p className="text-6xl font-black text-stone-900">{score * 10}</p>
        </div>
        <button onClick={() => setIsStarted(false)} className="bg-stone-900 text-white px-10 py-4 rounded-xl font-bold">回到檢視</button>
      </div>
    );
  }

  const q = questions[currentIndex];
  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="bg-white rounded-[2rem] p-6 mb-6 shadow-sm border border-stone-100 flex justify-between items-center">
        <span className="font-bold">測驗得分: {score} / {currentIndex}</span>
        <button onClick={() => setIsStarted(false)} className="text-stone-400 text-sm hover:text-stone-900">重置分數</button>
      </div>

      <div className="bg-white rounded-[3rem] p-12 shadow-sm border border-stone-100 mb-10 text-center">
        <p className="text-stone-400 text-sm mb-6 font-medium">以下類象屬於哪個項目？</p>
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          {q.question.split(/[，、；,;]/).slice(0, 10).map((tag, i) => (
            <span key={i} className="px-4 py-2 bg-stone-50 rounded-xl border border-stone-100 text-stone-700 font-medium">
              {tag.trim()}
            </span>
          ))}
          {q.question.split(/[，、；,;]/).length > 10 && <span className="text-stone-300">...</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {q.options?.map((opt, i) => (
          <button 
            key={i}
            onClick={() => handleAnswer(opt)}
            className={`py-8 bg-white border-2 rounded-[2rem] text-2xl font-bold transition-all
              ${feedback === null ? 'border-transparent hover:border-stone-800 shadow-sm' : 
                opt === q.answer ? 'border-green-500 bg-green-50 text-green-700' : 
                'border-red-100 bg-red-50 text-red-200'}
            `}
          >{opt}</button>
        ))}
      </div>
    </div>
  );
};

export default QuizView;

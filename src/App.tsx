import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, Trophy, RotateCcw } from 'lucide-react';
import { allData, Word, shuffle } from './data';

type Mode = 'study' | 'match' | 'quiz' | 'result' | 'level';

export default function App() {
  const [mode, setMode] = useState<Mode>('study');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFront, setIsFront] = useState(true);
  const [quizWords, setQuizWords] = useState<Word[]>([]);
  const [wrongVocab, setWrongVocab] = useState<Word[]>([]);
  const [wrongGrammar, setWrongGrammar] = useState<Word[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; type: 'correct' | 'grammar' | 'error' } | null>(null);
  const [matchRound, setMatchRound] = useState(1);
  const [matchItems, setMatchItems] = useState<{ left: Word[]; right: Word[] }>({ left: [], right: [] });
  const [selectedMatch, setSelectedMatch] = useState<{ val: string; side: 'L' | 'R' } | null>(null);
  const [matchedVals, setMatchedVals] = useState<string[]>([]);
  const [userInput, setUserInput] = useState('');

  // Initialize Study Mode
  useEffect(() => {
    if (mode === 'study') {
      setCurrentIdx(0);
      setIsFront(true);
    }
  }, [mode]);

  // Initialize Quiz Mode
  const startQuiz = (customWords?: Word[]) => {
    const pool = shuffle(customWords || allData);
    const typePool = pool.slice(0, 6).map(w => ({ ...w, qType: 'type' as const }));
    const choicePool = pool.slice(6, 15).map(w => ({ ...w, qType: 'choice' as const }));
    setQuizWords(shuffle([...typePool, ...choicePool]));
    setWrongVocab([]);
    setWrongGrammar([]);
    setCurrentIdx(0);
    setFeedback(null);
    setMode('quiz');
  };

  // Initialize Match Mode
  const startMatch = () => {
    setMatchRound(1);
    setMatchedVals([]);
    setSelectedMatch(null);
    setupMatchRound(1);
    setMode('match');
  };

  const setupMatchRound = (round: number) => {
    const roundData = shuffle(allData).slice((round - 1) * 5, round * 5);
    setMatchItems({
      left: shuffle(roundData),
      right: shuffle(roundData)
    });
    setMatchedVals([]);
  };

  const handleMatch = (val: string, side: 'L' | 'R') => {
    if (!selectedMatch) {
      setSelectedMatch({ val, side });
    } else {
      if (selectedMatch.side !== side && selectedMatch.val === val) {
        setMatchedVals(prev => [...prev, val]);
        setSelectedMatch(null);
        
        // Check if round complete
        if (matchedVals.length + 1 === 5) {
          if (matchRound < 3) {
            setTimeout(() => {
              setMatchRound(prev => prev + 1);
              setupMatchRound(matchRound + 1);
            }, 500);
          } else {
            setTimeout(() => startQuiz(), 500);
          }
        }
      } else {
        setSelectedMatch(null);
      }
    }
  };

  const checkQuiz = (ans?: string) => {
    const item = quizWords[currentIdx];
    const userVal = (ans || userInput).trim().toLowerCase();
    
    if (userVal === item.e.toLowerCase()) {
      setFeedback({ text: "정답입니다! ✨", type: 'correct' });
    } else {
      const cleanU = userVal.replace(/^(a |an )/, "");
      const cleanC = item.e.toLowerCase().replace(/^(a |an )/, "");
      
      if (item.qType === 'type' && cleanU === cleanC) {
        setFeedback({ text: `⚠️ 관사 실수! 정답: ${item.e}`, type: 'grammar' });
        setWrongGrammar(prev => [...prev, item]);
      } else {
        setFeedback({ text: `❌ 오답! 정답: ${item.e}`, type: 'error' });
        setWrongVocab(prev => [...prev, item]);
      }
    }
  };

  const nextQuiz = () => {
    if (currentIdx < quizWords.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setFeedback(null);
      setUserInput('');
    } else {
      setMode('result');
    }
  };

  const quizChoices = useMemo(() => {
    if (mode !== 'quiz' || quizWords[currentIdx]?.qType !== 'choice') return [];
    const item = quizWords[currentIdx];
    const others = shuffle(allData.filter(x => x.e !== item.e)).slice(0, 3);
    return shuffle([item.e, ...others.map(x => x.e)]);
  }, [mode, currentIdx, quizWords]);

  return (
    <div className="min-h-screen bg-[#f4f7f9] text-[#2d3436] font-sans p-5 flex flex-col items-center">
      <div className="w-full max-w-[650px]">
        {/* Mode Selector */}
        <div className="flex gap-2 mb-5">
          {(['study', 'match', 'quiz'] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                if (m === 'study') setMode('study');
                if (m === 'match') setMode('level');
                if (m === 'quiz') startQuiz();
              }}
              className={`flex-1 py-3 rounded-xl text-sm transition-all duration-300 ${
                (mode === m || (m === 'match' && mode === 'level'))
                  ? 'bg-[#5c67f2] text-white font-bold'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              {m === 'study' ? '암기모드' : m === 'match' ? '게임모드' : '테스트'}
            </button>
          ))}
        </div>

        {/* Status Bar */}
        <div className="mb-2 text-[#aaa] text-[13px] tracking-widest text-center uppercase">
          {mode === 'study' && `LEARNING [${currentIdx + 1} / 15]`}
          {mode === 'quiz' && `TEST [${currentIdx + 1} / ${quizWords.length}]`}
          {mode === 'match' && `MATCHING ROUND ${matchRound} / 3`}
          {mode === 'result' && 'RESULT'}
        </div>

        {/* Study Area */}
        {mode === 'study' && (
          <div className="bg-white p-6 rounded-[25px] shadow-lg mb-5 relative overflow-hidden">
            <div className="relative flex items-center justify-center w-full min-h-[220px]">
              <button 
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                className="absolute left-[-8px] z-10 w-9 h-9 flex items-center justify-center rounded-full bg-[#5c67f2] text-white opacity-70 hover:opacity-100 transition-opacity"
              >
                <ChevronLeft size={20} />
              </button>
              
              <motion.div
                key={currentIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => setIsFront(!isFront)}
                className={`w-full h-[180px] rounded-2xl border border-gray-100 flex flex-col items-center justify-center cursor-pointer transition-colors duration-300 holo-hover ${
                  isFront ? 'bg-white' : 'bg-[#5c67f2] text-white'
                }`}
              >
                <div className={`text-sm mb-2 font-normal ${isFront ? 'text-gray-400' : 'text-white/70'}`}>
                  {allData[currentIdx].p}
                </div>
                <div className="text-[28px] font-bold">
                  {isFront ? allData[currentIdx].k : allData[currentIdx].e}
                </div>
              </motion.div>

              <button 
                onClick={() => setCurrentIdx(prev => Math.min(allData.length - 1, prev + 1))}
                className="absolute right-[-8px] z-10 w-9 h-9 flex items-center justify-center rounded-full bg-[#5c67f2] text-white opacity-70 hover:opacity-100 transition-opacity"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <p className="text-center text-[#ccc] text-xs mt-4">클릭 시 즉시 전환</p>
          </div>
        )}

        {/* Level Area */}
        {mode === 'level' && (
          <div className="bg-white p-6 rounded-[25px] shadow-lg mb-5">
            <h3 className="text-lg font-bold text-gray-600 mb-4">난이도 선택</h3>
            <div className="space-y-3">
              {[
                { lv: 1, label: '기초 다지기', emoji: '🌿', color: 'bg-[#ebf0ff] text-[#4a5568]' },
                { lv: 2, label: '실력 쌓기', emoji: '🔥', color: 'bg-[#c2d1ff] text-[#2d3748]' },
                { lv: 3, label: '마스터 도전', emoji: '🏆', color: 'bg-[#5c67f2] text-white' }
              ].map((l) => (
                <button
                  key={l.lv}
                  onClick={startMatch}
                  className={`w-full p-5 rounded-2xl flex justify-between items-center font-bold text-lg transition-all hover:scale-[1.02] holo-hover ${l.color}`}
                >
                  <span>LV {l.lv}. {l.label}</span>
                  <span>{l.emoji}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Match Area */}
        {mode === 'match' && (
          <div className="bg-white p-6 rounded-[25px] shadow-lg mb-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-3">
                {matchItems.left.map((w, i) => (
                  <button
                    key={`left-${i}`}
                    disabled={matchedVals.includes(w.e)}
                    onClick={() => handleMatch(w.e, 'L')}
                    className={`p-4 rounded-xl border text-sm transition-all holo-hover ${
                      matchedVals.includes(w.e) ? 'invisible' : 
                      selectedMatch?.val === w.e && selectedMatch.side === 'L' ? 'bg-[#ebf0ff] border-[#5c67f2]' : 'bg-white border-gray-100 hover:border-[#5c67f2]'
                    }`}
                  >
                    {w.k}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-3">
                {matchItems.right.map((w, i) => (
                  <button
                    key={`right-${i}`}
                    disabled={matchedVals.includes(w.e)}
                    onClick={() => handleMatch(w.e, 'R')}
                    className={`p-4 rounded-xl border text-sm transition-all holo-hover ${
                      matchedVals.includes(w.e) ? 'invisible' : 
                      selectedMatch?.val === w.e && selectedMatch.side === 'R' ? 'bg-[#ebf0ff] border-[#5c67f2]' : 'bg-white border-gray-100 hover:border-[#5c67f2]'
                    }`}
                  >
                    {w.e}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Quiz Area */}
        {mode === 'quiz' && (
          <div className="bg-white p-6 rounded-[25px] shadow-lg mb-5">
            <div className="text-[22px] font-bold text-center mb-5 p-5">
              [{quizWords[currentIdx]?.k}] 영어로?
            </div>

            {quizWords[currentIdx]?.qType === 'type' ? (
              <div className={feedback ? 'hidden' : 'block'}>
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && checkQuiz()}
                  placeholder="정답 입력"
                  autoFocus
                  className="w-full p-4 text-[22px] border-2 border-[#eef0ff] rounded-2xl text-center outline-none mb-4"
                />
                <button
                  onClick={() => checkQuiz()}
                  className="w-full p-4 bg-[#5c67f2] text-white rounded-2xl font-bold transition-all holo-hover"
                >
                  확인
                </button>
              </div>
            ) : (
              <div className={`grid gap-2 ${feedback ? 'hidden' : 'block'}`}>
                {quizChoices.map((choice, i) => (
                  <button
                    key={i}
                    onClick={() => checkQuiz(choice)}
                    className="w-full p-4 bg-white border border-gray-100 rounded-xl text-sm hover:border-[#5c67f2] hover:bg-[#ebf0ff] transition-all holo-hover"
                  >
                    {choice}
                  </button>
                ))}
              </div>
            )}

            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-4 p-4 rounded-xl text-center font-medium ${
                  feedback.type === 'correct' ? 'bg-[#e3f9e5] text-[#27ae60]' :
                  feedback.type === 'grammar' ? 'bg-[#fff9f0] text-[#f39c12]' : 'bg-[#ffe3e3] text-[#e74c3c]'
                }`}
              >
                {feedback.text}
              </motion.div>
            )}

            {feedback && (
              <button
                onClick={nextQuiz}
                className="mt-3 w-full p-4 bg-[#333] text-white rounded-2xl font-bold hover:opacity-90 transition-all holo-hover"
              >
                다음 문제
              </button>
            )}
          </div>
        )}

        {/* Result Area */}
        {mode === 'result' && (
          <div className="bg-white p-6 rounded-[25px] shadow-lg mb-5">
            <div className="flex flex-col items-center mb-6">
              <Trophy size={48} className="text-yellow-500 mb-2" />
              <h2 className="text-2xl font-bold text-center">
                전체 {quizWords.length}문제 중 {quizWords.length - (new Set([...wrongVocab, ...wrongGrammar])).size}문제 성공!
              </h2>
            </div>

            <div className="bg-[#fff1f1] p-4 rounded-2xl mb-3">
              <div className="flex items-center gap-2 font-bold text-[#ff7675] mb-2">
                <AlertCircle size={18} />
                <span>❌ 틀린 단어 (뜻 오답)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {wrongVocab.length > 0 ? (
                  Array.from(new Set(wrongVocab.map(w => w.k))).map((k, i) => (
                    <span key={i} className="bg-white border border-gray-200 px-3 py-1 rounded-lg text-xs">
                      {k}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-400 text-sm">틀린 단어가 없습니다! ✨</span>
                )}
              </div>
            </div>

            <div className="bg-[#fff9f0] p-4 rounded-2xl mb-6">
              <div className="flex items-center gap-2 font-bold text-[#f39c12] mb-2">
                <CheckCircle2 size={18} />
                <span>⚠️ 주의! 관사 실수 (a/an)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {wrongGrammar.length > 0 ? (
                  Array.from(new Set(wrongGrammar.map(w => w.k))).map((k, i) => (
                    <span key={i} className="bg-white border border-gray-200 px-3 py-1 rounded-lg text-xs">
                      {k}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-400 text-sm">관사 실수가 없습니다! ✨</span>
                )}
              </div>
            </div>

            {(wrongVocab.length > 0 || wrongGrammar.length > 0) && (
              <button
                onClick={() => startQuiz([...new Set([...wrongVocab, ...wrongGrammar])])}
                className="w-full p-4 bg-[#ff7675] text-white rounded-2xl font-bold mb-3 flex items-center justify-center gap-2 hover:opacity-90 transition-all holo-hover"
              >
                <RotateCcw size={20} />
                틀린 것만 다시 풀기
              </button>
            )}

            <button
              onClick={() => window.location.reload()}
              className="w-full p-4 bg-[#333] text-white rounded-2xl font-bold opacity-70 hover:opacity-100 transition-all"
            >
              처음부터 다시하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

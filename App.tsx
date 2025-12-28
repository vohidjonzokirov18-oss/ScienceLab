
import React, { useState, useEffect } from 'react';
import { Calculation, CalculationType, AppSection, ChemicalFormula, MathFormula, UnitCategory, Scientist } from './types';
import { solveMathProblem, getNumberInsight, searchScientist, generateScientistImage } from './services/geminiService';

const POPULAR_CHEM_FORMULAS: ChemicalFormula[] = [
  { name: 'Suv', formula: 'H₂O', category: 'Oksid' },
  { name: 'Osh tuzi', formula: 'NaCl', category: 'Tuz' },
  { name: 'Sulfat kislota', formula: 'H₂SO₄', category: 'Kislota' },
  { name: 'Glyukoza', formula: 'C₆H₁₂O₆', category: 'Organik' },
  { name: 'Uglerod dioksid', formula: 'CO₂', category: 'Oksid' },
  { name: 'Ammiak', formula: 'NH₃', category: 'Gidrid' },
];

const SECTION_LABELS: Record<AppSection, string> = {
  math: 'Matematika',
  chemistry: 'Kimyo',
  units: 'O\'lchovlar',
  scientists: 'Olimlar'
};

const App: React.FC = () => {
  const [userName, setUserName] = useState<string>('');
  const [userSurname, setUserSurname] = useState<string>('');
  const [isRegistered, setIsRegistered] = useState<boolean>(false);
  const [isStarted, setIsStarted] = useState<boolean>(false);
  
  const [activeSection, setActiveSection] = useState<AppSection>('math');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  
  const [calcType, setCalcType] = useState<CalculationType>('square');
  const [inputValue, setInputValue] = useState<string>('');
  const [result, setResult] = useState<number | null>(null);
  const [aiFact, setAiFact] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [problemText, setProblemText] = useState<string>('');
  const [solution, setSolution] = useState<string>('');

  const [scientistQuery, setScientistQuery] = useState('');
  const [searchedScientists, setSearchedScientists] = useState<Scientist[]>([]);
  const [isSearchingScientist, setIsSearchingScientist] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [selectedScientist, setSelectedScientist] = useState<Scientist | null>(null);

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  const handleCalculate = async () => {
    const num = parseFloat(inputValue);
    if (isNaN(num)) return;
    setIsLoading(true);
    const res = calcType === 'square' ? num * num : num * num * num;
    setResult(res);
    try {
      const fact = await getNumberInsight(num, calcType);
      setAiFact(fact);
    } catch (e) {
      setAiFact("Matematika olami juda qiziq faktlarga boy!");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSolve = async () => {
    if (!problemText) return;
    setIsLoading(true);
    try {
      const res = await solveMathProblem(problemText);
      setSolution(res);
    } catch (e) {
      setSolution("Xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleScientistSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scientistQuery.trim()) return;

    setIsSearchingScientist(true);
    try {
      const data = await searchScientist(scientistQuery);
      setIsGeneratingImage(true);
      const avatarUrl = await generateScientistImage(data.imagePrompt);
      setIsGeneratingImage(false);

      const newScientist: Scientist = {
        id: Date.now().toString(),
        name: data.name,
        period: data.period,
        discovery: data.discovery,
        formula: data.formula,
        description: data.description,
        fullBiography: data.fullBiography,
        majorWorks: data.majorWorks,
        legacy: data.legacy,
        avatar: avatarUrl
      };
      setSearchedScientists([newScientist, ...searchedScientists]);
      setScientistQuery('');
    } catch (error) {
      alert("Ma'lumot topishda xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring.");
    } finally {
      setIsSearchingScientist(false);
      setIsGeneratingImage(false);
    }
  };

  // 1. Ro'yxatdan o'tish oynasi
  if (!isRegistered) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 animate-in fade-in">
        <div className="card w-full max-w-md p-10 border-2">
          <div className="mb-10 text-center">
            <div className="w-16 h-16 bg-black dark:bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-3xl font-black mx-auto mb-6 shadow-xl">S</div>
            <h2 className="text-2xl font-black uppercase tracking-tighter dark:text-white">Talaba Ma'lumotlari</h2>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-2">Laboratoriyaga kirish uchun identifikatsiya</p>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest mb-2 block opacity-50 dark:text-white">Ismingiz</label>
              <input 
                type="text" 
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Vohidjon"
                className="input-field w-full font-bold text-lg"
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest mb-2 block opacity-50 dark:text-white">Familiyangiz</label>
              <input 
                type="text" 
                value={userSurname}
                onChange={(e) => setUserSurname(e.target.value)}
                placeholder="Zokirov"
                className="input-field w-full font-bold text-lg"
              />
            </div>
            <button 
              disabled={!userName || !userSurname}
              onClick={() => setIsRegistered(true)}
              className="w-full py-5 bg-black dark:bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest shadow-xl disabled:opacity-30 active:translate-y-1 transition-all"
            >
              Tasdiqlash
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Kutib olish oynasi (Welcome Screen)
  if (!isStarted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
        <div className="mb-12 space-y-6 max-w-3xl">
          <div className="flex justify-center gap-6 mb-8 text-6xl md:text-7xl opacity-30 grayscale">
            <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>⚛️</span>
            <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>🧪</span>
            <span className="animate-bounce" style={{ animationDelay: '0.5s' }}>🔭</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter dark:text-white leading-tight">
            Salom <span className="text-indigo-600 dark:text-indigo-400">{userName}</span>, xush kelibsiz!
          </h2>
          <p className="text-xl md:text-3xl font-bold dark:text-slate-300 max-w-2xl mx-auto leading-snug">
            Siz bilan birgalikda ko'plab bilimlarni o'zlashtiramiz. <br />
            <span className="opacity-50">Yosh olim, sizni buyuk ishlar kutmoqda.</span>
          </p>
        </div>
        
        <button 
          onClick={() => setIsStarted(true)}
          className="group relative px-20 py-8 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-black text-2xl uppercase tracking-[0.2em] shadow-[8px_8px_0px_0px_rgba(99,102,241,0.5)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
        >
          Laboratoriyaga kirish
          <div className="absolute -top-12 -right-12 text-5xl opacity-0 group-hover:opacity-100 transition-opacity animate-pulse">🚀</div>
        </button>

        <div className="fixed bottom-10 left-0 right-0 flex flex-col items-center gap-4">
           <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="px-6 py-2 border-2 border-black/10 dark:border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all">
             Rejim: {theme === 'dark' ? 'Kunduzgi' : 'Tungi'}
           </button>
           <button onClick={() => setIsRegistered(false)} className="text-[9px] font-black uppercase tracking-widest opacity-30 hover:opacity-100 dark:text-white">Foydalanuvchini o'zgartirish</button>
        </div>
      </div>
    );
  }

  // 3. Asosiy Ilova
  return (
    <div className="min-h-screen py-6 px-4 sm:px-8 max-w-5xl mx-auto animate-in zoom-in-95">
      {/* Scientist Detail Modal */}
      {selectedScientist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-slate-950/90 backdrop-blur-md animate-in fade-in">
          <div className="card w-full max-w-4xl max-h-[90vh] overflow-y-auto relative flex flex-col md:flex-row shadow-2xl">
            <button 
              onClick={() => setSelectedScientist(null)}
              className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-black text-white dark:bg-white/10 rounded-full transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
            <div className="w-full md:w-2/5 shrink-0 bg-slate-100 dark:bg-slate-900">
              <img src={selectedScientist.avatar} alt={selectedScientist.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 p-8 dark:text-white">
              <h2 className="text-3xl font-black mb-1">{selectedScientist.name}</h2>
              <p className="text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-widest text-xs mb-6">{selectedScientist.discovery}</p>
              <div className="space-y-6">
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{selectedScientist.fullBiography}</p>
                <div className="bg-slate-50 dark:bg-white/5 p-4 rounded-xl border border-black/5 dark:border-white/5">
                  <h4 className="text-[10px] font-black uppercase tracking-widest mb-3 opacity-50">Ilmiy merosi</h4>
                  <p className="text-sm italic">{selectedScientist.legacy}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <header className="flex flex-col sm:flex-row justify-between items-center mb-16 gap-8">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => setIsStarted(false)}>
          <div className="w-14 h-14 bg-black dark:bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-3xl shadow-lg">S</div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter dark:text-white">ScienceLab</h1>
            <p className="text-[10px] text-slate-500 dark:text-indigo-500 font-black uppercase tracking-[0.4em]">{userName} • Laborant</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 p-1 bg-white dark:bg-slate-800/40 border-2 border-black dark:border-white/5 rounded-2xl shadow-[4px_4px_0px_0px_#000000] dark:shadow-none">
          {(['math', 'chemistry', 'units', 'scientists'] as AppSection[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveSection(tab)}
              className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeSection === tab ? 'bg-black text-white dark:bg-indigo-600' : 'text-slate-500 hover:text-black dark:hover:text-white'}`}
            >
              {SECTION_LABELS[tab]}
            </button>
          ))}
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-10 h-10 flex items-center justify-center text-black dark:text-white hover:scale-110 transition-transform">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </nav>
      </header>

      <main>
        {activeSection === 'math' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-in fade-in">
            <div className="card p-10">
              <div className="flex gap-2 mb-10">
                {['square', 'cube'].map((type) => (
                  <button 
                    key={type}
                    onClick={() => setCalcType(type as CalculationType)} 
                    className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest rounded-xl border-2 transition-all ${calcType === type ? 'border-black bg-black text-white dark:border-indigo-500 dark:text-indigo-400 dark:bg-indigo-500/5' : 'border-slate-200 text-slate-400 dark:border-white/5 dark:text-slate-500'}`}
                  >
                    {type === 'square' ? 'Kvadrat (x²)' : 'Kub (x³)'}
                  </button>
                ))}
              </div>
              <div className="space-y-8">
                <input 
                  type="number" 
                  value={inputValue} 
                  onChange={(e) => setInputValue(e.target.value)} 
                  placeholder="0" 
                  className="input-field w-full text-center text-8xl font-black py-12" 
                />
                <button onClick={handleCalculate} disabled={isLoading || !inputValue} className="w-full py-6 bg-black dark:bg-indigo-600 text-white rounded-xl font-black uppercase tracking-[0.3em] hover:opacity-90 transition-all shadow-xl active:translate-y-1">
                  {isLoading ? 'Hisoblanmoqda...' : 'Hisoblash'}
                </button>
                {result !== null && (
                  <div className="mt-10 pt-10 border-t-2 border-black/5 dark:border-white/5 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-50">Natija</p>
                    <div className="text-7xl font-black dark:text-white">{result.toLocaleString()}</div>
                    {aiFact && <div className="mt-8 p-6 bg-slate-50 dark:bg-white/5 rounded-2xl border border-black/10 dark:border-white/5 text-left text-sm font-medium leading-relaxed italic">{aiFact}</div>}
                  </div>
                )}
              </div>
            </div>

            <div className="card p-10">
              <h3 className="text-[10px] font-black uppercase tracking-widest mb-8 opacity-50">Murakkab Misollar Yechimi</h3>
              <textarea 
                value={problemText} 
                onChange={(e) => setProblemText(e.target.value)} 
                placeholder="Misolni bu yerga yozing..." 
                className="input-field w-full h-52 resize-none mb-8 font-bold text-lg" 
              />
              <button onClick={handleSolve} disabled={isLoading || !problemText} className="w-full py-6 bg-slate-200 dark:bg-slate-800 text-black dark:text-white rounded-xl font-black uppercase tracking-widest hover:bg-black hover:text-white dark:hover:bg-slate-700 transition-all">Yechimni Ko'rish</button>
              {solution && (
                <div className="mt-8 p-6 text-sm dark:text-slate-300 leading-relaxed whitespace-pre-wrap max-h-[300px] overflow-y-auto custom-scrollbar border-l-4 border-black dark:border-indigo-500 pl-6 font-medium">
                  {solution}
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === 'chemistry' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in">
            {POPULAR_CHEM_FORMULAS.map((f, i) => (
              <div key={i} className="card p-10 hover:shadow-[8px_8px_0px_0px_#000000] dark:hover:shadow-none transition-all group">
                <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-500 uppercase mb-4 block tracking-widest">{f.category}</span>
                <h3 className="text-4xl font-black mb-2 dark:text-white group-hover:scale-110 transition-transform origin-left">{f.formula}</h3>
                <p className="text-xs text-slate-500 font-black uppercase tracking-widest">{f.name}</p>
              </div>
            ))}
          </div>
        )}

        {activeSection === 'units' && (
          <div className="card py-32 text-center max-w-2xl mx-auto border-dashed">
            <div className="text-8xl mb-8 grayscale">📏</div>
            <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Konvertatsiya Markazi</h2>
            <p className="text-slate-500 text-xs font-black uppercase tracking-widest">Hurmatli {userName}, akademik o'lchovlar tizimi tez orada foydalanishga topshiriladi.</p>
          </div>
        )}

        {activeSection === 'scientists' && (
          <div className="space-y-12 animate-in fade-in">
            <div className="card p-8 shadow-none dark:shadow-none bg-slate-100 dark:bg-white/5">
              <form onSubmit={handleScientistSearch} className="flex flex-col md:flex-row gap-4">
                <input 
                  type="text" 
                  value={scientistQuery}
                  onChange={(e) => setScientistQuery(e.target.value)}
                  placeholder="Olim yoki alloma ismi..." 
                  className="input-field flex-1 text-xl"
                />
                <button 
                  type="submit" 
                  disabled={isSearchingScientist || isGeneratingImage || !scientistQuery}
                  className="px-10 py-5 bg-black dark:bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest shadow-lg disabled:opacity-50"
                >
                  {isSearchingScientist || isGeneratingImage ? "Kutilmoqda..." : "Izlash"}
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {searchedScientists.map(s => (
                <div 
                  key={s.id} 
                  onClick={() => setSelectedScientist(s)}
                  className="card overflow-hidden flex flex-col cursor-pointer hover:translate-x-2 transition-all group"
                >
                  <div className="h-72 overflow-hidden relative">
                    <img src={s.avatar} alt={s.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-60"></div>
                    <div className="absolute bottom-6 left-8">
                      <h3 className="text-2xl font-black text-white">{s.name}</h3>
                      <span className="text-[10px] bg-white text-black px-2 py-1 rounded font-black uppercase tracking-widest">{s.period}</span>
                    </div>
                  </div>
                  <div className="p-8">
                    <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-black mb-4 uppercase tracking-widest">{s.discovery}</p>
                    <p className="text-sm dark:text-slate-400 line-clamp-2 font-medium">"{s.description}"</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-24 py-12 border-t-2 border-black/5 dark:border-white/5 text-center">
        <p className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.8em]">ScienceLab v4.0 Academic Edition &copy; 2024</p>
      </footer>
    </div>
  );
};

export default App;

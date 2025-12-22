
import React, { useState, useMemo, useEffect } from 'react';
import { CategoryType, AppView, CookingMethod, DishSuggestion, UserProfile, ProfileMember } from './types';
import { INGREDIENT_GROUPS, COOKING_METHODS, SPECIAL_GROUPS, ILLNESS_SUBS } from './constants';
import { getDishSuggestions, getSmartSuggestionsFromBought, getSingleDishDetail } from './services/geminiService';

const MOM_WISDOM = [
  "孩子，切土豆丝的时候慢点，别伤着手。",
  "入秋了，多喝点百合梨汤，润润肺。",
  "一个人也要好好吃饭，哪怕只是个简单的番茄炒蛋。",
  "冬吃萝卜夏吃姜，不用医生开药方。",
  "妈在远方，也要看你吃得饱饱的、暖暖的。"
];

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('HOME');
  const [history, setHistory] = useState<AppView[]>(['HOME']);
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [selectedSub, setSelectedSub] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<DishSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState(MOM_WISDOM[0]);
  
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('mommy_care_v11');
    if (saved) return JSON.parse(saved);
    const defaultMember = { id: 'm_self', name: '你自己', age: '24', height: '175', weight: '70', bmi: '22.9', conditions: [], isDefault: true };
    return { members: [defaultMember], selectedMemberIds: ['m_self'] };
  });

  const [editingMember, setEditingMember] = useState<ProfileMember | null>(null);
  const [customCondition, setCustomCondition] = useState('');
  const [boughtItems, setBoughtItems] = useState<Set<string>>(new Set());
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [favorites, setFavorites] = useState<DishSuggestion[]>([]);
  const [todayMenu, setTodayMenu] = useState<DishSuggestion[]>([]);
  
  const [flippedIndex, setFlippedIndex] = useState<number | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [favoriteFlippedId, setFavoriteFlippedId] = useState<string | null>(null);
  const [isEditingFavorites, setIsEditingFavorites] = useState(false);
  const [selectedFavoriteNames, setSelectedFavoriteNames] = useState<Set<string>>(new Set());

  const [basketSuggestions, setBasketSuggestions] = useState<{ mealIdeas: string[], extraNeeded: string[] }>({ mealIdeas: [], extraNeeded: [] });
  const [isBasketAILoading, setIsBasketAILoading] = useState(false);

  const currentMonth = new Date().getMonth() + 1;

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMsg(MOM_WISDOM[Math.floor(Math.random() * MOM_WISDOM.length)]);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const navigateTo = (nextView: AppView) => {
    if (nextView !== view) {
      setHistory(prev => [...prev, nextView]);
      setView(nextView);
    }
  };

  const goBack = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop();
      const prevView = newHistory[newHistory.length - 1];
      setHistory(newHistory);
      setView(prevView);
    } else {
      reset();
    }
  };

  useEffect(() => {
    localStorage.setItem('mommy_care_v11', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&accept-language=zh-CN`);
          const data = await response.json();
          const city = data.address.city || data.address.town || data.address.province || "附近";
          setProfile(prev => ({ ...prev, location: { latitude: pos.coords.latitude, longitude: pos.coords.longitude, city } }));
        } catch {
          setProfile(prev => ({ ...prev, location: { latitude: pos.coords.latitude, longitude: pos.coords.longitude, city: "探测中" }}));
        }
      });
    }
  }, []);

  useEffect(() => {
    if (boughtItems.size > 0 && view === 'SHOPPING_LIST') {
      updateBasketAI();
    }
  }, [boughtItems.size, view]);

  const sortedGroups = useMemo(() => {
    if (!selectedCategory) return [];
    return INGREDIENT_GROUPS
      .filter(g => g.category === selectedCategory)
      .sort((a, b) => (a.seasonalMonths?.includes(currentMonth) ? 0 : 1) - (b.seasonalMonths?.includes(currentMonth) ? 0 : 1));
  }, [selectedCategory, currentMonth]);

  const calculateBMI = (h: string, w: string) => {
    const heightM = parseFloat(h) / 100;
    const weightKg = parseFloat(w);
    if (!heightM || !weightKg) return '未知';
    return (weightKg / (heightM * heightM)).toFixed(1);
  };

  const handlePickMethod = async (method: CookingMethod | null) => {
    setIsLoading(true);
    navigateTo('RESULTS');
    const results = await getDishSuggestions(selectedCategory!, selectedGroup!.name, selectedSub!, method?.name || null, profile);
    setSuggestions(results);
    setIsLoading(false);
  };

  const addToTodayMenu = (dish: DishSuggestion) => {
    setTodayMenu(prev => {
      if (prev.find(d => d.name === dish.name)) return prev;
      return [dish, ...prev];
    });
    dish.shoppingList.forEach(item => toggleBought(item, true));
  };

  const reset = () => {
    setView('HOME');
    setHistory(['HOME']);
    setSelectedCategory(null);
    setSelectedGroup(null);
    setSelectedSub(null);
    setSuggestions([]);
    setFlippedIndex(null);
    setExpandedIndex(null);
    setFavoriteFlippedId(null);
    setIsEditingFavorites(false);
  };

  const toggleBought = (item: string, forceAdd = false) => {
    setBoughtItems(prev => {
      const next = new Set(prev);
      const cleanName = item.replace(/^\d+(\.\d+)?[gkg颗个片把支]*/i, '').trim();
      if (forceAdd) {
        next.add(cleanName);
      } else {
        if (next.has(cleanName)) next.delete(cleanName); else next.add(cleanName);
      }
      return next;
    });
  };

  const toggleCheckItem = (item: string) => {
    setCheckedItems(prev => {
      const next = new Set(prev);
      const clean = item.replace(/^\d+(\.\d+)?[gkg颗个片把支]*/i, '').trim();
      if (next.has(clean)) next.delete(clean); else next.add(clean);
      return next;
    });
  };

  const toggleFavorite = (dish: DishSuggestion) => {
    setFavorites(prev => {
      const exists = prev.some(f => f.name === dish.name);
      return exists ? prev.filter(f => f.name !== dish.name) : [dish, ...prev];
    });
  };

  const updateBasketAI = async () => {
    if (boughtItems.size === 0) return;
    setIsBasketAILoading(true);
    try {
      const result = await getSmartSuggestionsFromBought(Array.from(boughtItems), profile);
      setBasketSuggestions(result);
    } catch {
      setBasketSuggestions({ mealIdeas: ["家常小炒"], extraNeeded: ["当地配菜"] });
    } finally {
      setIsBasketAILoading(false);
    }
  };

  const getIconForItem = (name: string) => {
    for (const group of INGREDIENT_GROUPS) {
      if (group.name === name) return group.icon;
      if (group.subs.some(sub => name.includes(sub) || sub.includes(name))) return group.icon;
    }
    return '🥬';
  };

  const BackButton = ({ onClick }: { onClick: () => void }) => (
    <button onClick={onClick} className="w-8 h-8 glass rounded-full flex items-center justify-center text-lg active:scale-90 transition-transform">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M15 19l-7-7 7-7"></path></svg>
    </button>
  );

  const renderHome = () => (
    <div className="flex flex-col items-center justify-center min-h-[85vh] px-8 text-center animate-in fade-in duration-700">
      <div className="fixed top-6 right-6 z-[100] flex items-center gap-2">
        <div className="text-right">
          <p className="text-[6px] font-black text-slate-300 uppercase tracking-widest leading-none">你在外面</p>
          <p className="text-[9px] font-black text-slate-500">{profile.members.filter(m => profile.selectedMemberIds.includes(m.id)).map(m => m.name).join(' & ')}</p>
        </div>
        <button onClick={() => navigateTo('PROFILE_LIST')} className="w-9 h-9 bg-white shadow-xl rounded-full flex items-center justify-center text-lg border border-slate-50 active:scale-90 transition-all">👤</button>
      </div>

      <div className="mb-10">
        <div className="text-[9px] font-black text-orange-400 tracking-[0.4em] mb-2 uppercase italic drop-shadow-sm">MOM'S KITCHEN</div>
        <h1 className="text-2xl font-black text-slate-800 mb-2 tracking-tighter">妈妈，今天吃啥？</h1>
        <p className="text-[10px] text-slate-400 font-medium px-6 leading-relaxed italic max-w-[210px] mx-auto">妈教你挑点新鲜好菜，再忙也得做顿热乎的。</p>
        <div className="mt-5 inline-flex items-center gap-1 px-3 py-1 bg-white shadow-sm border border-slate-50 rounded-full">
           <span className="text-[10px]">📍</span>
           <span className="text-[8px] font-black text-slate-400 tracking-wide uppercase">{profile.location?.city || "定位中..."}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-3 w-full max-w-[260px]">
        <div className="grid grid-cols-2 gap-3">
            <button onClick={() => {setSelectedCategory(CategoryType.MEAT); navigateTo('GROUP_PICKER');}} className="group relative overflow-hidden h-32 rounded-[2rem] bg-white shadow-sm border border-slate-50 transition-all active:scale-95">
              <div className="absolute -top-2 -right-2 text-5xl opacity-5 group-hover:rotate-12 transition-transform">🥩</div>
              <div className="relative z-10 flex flex-col items-start px-5 justify-center h-full text-left">
                <span className="text-sm font-black text-slate-800">我想吃肉</span>
                <span className="text-[7px] text-orange-400 font-black tracking-widest uppercase mt-1">当季鲜肉</span>
              </div>
            </button>
            <button onClick={() => {setSelectedCategory(CategoryType.VEGGIE); navigateTo('GROUP_PICKER');}} className="group relative overflow-hidden h-32 rounded-[2rem] bg-white shadow-sm border border-slate-50 transition-all active:scale-95">
              <div className="absolute -top-2 -right-2 text-5xl opacity-5 group-hover:rotate-12 transition-transform">🥬</div>
              <div className="relative z-10 flex flex-col items-start px-5 justify-center h-full text-left">
                <span className="text-sm font-black text-slate-800">来份素的</span>
                <span className="text-[7px] text-emerald-400 font-black tracking-widest uppercase mt-1">清爽时蔬</span>
              </div>
            </button>
        </div>
        <button onClick={() => {setSelectedCategory(CategoryType.SPECIAL); navigateTo('SPECIAL_PICKER');}} className="group relative overflow-hidden h-20 rounded-[2rem] bg-white shadow-sm border border-slate-50 transition-all active:scale-95">
          <div className="absolute top-0 right-4 text-5xl opacity-5 group-hover:scale-110 transition-transform">💖</div>
          <div className="relative z-10 flex flex-col items-start px-8 justify-center h-full text-left">
            <span className="text-sm font-black text-slate-800">特别关爱</span>
            <p className="text-indigo-400 font-bold text-[7px] tracking-wide mt-1 uppercase">妈给你们调理调理</p>
          </div>
        </button>
      </div>
    </div>
  );

  const renderProfileList = () => (
    <div className="px-6 py-8 pb-32 animate-in slide-in-from-right-10">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-black italic text-slate-800">全家身体档案</h2>
        <BackButton onClick={goBack} />
      </div>
      <div className="space-y-3">
        {profile.members.map(member => (
          <div key={member.id} className="relative group overflow-hidden rounded-[1.8rem]">
            {/* 删除层 */}
            {!member.isDefault && (
               <button 
                 onClick={() => setProfile(prev => ({ ...prev, members: prev.members.filter(m => m.id !== member.id), selectedMemberIds: prev.selectedMemberIds.filter(id => id !== member.id) }))}
                 className="absolute right-0 top-0 bottom-0 w-20 bg-red-500 text-white flex flex-col items-center justify-center translate-x-full group-hover:translate-x-0 transition-transform duration-300 z-10"
               >
                 <span className="text-lg">🗑️</span>
                 <span className="text-[8px] font-black uppercase mt-1">删除</span>
               </button>
            )}
            
            <div className={`p-5 bg-white border shadow-xs flex justify-between items-center transition-all relative z-20 ${profile.selectedMemberIds.includes(member.id) ? 'border-orange-100 ring-2 ring-orange-50' : 'border-slate-50'}`}>
              <div className="flex-1 cursor-pointer" onClick={() => {
                setProfile(prev => {
                  const isSelected = prev.selectedMemberIds.includes(member.id);
                  let nextIds = isSelected ? prev.selectedMemberIds.filter(id => id !== member.id) : [...prev.selectedMemberIds, member.id];
                  if (nextIds.length === 0) nextIds = [member.id];
                  return { ...prev, selectedMemberIds: nextIds };
                });
              }}>
                <h3 className="text-[13px] font-black text-slate-700">
                  {member.name} {member.isDefault && '(本人)'}
                </h3>
                <p className="text-[9px] text-slate-400 font-bold mt-1 leading-none">
                  {member.age}岁 · {member.height}cm · {member.weight}kg
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  <span className="text-[8px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-widest">BMI {member.bmi || calculateBMI(member.height, member.weight)}</span>
                  {member.conditions.map((c, i) => <span key={i} className="text-[8px] bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded-md font-bold">{c}</span>)}
                </div>
              </div>
              <button onClick={() => { setEditingMember(member); navigateTo('PROFILE_EDIT'); }} className="text-lg opacity-20 hover:opacity-100 p-2">✏️</button>
            </div>
          </div>
        ))}
        <button 
          onClick={() => {
            const newMember = { id: `m_${Date.now()}`, name: '新成员', age: '24', height: '170', weight: '60', bmi: '20.8', conditions: [] };
            setProfile(prev => ({ ...prev, members: [...prev.members, newMember] }));
            setEditingMember(newMember);
            navigateTo('PROFILE_EDIT');
          }}
          className="w-full p-4 rounded-[1.8rem] border border-dashed border-slate-100 text-slate-300 font-black text-[9px] uppercase tracking-widest active:scale-95"
        >
          + 记下谁陪你搭伙
        </button>
        <p className="text-center text-[8px] text-slate-300 italic mt-4 font-medium uppercase tracking-widest">—— 左滑可以删除档案哦 ——</p>
      </div>
    </div>
  );

  const renderProfileEdit = () => {
    if (!editingMember) return null;
    return (
      <div className="px-6 py-8 pb-32 animate-in slide-in-from-bottom-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-black italic text-slate-800">妈心尖尖上的身体档案</h2>
          <BackButton onClick={goBack} />
        </div>
        <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-50 space-y-5">
          <div className="text-center mb-4">
             <p className="text-[11px] text-slate-400 italic font-medium leading-relaxed px-4">“孩子，只有吃得对、吃得好，妈在外面才不挂念你们的身体。”</p>
          </div>
          <div>
            <label className="text-[8px] font-black text-slate-300 uppercase block mb-1.5 ml-1">名字 (妈平时怎么喊你?)</label>
            <input type="text" value={editingMember.name} onChange={e => setEditingMember({...editingMember, name: e.target.value})} className="w-full p-3 bg-slate-50 rounded-xl font-black text-slate-700 text-sm outline-none" />
          </div>
          <div className="grid grid-cols-3 gap-3">
             <div>
                <label className="text-[8px] font-black text-slate-300 uppercase block mb-1.5 ml-1">几岁啦</label>
                <input type="number" value={editingMember.age} onChange={e => setEditingMember({...editingMember, age: e.target.value})} className="w-full p-3 bg-slate-50 rounded-xl font-black text-slate-700 text-sm" />
             </div>
             <div>
                <label className="text-[8px] font-black text-slate-300 uppercase block mb-1.5 ml-1">多高呀(cm)</label>
                <input type="number" value={editingMember.height} onChange={e => setEditingMember({...editingMember, height: e.target.value})} className="w-full p-3 bg-slate-50 rounded-xl font-black text-slate-700 text-sm" />
             </div>
             <div>
                <label className="text-[8px] font-black text-slate-300 uppercase block mb-1.5 ml-1">多沉啦(kg)</label>
                <input type="number" value={editingMember.weight} onChange={e => setEditingMember({...editingMember, weight: e.target.value})} className="w-full p-3 bg-slate-50 rounded-xl font-black text-slate-700 text-sm" />
             </div>
          </div>
          
          <div className="bg-emerald-50/50 p-4 rounded-2xl flex justify-between items-center border border-emerald-100">
            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest italic">妈妈算出的 BMI 指数:</span>
            <span className="text-sm font-black text-emerald-700">{calculateBMI(editingMember.height, editingMember.weight)}</span>
          </div>

          <div>
            <label className="text-[8px] font-black text-slate-300 uppercase block mb-1.5 ml-1">妈得记着：哪些不能吃? 哪不舒服? (自由填写)</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {editingMember.conditions.map((c, i) => (
                <span key={i} className="bg-blue-50 text-blue-600 px-2 py-1 rounded-lg font-bold text-[9px] flex items-center gap-1.5 border border-blue-100">
                  {c} <button onClick={() => setEditingMember({...editingMember, conditions: editingMember.conditions.filter((_, idx) => idx !== i)})} className="opacity-40">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" placeholder="比如：胃寒、不吃香菜..." value={customCondition} onChange={e => setCustomCondition(e.target.value)} onKeyPress={e => { if (e.key === 'Enter' && customCondition.trim()) { setEditingMember({...editingMember, conditions: [...editingMember.conditions, customCondition.trim()]}); setCustomCondition(''); } }} className="flex-1 p-3 bg-slate-50 rounded-xl text-[10px] font-bold" />
              <button onClick={() => { if (customCondition.trim()) { setEditingMember({...editingMember, conditions: [...editingMember.conditions, customCondition.trim()]}); setCustomCondition(''); } }} className="w-10 bg-slate-800 text-white rounded-xl font-black text-lg shadow-lg active:scale-95">+</button>
            </div>
          </div>

          <div className="pt-2">
            <button onClick={() => { 
                const updated = { ...editingMember, bmi: calculateBMI(editingMember.height, editingMember.weight) };
                setProfile(prev => ({ ...prev, members: prev.members.map(m => m.id === updated.id ? updated : m) })); 
                goBack(); 
            }} className="w-full py-3.5 bg-orange-500 text-white rounded-xl font-black text-xs shadow-md active:scale-95 transition-all">妈记好了，去挑菜吧</button>
          </div>
        </div>
      </div>
    );
  };

  const renderShoppingList = () => (
    <div className="px-5 py-8 pb-32 animate-in slide-in-from-right-10">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-lg font-black italic text-slate-800">我的菜篮子</h2>
        <BackButton onClick={reset} />
      </div>

      <div className="bg-orange-50/30 p-5 rounded-[1.5rem] border border-orange-100/20 relative overflow-hidden mb-5">
           <div className="absolute top-0 right-0 p-3 text-2xl opacity-5">💡</div>
           <h3 className="text-xs font-black text-orange-800 mb-1 relative z-10">妈妈的今日操心</h3>
           {isBasketAILoading ? (
             <span className="text-[8px] font-black text-orange-400 animate-pulse italic">思考今天怎么搭...</span>
           ) : (
             <div className="space-y-4 mt-2 relative z-10">
                {basketSuggestions.mealIdeas.length > 0 && (
                  <div>
                    <p className="text-[7px] font-black text-orange-300 uppercase mb-2 italic">这些妈觉得能搭成菜</p>
                    <div className="flex flex-wrap gap-1.5">
                      {basketSuggestions.mealIdeas.map((name, i) => (
                        <button key={i} onClick={async () => { setIsLoading(true); const r = await getSingleDishDetail(name, profile); if(r) addToTodayMenu(r); setIsLoading(false); }} className="px-2 py-1 bg-white rounded-lg shadow-xs border border-orange-50 text-[9px] font-black text-orange-700 active:scale-95">
                          {name} +
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {basketSuggestions.extraNeeded.length > 0 && (
                  <div>
                    <p className="text-[7px] font-black text-orange-300 uppercase mb-2 italic">再顺便买点正当季的</p>
                    <div className="flex flex-wrap gap-1.5">
                      {basketSuggestions.extraNeeded.map((name, i) => (
                        <button key={i} onClick={() => toggleBought(name)} className="px-2 py-1 bg-orange-100/40 rounded-lg border border-orange-100 text-[9px] font-black text-orange-800/60 italic active:scale-90">
                          + {name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
             </div>
           )}
      </div>

      {todayMenu.length > 0 && (
        <div className="mb-5">
          <p className="text-[8px] font-black text-slate-300 uppercase mb-2 px-1 tracking-widest italic">今日做法预定</p>
          <div className="space-y-2">
             {todayMenu.map((dish, i) => (
               <div key={i} className="bg-white p-3 rounded-xl border border-slate-50 shadow-xs flex items-center justify-between">
                  <div className="flex-1 cursor-pointer" onClick={() => { setSuggestions([dish]); setFlippedIndex(0); navigateTo('RESULTS'); }}>
                    <h4 className="text-[11px] font-black text-slate-700">{dish.name}</h4>
                    <span className="text-[7px] text-orange-400 font-bold uppercase tracking-widest">{dish.dietTag}</span>
                  </div>
                  <button onClick={() => setTodayMenu(prev => prev.filter(d => d.name !== dish.name))} className="text-slate-200 hover:text-red-400 text-xs px-2">×</button>
               </div>
             ))}
          </div>
        </div>
      )}

      {/* 视觉菜篮 - 增强背景 */}
      <div className="relative mb-6 min-h-[140px] bg-[#f8f1e9] rounded-[2.5rem] shadow-inner border border-[#e0d4c5] p-6 flex flex-col items-center justify-center overflow-hidden">
        {/* 篮子编织背景装饰 */}
        <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#8b5e3c 1px, transparent 0)', backgroundSize: '10px 10px' }}></div>
        
        <div className="grid grid-cols-4 gap-4 w-full relative z-10 max-h-[220px] overflow-y-auto no-scrollbar">
          {boughtItems.size === 0 ? (
            <div className="col-span-4 text-center py-6">
              <p className="text-[#a08b76] text-[9px] font-black uppercase italic tracking-widest">篮子还空着，去挑点新鲜的吧</p>
            </div>
          ) : (
            Array.from(boughtItems).map((item, i) => (
              <div key={i} className="flex flex-col items-center animate-pop">
                <div className={`w-12 h-12 bg-white shadow-md rounded-xl flex items-center justify-center text-2xl border transition-all ${checkedItems.has(item) ? 'opacity-20 grayscale' : 'border-[#efdfcc] active:scale-90'}`}>
                  {getIconForItem(item)}
                </div>
                <span className={`text-[8px] font-black mt-1.5 text-center line-clamp-1 px-1 ${checkedItems.has(item) ? 'text-slate-300' : 'text-[#8b5e3c]'}`}>
                  {item}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {boughtItems.size > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-50">
          <h4 className="text-[8px] font-black text-slate-300 uppercase mb-3 px-1 tracking-[0.2em] italic">—— 采购明细 Checklist ——</h4>
          <div className="space-y-1.5">
            {Array.from(boughtItems).map((item, i) => (
              <div key={i} className={`flex items-center justify-between p-2.5 rounded-xl transition-all ${checkedItems.has(item) ? 'bg-slate-50 opacity-40' : 'bg-white border border-slate-100 shadow-xs'}`}>
                <div className="flex items-center gap-2.5 cursor-pointer flex-1" onClick={() => toggleCheckItem(item)}>
                  <div className={`w-4 h-4 rounded-md border-2 flex items-center justify-center transition-colors ${checkedItems.has(item) ? 'bg-emerald-400 border-emerald-400 text-white' : 'border-slate-100'}`}>
                    {checkedItems.has(item) && <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" d="M5 13l4 4L19 7"></path></svg>}
                  </div>
                  <span className={`text-[11px] font-black transition-all ${checkedItems.has(item) ? 'line-through text-slate-300' : 'text-slate-600'}`}>{item}</span>
                </div>
                <button onClick={() => toggleBought(item)} className="text-slate-200 hover:text-red-400 text-xs px-1">×</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderFavorites = () => (
    <div className="px-5 py-8 pb-32 animate-in fade-in" onClick={() => setFavoriteFlippedId(null)}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-black italic text-slate-800">心头好</h2>
        <button onClick={(e) => { e.stopPropagation(); setIsEditingFavorites(!isEditingFavorites); setSelectedFavoriteNames(new Set()); }} className="text-[8px] font-black text-orange-500 uppercase tracking-widest border border-orange-100 px-3 py-1 rounded-full bg-white shadow-xs active:bg-orange-50">
          {isEditingFavorites ? '不删了' : '管理/删除'}
        </button>
      </div>
      
      {favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center px-10">
           <div className="text-4xl mb-4 grayscale opacity-10">❤️</div>
           <p className="text-slate-300 text-[9px] italic font-medium leading-relaxed">点个小爱心，妈帮你记着爱吃的。</p>
        </div>
      ) : (
        <div className="waterfall">
          {favorites.map((dish, i) => (
            <div key={dish.name} className="waterfall-item perspective-1000 relative">
               {isEditingFavorites && (
                 <div className="absolute top-2 left-2 z-50 animate-pop">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setSelectedFavoriteNames(prev => { const n = new Set(prev); if(n.has(dish.name)) n.delete(dish.name); else n.add(dish.name); return n; }); }} 
                      className={`w-5 h-5 rounded-full border shadow flex items-center justify-center transition-all ${selectedFavoriteNames.has(dish.name) ? 'bg-red-500 border-red-500 text-white' : 'bg-white border-slate-300'}`}
                    >
                      {selectedFavoriteNames.has(dish.name) && <span className="text-[10px]">❤</span>}
                    </button>
                 </div>
               )}
               <div onClick={(e) => { if (isEditingFavorites) return; e.stopPropagation(); setFavoriteFlippedId(favoriteFlippedId === dish.name ? null : dish.name); }} className={`relative transition-transform duration-500 preserve-3d cursor-pointer min-h-[140px] ${favoriteFlippedId === dish.name ? 'rotate-y-180' : ''}`}>
                 <div className={`backface-hidden bg-white rounded-2xl shadow-sm border overflow-hidden transition-all ${selectedFavoriteNames.has(dish.name) ? 'border-red-200 ring-2 ring-red-50' : 'border-slate-50'}`}>
                    <img src={`https://picsum.photos/seed/${dish.name}/300/${i % 2 === 0 ? '400' : '300'}`} className="w-full object-cover" />
                    <div className="p-2.5">
                      <h4 className="font-black text-slate-800 text-[9px] line-clamp-1">{dish.name}</h4>
                    </div>
                 </div>
                 <div className="absolute inset-0 backface-hidden rotate-y-180 bg-orange-50 rounded-2xl border border-orange-100 p-4 flex flex-col shadow-lg">
                    <div className="flex justify-between items-center mb-2 border-b border-orange-200 pb-1">
                       <h5 className="text-[7px] font-black text-orange-900 italic uppercase tracking-widest">准备食材</h5>
                       <button onClick={(e) => { e.stopPropagation(); toggleFavorite(dish); }} className="text-red-500 text-lg active:scale-125 transition-transform">❤️</button>
                    </div>
                    <div className="flex-1 overflow-y-auto no-scrollbar py-1">
                      {dish.shoppingList.map((item, idx) => (<div key={idx} className="text-[8px] font-black text-orange-800/80 mb-0.5">• {item}</div>))}
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); setSuggestions([dish]); setFlippedIndex(0); navigateTo('RESULTS'); setFavoriteFlippedId(null); }} className="mt-2 w-full py-1.5 bg-orange-500 text-white rounded-lg text-[7px] font-black uppercase tracking-widest shadow-md active:scale-95 transition-all">让我看看怎么做</button>
                 </div>
               </div>
            </div>
          ))}
        </div>
      )}
      {isEditingFavorites && selectedFavoriteNames.size > 0 && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[70%] z-[200] animate-in slide-in-from-bottom-5">
           <button onClick={() => { setFavorites(prev => prev.filter(f => !selectedFavoriteNames.has(f.name))); setSelectedFavoriteNames(new Set()); setIsEditingFavorites(false); }} className="w-full py-3 bg-red-500 text-white rounded-2xl font-black text-[9px] shadow-xl uppercase tracking-widest active:scale-95 transition-all">
              🗑 删除收藏 ({selectedFavoriteNames.size})
           </button>
        </div>
      )}
    </div>
  );

  const renderResults = () => (
    <div className="px-4 py-8 pb-32 animate-in fade-in">
      <div className="flex justify-between items-center mb-6 px-1">
        <BackButton onClick={goBack} />
        <h2 className="text-sm font-black italic flex-1 ml-4 text-slate-800 tracking-tight">妈亲手教你怎么做</h2>
        <button onClick={reset} className="w-8 h-8 glass rounded-full flex items-center justify-center text-lg active:scale-90 transition-transform">🏠</button>
      </div>
      
      <div className="space-y-8">
        {suggestions.map((dish, idx) => (
          <div key={idx} className="perspective-1000 w-full h-[390px]">
            <div className={`relative w-full h-full transition-transform duration-700 preserve-3d cursor-pointer ${flippedIndex === idx ? 'rotate-y-180' : ''}`} onClick={() => setFlippedIndex(flippedIndex === idx ? null : idx)}>
              <div className="absolute inset-0 backface-hidden rounded-[2.2rem] overflow-hidden shadow-md bg-white border border-slate-50 flex flex-col">
                <img src={`https://picsum.photos/seed/${dish.name}/700/500`} className="w-full h-1/2 object-cover" />
                <div className="p-5 h-1/2 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-1.5">
                      <h3 className="text-sm font-black text-slate-800 leading-tight">{dish.name}</h3>
                      <div className="flex items-center gap-3">
                         <button onClick={(e) => { e.stopPropagation(); addToTodayMenu(dish); }} className="text-xl active:scale-125 transition-all">🥘</button>
                         <button onClick={(e) => { e.stopPropagation(); toggleFavorite(dish); }} className="text-xl active:scale-125 transition-all">{favorites.some(f => f.name === dish.name) ? '❤️' : '🤍'}</button>
                      </div>
                    </div>
                    <span className="text-[7px] bg-orange-50 text-orange-500 font-black px-2 py-0.5 rounded-full border border-orange-100 uppercase mb-2 inline-block tracking-widest">{dish.dietTag || '应季鲜选'}</span>
                    <p className="text-slate-400 text-[8px] line-clamp-1 italic mb-2 opacity-80 leading-relaxed">“{dish.description}”</p>
                    <div className="bg-blue-50/50 p-2.5 rounded-xl border border-blue-100/30">
                       <p className="text-[8px] text-blue-600 leading-relaxed italic font-medium">妈嘱咐你：{dish.healthTips}</p>
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(dish.videoQuery || dish.name)}`, '_blank'); }} className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-[8px] font-black uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all">📺 视频教学</button>
                </div>
              </div>
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-[2.2rem] bg-white p-5 shadow-lg border border-orange-50">
                 <div className="h-full flex flex-col">
                    <div className="flex justify-between mb-3 items-center">
                      <h4 className="text-xs font-black text-slate-700 italic">{dish.name}</h4>
                      <button onClick={(e) => {e.stopPropagation(); setFlippedIndex(null);}} className="text-slate-300 p-1">×</button>
                    </div>
                    <div className="bg-orange-50/20 p-4 rounded-2xl mb-4 flex-1 border border-orange-100/10 overflow-y-auto no-scrollbar shadow-inner">
                       <div className="text-[7px] font-black text-orange-400 uppercase mb-2.5 italic tracking-widest">妈给你开的买菜清单</div>
                       <div className="space-y-2.5">
                         {dish.shoppingList.map((item, i) => (
                           <div key={i} onClick={(e) => { e.stopPropagation(); toggleCheckItem(item); toggleBought(item); }} className={`flex items-center gap-2.5 text-[10px] font-bold cursor-pointer transition-all ${checkedItems.has(item.replace(/^\d+(\.\d+)?[gkg颗个片把支]*/i, '').trim()) ? 'opacity-20' : 'text-slate-600'}`}>
                             <div className={`w-4 h-4 rounded-md border-2 flex items-center justify-center transition-all ${checkedItems.has(item.replace(/^\d+(\.\d+)?[gkg颗个片把支]*/i, '').trim()) ? 'bg-emerald-400 border-emerald-400 text-white' : 'border-slate-100 bg-white'}`}>
                               {checkedItems.has(item.replace(/^\d+(\.\d+)?[gkg颗个片把支]*/i, '').trim()) && '✓'}
                             </div>
                             <span className="flex-1">{item}</span>
                           </div>
                         ))}
                       </div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); setExpandedIndex(idx); }} className="flex flex-col items-center gap-1.5 active:scale-95 transition-all">
                       <div className="w-9 h-9 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-lg"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 15l7-7 7 7"></path></svg></div>
                       <p className="text-orange-500 font-black text-[7px] tracking-widest uppercase italic">让我看看怎么做</p>
                    </button>
                 </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {expandedIndex !== null && suggestions[expandedIndex] && (
        <div className="fixed inset-0 z-[200] bg-white full-detail-up overflow-y-auto no-scrollbar pb-32">
          <div className="sticky top-0 p-4 bg-white/90 backdrop-blur-md flex justify-between items-center z-50 border-b border-slate-50">
            <h4 className="text-xs font-black text-slate-800 italic">{suggestions[expandedIndex].name}</h4>
            <button onClick={() => setExpandedIndex(null)} className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center font-bold shadow-sm active:scale-90">×</button>
          </div>
          <div className="px-5 pt-4 pb-10">
            <h5 className="text-[11px] font-black mb-6 border-l-4 border-orange-500 pl-3 italic text-slate-800 uppercase tracking-widest">孩子，妈教你一步步来...</h5>
            <div className="space-y-4">
              {suggestions[expandedIndex].steps.map((step, i) => (
                <div key={i} className="flex gap-3 items-start animate-in slide-in-from-bottom-2">
                  <div className="w-5 h-5 shrink-0 rounded bg-orange-50 border border-orange-100 flex items-center justify-center text-[9px] font-black italic text-orange-500">{i + 1}</div>
                  <div className="bg-slate-50/50 p-4 rounded-2xl flex-1 border border-slate-50">
                    <p className="text-slate-700 font-bold text-[11px] leading-relaxed">{step}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-10 p-6 bg-blue-50/30 rounded-[1.8rem] border border-blue-50 shadow-inner">
               <p className="text-[10px] text-blue-600/80 font-bold italic leading-relaxed">“妈最后再唠叨一句：{suggestions[expandedIndex].healthTips}”</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderSelectionView = () => (
    <div className="px-5 py-8 pb-32 animate-in slide-in-from-right-10">
       <BackButton onClick={goBack} />
       <h2 className="text-lg font-black mb-8 italic mt-5 text-slate-800 tracking-tight">
         {view === 'GROUP_PICKER' ? '妈妈陪你挑好菜' : view === 'SPECIAL_PICKER' ? '妈给你特别准备' : selectedGroup?.name || '再挑细一点'}
       </h2>
       <div className="grid grid-cols-1 gap-3">
         {view === 'GROUP_PICKER' && sortedGroups.map(group => (
           <button key={group.id} onClick={() => {setSelectedGroup(group); navigateTo('SUB_PICKER');}} className="p-4 rounded-2xl bg-white shadow-xs border border-slate-50 flex items-center gap-5 group active:scale-95 transition-all hover:border-orange-100 relative overflow-hidden">
              <div className="text-4xl transition-transform group-hover:rotate-6 z-10">{group.icon}</div>
              <div className="text-left z-10">
                <span className="text-sm font-black block text-slate-800">{group.name}</span>
                <span className="text-[7px] text-slate-300 font-black uppercase tracking-widest mt-0.5">当地当季最鲜</span>
              </div>
           </button>
         ))}
         {view === 'SUB_PICKER' && selectedGroup?.subs.map((s: string, i: number) => (
           <button key={i} onClick={() => {setSelectedSub(s); navigateTo('METHOD_PICKER');}} className="w-full p-4.5 text-left rounded-xl bg-white border border-slate-50 font-black text-sm active:scale-95 shadow-xs transition-all hover:border-orange-100">{s}</button>
         ))}
         {view === 'METHOD_PICKER' && COOKING_METHODS.map(m => (
           <button key={m.id} onClick={() => handlePickMethod(m)} className="w-full flex justify-between items-center p-4.5 rounded-2xl bg-white border border-slate-50 active:scale-95 transition-all hover:border-orange-100">
              <div className="text-left pl-1"><div className="text-sm font-black text-slate-800">{m.name}</div><div className="text-[7px] text-slate-400 font-black italic mt-0.5 leading-none">{m.description}</div></div>
              <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-xl shadow-inner">→</div>
           </button>
         ))}
         {view === 'SPECIAL_PICKER' && SPECIAL_GROUPS.map(g => (
           <button key={g.id} onClick={() => {setSelectedGroup(g); navigateTo('SPECIAL_SUB_PICKER');}} className="p-6 rounded-[2rem] bg-white border border-slate-50 shadow-sm active:scale-95 flex items-center gap-6 group transition-all hover:border-indigo-100">
             <span className="text-5xl group-hover:rotate-6 transition-transform">{g.icon}</span>
             <span className="text-base font-black text-slate-800 uppercase tracking-widest">{g.name}</span>
           </button>
         ))}
         {view === 'SPECIAL_SUB_PICKER' && selectedGroup && (
           <div className="grid grid-cols-1 gap-2.5">
             {selectedGroup.subs.map((s: string, i: number) => (
               <div key={i} className="mb-2">
                 <p className="text-[8px] font-black text-slate-300 uppercase mb-1.5 px-1 tracking-widest italic">—— {s} ——</p>
                 <div className="grid grid-cols-1 gap-1.5">
                   {ILLNESS_SUBS[s]?.map((sub: string, j: number) => (
                     <button key={j} onClick={() => {setSelectedSub(sub); handlePickMethod(null);}} className="w-full p-4.5 text-left rounded-xl bg-white border border-slate-50 font-black text-sm active:scale-95 flex justify-between items-center shadow-xs">
                       <span className="text-xs">{sub}</span>
                       <span className="text-[7px] bg-indigo-50 text-indigo-600 px-2.5 py-1.5 rounded-lg uppercase font-black shadow-sm">查看调理餐</span>
                     </button>
                   ))}
                 </div>
               </div>
             ))}
           </div>
         )}
       </div>
    </div>
  );

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#fcfcfc] text-slate-800 shadow-2xl relative overflow-x-hidden pb-32">
      <div className="fixed -top-32 -right-32 w-[300px] h-[300px] bg-orange-50/20 rounded-full blur-[80px] -z-10"></div>
      
      {isLoading && (
        <div className="fixed inset-0 z-[1000] bg-white/98 backdrop-blur-xl flex flex-col items-center justify-center p-10 text-center animate-in fade-in">
          <div className="relative mb-6">
            <div className="w-16 h-16 border-[4px] border-orange-50 rounded-full animate-spin border-t-orange-500 shadow-xl"></div>
            <div className="absolute inset-0 flex items-center justify-center text-2xl">🥘</div>
          </div>
          <p className="text-slate-400 font-bold text-xs italic animate-pulse px-6 leading-relaxed">“{loadingMsg}”</p>
        </div>
      )}
      
      {view === 'HOME' && renderHome()}
      {view === 'PROFILE_LIST' && renderProfileList()}
      {view === 'PROFILE_EDIT' && renderProfileEdit()}
      {view === 'SHOPPING_LIST' && renderShoppingList()}
      {view === 'RESULTS' && renderResults()}
      {view === 'FAVORITES' && renderFavorites()}
      {['GROUP_PICKER', 'SUB_PICKER', 'METHOD_PICKER', 'SPECIAL_PICKER', 'SPECIAL_SUB_PICKER'].includes(view) && renderSelectionView()}

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[85%] max-w-[320px] z-[150]">
        <div className="glass rounded-[2.8rem] px-8 py-4 flex justify-between items-center shadow-2xl border border-white/80 transition-all active:scale-95">
          <button onClick={reset} className={`flex flex-col items-center gap-1 transition-all ${view === 'HOME' ? 'scale-110 text-orange-500' : 'opacity-20 hover:opacity-50'}`}>
            <span className="text-xl">🏠</span><span className="text-[7px] font-black uppercase tracking-widest">挑好菜</span>
          </button>
          <button onClick={() => navigateTo('SHOPPING_LIST')} className={`flex flex-col items-center gap-1 transition-all relative ${view === 'SHOPPING_LIST' ? 'scale-110 text-orange-500' : 'opacity-20 hover:opacity-50'}`}>
            <span className="text-xl">🧺</span><span className="text-[7px] font-black uppercase tracking-widest">菜篮子</span>
            {boughtItems.size > 0 && <span className="absolute -top-2 -right-2.5 w-4.5 h-4.5 bg-orange-600 text-white text-[8px] flex items-center justify-center rounded-full font-black ring-2 ring-white shadow-lg animate-bounce">{boughtItems.size}</span>}
          </button>
          <button onClick={() => navigateTo('FAVORITES')} className={`flex flex-col items-center gap-1 transition-all ${view === 'FAVORITES' ? 'scale-110 text-orange-500' : 'opacity-20 hover:opacity-50'}`}>
            <span className="text-xl">❤️</span><span className="text-[7px] font-black uppercase tracking-widest">心头好</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;

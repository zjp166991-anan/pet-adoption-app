
import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PetType, Pet } from '../types';
import { api } from '../services';
import { useAuth } from '../context/AuthContext';
import DonationModal from '../components/DonationModal';

const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [matchingStep, setMatchingStep] = useState(1);
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const [selections, setSelections] = useState<{
    type: PetType | null;
    size: string | null;
    personality: string | null;
  }>({
    type: null,
    size: null,
    personality: null,
  });
  const [isMatching, setIsMatching] = useState(false);

  useEffect(() => {
    // Fetch pets
    api.getPets().then(data => {
      setPets(data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const handleDeletePet = async (e: React.MouseEvent, id: string) => {
    e.preventDefault(); // Prevent navigation
    if (!window.confirm('确定要取消发布（删除）这只宠物吗？此操作无法撤销。')) return;
    
    try {
      await api.deletePet(id);
      
      // Update local state
      setPets(prev => prev.filter(p => p.id !== id));
      
      alert('已取消发布');
    } catch (err) {
      console.error(err);
      alert('删除失败，请稍后重试');
    }
  };

  // 简单的过滤逻辑
  const filteredPets = useMemo(() => {
    return pets.filter(pet => {
      // 1. Filter by Type
      if (selections.type && pet.type !== selections.type) return false;

      // 2. Filter by Size (heuristic based on weight)
      if (selections.size) {
        const weightNum = parseFloat(pet.weight || '0');
        const isSmall = weightNum < 15; // Threshold for "Small" vs "Large"
        
        if (selections.size === '娇小玲珑' && !isSmall) return false;
        if (selections.size === '威武雄壮' && isSmall) return false;
      }

      // 3. Filter by Personality
      if (selections.personality) {
        const p = selections.personality;
        const tagsAndDesc = [...pet.tags, pet.description, pet.energy || ''].join(' ');
        
        if (p === '活泼好动') {
          return tagsAndDesc.includes('活泼') || tagsAndDesc.includes('好动') || tagsAndDesc.includes('High') || tagsAndDesc.includes('Playful') || tagsAndDesc.includes('充沛') || tagsAndDesc.includes('运动') || tagsAndDesc.includes('高');
        }
        if (p === '安静温柔') {
          return tagsAndDesc.includes('安静') || tagsAndDesc.includes('温柔') || tagsAndDesc.includes('乖巧') || tagsAndDesc.includes('Low') || tagsAndDesc.includes('Medium') || tagsAndDesc.includes('慵懒') || tagsAndDesc.includes('低') || tagsAndDesc.includes('中等');
        }
        if (p === '黏人精') {
          return tagsAndDesc.includes('黏人') || tagsAndDesc.includes('亲人') || tagsAndDesc.includes('抱抱') || tagsAndDesc.includes('粘人') || tagsAndDesc.includes('友善');
        }
        if (p === '高冷范') {
          return tagsAndDesc.includes('独立') || tagsAndDesc.includes('高冷') || tagsAndDesc.includes('个性') || tagsAndDesc.includes('Cool');
        }
      }

      return true;
    });
  }, [selections, pets]);

  const handleSelectType = (type: PetType) => {
    setSelections(prev => ({ ...prev, type }));
    setMatchingStep(2);
  };

  const handleSelectSize = (size: string) => {
    setSelections(prev => ({ ...prev, size }));
    setMatchingStep(3);
  };

  const handleSelectPersonality = (p: string) => {
    setSelections(prev => ({ ...prev, personality: p }));
    setIsMatching(true);
    // 模拟匹配过程
    setTimeout(() => {
      setIsMatching(false);
      setMatchingStep(4); // 完成步
    }, 800);
  };

  const resetQuiz = () => {
    setSelections({ type: null, size: null, personality: null });
    setMatchingStep(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
        {/* Sidebar Quiz */}
        <aside className="w-full lg:w-96 flex-shrink-0">
          <div className="sticky top-32 space-y-8">
            <div className="bg-white dark:bg-white/5 rounded-[2.5rem] p-8 border-4 border-secondary/30 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-4 -right-4 size-24 bg-accent/20 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-8 -left-8 size-32 bg-primary/10 rounded-full blur-2xl"></div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-secondary text-3xl font-bold animate-pulse">auto_awesome</span>
                <h2 className="text-2xl font-display font-bold">缘分速配测试</h2>
              </div>
              
              <div className="space-y-10 min-h-[300px] flex flex-col justify-center">
                {matchingStep === 1 && (
                  <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <p className="font-handwritten text-2xl text-primary-soft font-bold mb-4 leading-none italic">1. 你心仪的伙伴类型是？</p>
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => handleSelectType(PetType.DOG)}
                        className={`flex flex-col items-center p-4 border-2 rounded-3xl transition-all group ${selections.type === PetType.DOG ? 'border-primary-soft bg-primary-soft/10 ring-4 ring-primary-soft/10' : 'border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 hover:border-primary-soft/40'}`}
                      >
                        <span className="material-symbols-outlined text-4xl mb-2 group-hover:scale-110 transition-transform">pets</span>
                        <span className="font-bold">汪星人</span>
                      </button>
                      <button 
                        onClick={() => handleSelectType(PetType.CAT)}
                        className={`flex flex-col items-center p-4 border-2 rounded-3xl transition-all group ${selections.type === PetType.CAT ? 'border-secondary bg-secondary/10 ring-4 ring-secondary/10' : 'border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 hover:border-secondary/40'}`}
                      >
                        <span className="material-symbols-outlined text-4xl mb-2 group-hover:scale-110 transition-transform">pets</span>
                        <span className="font-bold">喵星人</span>
                      </button>
                    </div>
                  </section>
                )}

                {matchingStep === 2 && (
                  <section className="animate-in fade-in slide-in-from-right-4 duration-500">
                    <p className="font-handwritten text-2xl text-primary-soft font-bold mb-4 leading-none italic">2. 理想的体型大小？</p>
                    <div className="space-y-3">
                      {['娇小玲珑', '威武雄壮'].map((size) => (
                        <button
                          key={size}
                          onClick={() => handleSelectSize(size)}
                          className={`w-full flex items-center gap-4 p-4 border-2 rounded-2xl transition-all group ${selections.size === size ? 'border-primary-soft bg-primary-soft/5' : 'border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10'}`}
                        >
                          <div className={`size-5 rounded-full border-2 flex items-center justify-center ${selections.size === size ? 'border-primary-soft bg-primary-soft' : 'border-gray-300'}`}>
                            {selections.size === size && <div className="size-2 bg-white rounded-full" />}
                          </div>
                          <div className="text-left">
                            <span className="font-bold block">{size}</span>
                            <span className="text-xs text-gray-500">{size === '娇小玲珑' ? '适合公寓生活' : '需要充足活动空间'}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {matchingStep === 3 && (
                  <section className="animate-in fade-in slide-in-from-right-4 duration-500">
                    <p className="font-handwritten text-2xl text-primary-soft font-bold mb-4 leading-none italic">3. 它们的性格应该是？</p>
                    <div className="flex flex-wrap gap-2">
                      {['活泼好动', '安静温柔', '黏人精', '高冷范'].map(p => (
                        <button 
                          key={p}
                          onClick={() => handleSelectPersonality(p)}
                          className={`px-4 py-2 rounded-full border-2 font-bold text-sm transition-all ${selections.personality === p ? 'border-secondary bg-secondary text-white' : 'border-gray-100 dark:border-white/10 hover:border-secondary hover:bg-secondary/5'}`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {matchingStep === 4 && (
                  <section className="text-center animate-in zoom-in duration-500 py-6">
                    <div className="size-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <span className="material-symbols-outlined text-primary text-4xl fill-icon">check_circle</span>
                    </div>
                    <p className="font-display font-bold text-2xl text-primary mb-3">匹配完成！</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 font-medium">我们为您找到了最合适的伙伴</p>
                    <button onClick={resetQuiz} className="text-sm font-black text-secondary hover:underline underline-offset-4">修改测试结果</button>
                  </section>
                )}

                {isMatching && (
                  <div className="absolute inset-0 bg-white/80 dark:bg-black/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
                    <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="font-display font-bold text-primary">寻找灵魂伴侣中...</p>
                  </div>
                )}
              </div>

              <div className="pt-6 mt-8 border-t border-dashed border-gray-200 dark:border-white/10 flex items-center justify-between">
                <span className="text-xs font-black text-gray-400 italic">
                  {isMatching ? '计算中...' : `已匹配 ${filteredPets.length} 位伙伴`}
                </span>
                {matchingStep > 1 && (
                  <button onClick={resetQuiz} className="text-primary-soft font-black text-xs flex items-center gap-1 hover:underline">
                    <span className="material-symbols-outlined text-sm">restart_alt</span> 重新开始
                  </button>
                )}
              </div>
            </div>
          </div>

            <div className="bg-[#FFD93D]/20 dark:bg-[#FFD93D]/5 rounded-playful p-8 whimsical-border border-4 border-[#FFD93D] text-center shadow-xl shadow-[#FFD93D]/10">
              <span className="material-symbols-outlined text-5xl text-[#FFD93D] mb-4 fill-icon">volunteer_activism</span>
              <p className="font-display font-bold text-xl mb-2">爱心捐助</p>
              <p className="text-sm font-medium mb-6 text-[#2D3436]/70 dark:text-gray-400 leading-relaxed">您的一点心意，能让更多毛孩子在等待新家时吃得更饱。</p>
              <button onClick={() => setIsDonationOpen(true)} className="w-full bg-[#FFD93D] hover:bg-[#FFD93D]/90 text-[#2D3436] font-black py-4 rounded-2xl transition-all shadow-lg active:scale-95">立即支持</button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
            <div>
              <h3 className="text-5xl font-display font-bold text-primary-soft mb-3 italic tracking-tight">
                {matchingStep === 4 
                  ? (filteredPets.length > 0 ? '这些是您的完美匹配！' : '暂无匹配结果')
                  : '为你精选的小可爱们...'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 font-bold text-lg">
                {selections.type ? `正在查看所有 ${selections.type === PetType.DOG ? '汪星人' : '喵星人'}` : '根据你的测试结果，这些小家伙可能很适合你！'}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white dark:bg-white/5 px-6 py-3.5 rounded-2xl border-2 border-gray-100 dark:border-white/10 shadow-sm">
              <span className="material-symbols-outlined text-secondary">sort</span>
              <select className="bg-transparent border-none focus:ring-0 text-sm font-black p-0 cursor-pointer text-[#0e1b0e] dark:text-white">
                <option>按缘分匹配度</option>
                <option>最新加入</option>
                <option>距离最近</option>
              </select>
            </div>
          </header>

          {filteredPets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
              {filteredPets.map((pet, index) => (
                <Link key={pet.id} to={`/pet/${pet.id}`} className="group bg-white dark:bg-white/5 rounded-[3.5rem] p-5 border-2 border-transparent hover:border-primary/20 hover:shadow-[0_20px_50px_rgba(57,224,121,0.1)] transition-all duration-500 flex flex-col h-full">
                  <div className="relative mb-8">
                    <div className={`pet-photo-frame overflow-hidden aspect-square border-4 ${index % 2 === 0 ? 'border-primary/30' : 'border-secondary/30'}`}>
                      <div 
                        className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-700" 
                        style={{ backgroundImage: `url("${pet.imageUrl}")` }}
                      />
                    </div>
                    <div className={`absolute -top-3 -left-3 ${index % 2 === 0 ? 'bg-accent' : 'bg-secondary text-white'} px-5 py-1.5 rounded-full font-display font-bold text-sm rotate-[-12deg] shadow-lg`}>
                      {pet.age}
                    </div>
                    {user && pet.ownerId === user.id ? (
                      <button 
                        onClick={(e) => handleDeletePet(e, pet.id)}
                        className="absolute -top-3 -right-3 size-12 bg-red-500/90 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors shadow-lg z-10"
                        title="取消发布"
                      >
                        <span className="material-symbols-outlined text-2xl">delete</span>
                      </button>
                    ) : (
                      <button className="absolute -top-3 -right-3 size-12 bg-white/90 dark:bg-black/70 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-300 hover:text-primary transition-colors shadow-lg">
                        <span className="material-symbols-outlined text-2xl group-hover:fill-icon transition-all">favorite</span>
                      </button>
                    )}
                  </div>
                  <div className="px-4 text-center flex-1 flex flex-col">
                    <h4 className="text-4xl font-display font-bold mb-2">{pet.name}</h4>
                    <p className="text-primary-soft font-bold text-sm mb-5 tracking-wide">{pet.breed} · {pet.tags[0]}</p>
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-400 font-black mb-8 mt-auto">
                      <span className="material-symbols-outlined text-sm">location_on</span> {pet.location}
                    </div>
                    <button className="w-full bg-primary text-black font-black py-4.5 rounded-[2rem] hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 active:scale-95 text-lg">
                      见见 {pet.name}
                    </button>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center bg-white dark:bg-white/5 rounded-[3rem] border-4 border-dashed border-gray-100 dark:border-white/10">
              <span className="material-symbols-outlined text-6xl text-gray-200 mb-4">search_off</span>
              <p className="text-xl font-bold text-gray-400">哎呀，没有找到完全匹配的伙伴</p>
              <button onClick={resetQuiz} className="mt-4 text-primary font-bold hover:underline">尝试放宽搜索条件</button>
            </div>
          )}
        </div>
      </div>
      
      <DonationModal isOpen={isDonationOpen} onClose={() => setIsDonationOpen(false)} />
    </div>
  );
};

export default LandingPage;

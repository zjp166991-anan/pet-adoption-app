
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services';
import { Pet } from '../types';
import { useAuth } from '../context/AuthContext';

export function PetDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [applicationForm, setApplicationForm] = useState({
    experience: '',
    housing: '',
    family: '',
    reason: ''
  });

  useEffect(() => {
    if (id) {
      api.getPetById(id)
        .then(setPet)
        .catch(err => {
          console.error(err);
          setError('Failed to load pet details');
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!pet) return;

    try {
      await api.submitApplication({
        petId: pet.id,
        ...applicationForm
      });
      setShowApplicationModal(false);
      alert('Application submitted successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to submit application');
    }
  };

  const handleEdit = () => {
    if (pet) {
      navigate(`/edit-pet/${pet.id}`);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (error || !pet) return <div className="min-h-screen flex items-center justify-center text-red-500">{error || 'Pet not found'}</div>;

  const isOwner = user?.id === pet.ownerId;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <span className="material-symbols-outlined mr-2">arrow_back</span>
          返回首页
        </button>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="relative h-96">
            <img
              src={pet.imageUrl}
              alt={pet.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 flex space-x-2">
              <span className="px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full text-sm font-semibold text-gray-900 shadow-sm">
                {pet.status === 'available' ? '待领养' : '已领养'}
              </span>
            </div>
            {isOwner && (
              <button
                onClick={handleEdit}
                className="absolute bottom-4 right-4 bg-blue-600 text-white px-6 py-2 rounded-full shadow-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <span className="material-symbols-outlined mr-2">edit</span>
                编辑信息
              </button>
            )}
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
            {[pet.imageUrl, ...pet.thumbnails].map((thumb, i) => (
              <div 
                key={i}
                onClick={() => setActiveThumb(thumb)}
                className={`min-w-[120px] aspect-square rounded-2xl bg-cover bg-center cursor-pointer transition-all ${activeThumb === thumb ? 'border-4 border-primary shadow-lg scale-95' : 'border-2 border-transparent opacity-70 hover:opacity-100 hover:scale-105'}`}
                style={{ backgroundImage: `url("${thumb}")` }}
              />
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-10">
            <section>
              <h3 className="text-3xl font-black mb-6 flex items-center gap-3 font-display">
                <span className="material-symbols-outlined text-primary text-4xl fill-icon">sentiment_very_satisfied</span>
                关于 {pet.name}
              </h3>
              <p className="text-lg leading-relaxed text-[#4e6b4e] dark:text-gray-300 font-medium">
                {pet.description}
              </p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-white/5 p-8 rounded-3xl border border-[#e7f3e7] dark:border-white/10 shadow-sm">
                <h4 className="font-bold text-xl mb-6 flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary fill-icon">medical_services</span>
                  健康记录
                </h4>
                <ul className="space-y-4 text-sm text-[#4e6b4e] dark:text-gray-300 font-medium">
                  {pet.healthRecords.map((record, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-lg text-primary fill-icon">check_circle</span> 
                      {record}
                    </li>
                  ))}
                  {pet.healthRecords.length === 0 && <li className="text-gray-400 italic">暂无记录</li>}
                </ul>
              </div>

              <div className="bg-primary/5 p-8 rounded-3xl border border-primary/20 shadow-sm">
                <h4 className="font-bold text-xl mb-6 flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">assignment_late</span>
                  领养要求
                </h4>
                <ul className="space-y-4 text-sm text-[#4e6b4e] dark:text-gray-300 font-medium">
                  {pet.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-lg mt-0.5 text-primary">arrow_forward</span> 
                      {req}
                    </li>
                  ))}
                  {pet.requirements.length === 0 && <li className="text-gray-400 italic">暂无具体要求</li>}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Sidebar */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 flex flex-col gap-6">
            <div className="bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-[#e7f3e7] dark:border-white/10 shadow-2xl shadow-black/5">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-5xl font-black tracking-tighter mb-2 font-display">{pet.name}</h1>
                  <p className="text-primary font-bold text-lg">{pet.breed} • {pet.age} • {pet.gender}</p>
                </div>
                <button className="bg-primary/10 text-primary p-3 rounded-2xl hover:bg-primary hover:text-white transition-all shadow-md active:scale-95">
                  <span className="material-symbols-outlined text-2xl fill-icon">favorite</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-10">
                {pet.tags.map(tag => (
                  <div key={tag} className="flex h-10 items-center justify-center gap-2 rounded-full bg-[#e7f3e7] dark:bg-white/10 px-5 text-xs font-bold uppercase tracking-wider text-green-700 dark:text-green-300">
                    <span className="material-symbols-outlined text-lg">check</span>
                    {tag}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 mb-10">
                <MetricBox label="体重" value={pet.weight || '--'} />
                <MetricBox label="颜色" value={pet.color || '--'} />
                <MetricBox label="精力" value={pet.energy || '--'} />
              </div>

              <div className="flex flex-col gap-4">
                <Link 
                  to={`/apply/${pet.id}`}
                  className="w-full bg-primary hover:bg-primary/90 text-black font-black py-5 rounded-2xl text-xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95 text-center"
                >
                  申请领养
                </Link>
                <button className="w-full bg-[#e7f3e7] dark:bg-white/10 hover:bg-[#d5e8d5] dark:hover:bg-white/20 text-[#0e1b0e] dark:text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center gap-3 text-lg">
                  <span className="material-symbols-outlined text-2xl">chat</span>
                  联系机构
                </button>
              </div>
            </div>

            {/* Shelter Card */}
            <div className="bg-white dark:bg-white/5 p-6 rounded-3xl border border-[#e7f3e7] dark:border-white/10 shadow-sm flex items-center gap-5">
              <div className="size-20 rounded-2xl bg-center bg-cover border border-[#e7f3e7] shadow-inner" style={{ backgroundImage: `url("https://picsum.photos/200?random=1")` }} />
              <div className="flex-1">
                <h4 className="font-bold text-lg leading-tight">{pet.shelter}</h4>
                <p className="text-sm text-[#4e974e] flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-sm">location_on</span>
                  {pet.location}
                </p>
                <Link className="text-sm font-bold text-primary mt-2 inline-block hover:underline" to="/">查看全部 14 只宠物</Link>
              </div>
              <button className="p-3 bg-background-light dark:bg-white/5 rounded-xl border border-[#e7f3e7] dark:border-white/10 hover:bg-primary/10 transition-colors">
                <span className="material-symbols-outlined">info</span>
              </button>
            </div>

            {/* Safety Notice */}
            <div className="flex items-start gap-4 p-5 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-100 dark:border-amber-900/30">
              <span className="material-symbols-outlined text-amber-500 mt-1 fill-icon">shield_with_heart</span>
              <div className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                <strong>安全提示：</strong> PawHome 认证的机构永远不会要求通过不安全的渠道付款。在支付任何领养费用之前，请务必亲自前往机构实地考察。
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricBox: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="text-center p-4 rounded-2xl bg-background-light dark:bg-white/5 border border-[#e7f3e7] dark:border-white/5 shadow-sm">
    <p className="text-[10px] text-[#4e974e] font-black uppercase tracking-widest mb-1">{label}</p>
    <p className="text-lg font-black">{value}</p>
  </div>
);

export default PetDetailsPage;

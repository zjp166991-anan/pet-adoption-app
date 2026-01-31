import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services';
import { PetType } from '../types';
import { useAuth } from '../context/AuthContext';

const CITIES = ["上海市", "北京市", "广州市", "深圳市", "杭州市", "成都市", "武汉市", "南京市", "西安市", "重庆市"];

export function PublishPetPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>(); // Get ID for edit mode
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!id); // Loading initial data if editing

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const [formData, setFormData] = useState({
    name: '',
    type: PetType.DOG,
    breed: '',
    age: '',
    gender: '公',
    weight: '',
    color: '',
    energy: 'Medium',
    tags: '',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80',
    location: '上海市',
    shelter: '爱心流浪动物救助站',
    healthRecords: '已绝育, 疫苗齐全',
    requirements: '有爱心, 有固定住所'
  });

  // Fetch pet details if in edit mode
  useEffect(() => {
    if (id && user) {
      api.getPetById(id)
        .then(pet => {
          // Check ownership
          if (pet.ownerId !== user.id) {
            alert('您无权编辑此宠物');
            navigate('/');
            return;
          }

          setFormData({
            name: pet.name,
            type: pet.type,
            breed: pet.breed,
            age: pet.age.replace('岁', ''), // Strip suffix for input
            gender: pet.gender,
            weight: pet.weight.replace('kg', ''), // Strip suffix for input
            color: pet.color,
            energy: pet.energy || 'Medium',
            tags: pet.tags.join(', '), // Join array to string
            description: pet.description,
            imageUrl: pet.imageUrl,
            location: pet.location,
            shelter: pet.shelter,
            healthRecords: pet.healthRecords.join(', '),
            requirements: pet.requirements.join(', ')
          });
        })
        .catch(err => {
          console.error(err);
          alert('加载宠物信息失败');
        })
        .finally(() => {
          setInitialLoading(false);
        });
    }
  }, [id, user, navigate]);

  if (authLoading || initialLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const showLocationInput = !CITIES.includes(formData.location) && formData.location !== '';

  const handleLocationSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__OTHER__') {
      setFormData(prev => ({ ...prev, location: '' }));
    } else {
      setFormData(prev => ({ ...prev, location: val }));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('image', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      setFormData(prev => ({
        ...prev,
        imageUrl: data.url
      }));
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('图片上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const petData = {
        ...formData,
        age: formData.age ? `${formData.age}岁` : '',
        weight: formData.weight ? `${formData.weight}kg` : '',
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        healthRecords: formData.healthRecords.split(',').map(r => r.trim()).filter(Boolean),
        requirements: formData.requirements.split(',').map(r => r.trim()).filter(Boolean),
        thumbnails: [formData.imageUrl],
        gender: formData.gender as '公' | '母'
      };

      if (id) {
        await api.updatePet(id, petData);
        alert('修改成功！');
        navigate(`/pet/${id}`);
      } else {
        await api.createPet(petData);
        alert('发布成功！');
        navigate('/');
      }
    } catch (error) {
      console.error('Failed to save pet:', error);
      alert('保存失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => navigate(id ? `/pet/${id}` : '/')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-8"
        >
          <span className="material-symbols-outlined mr-2">arrow_back</span>
          {id ? '返回详情' : '返回首页'}
        </button>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-orange-500 px-8 py-6">
            <h1 className="text-2xl font-bold text-white">{id ? '编辑送养信息' : '发布送养信息'}</h1>
            <p className="text-orange-100 mt-2">{id ? '修改宠物信息' : '填写宠物详细信息，帮助它找到温暖的家'}</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Info */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">宠物昵称</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="给它起个可爱的名字"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">种类</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value={PetType.DOG}>狗狗</option>
                  <option value={PetType.CAT}>猫咪</option>
                  <option value={PetType.OTHER}>其他</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">品种</label>
                <input
                  type="text"
                  name="breed"
                  required
                  value={formData.breed}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="例如：金毛、中华田园猫"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">年龄</label>
                <div className="relative">
                  <input
                    type="text"
                    name="age"
                    required
                    value={formData.age}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^\d*$/.test(val)) {
                        setFormData(prev => ({
                          ...prev,
                          age: val
                        }));
                      }
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent pr-10"
                    placeholder="请输入数字"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                    岁
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="公">公</option>
                  <option value="母">母</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">体重</label>
                <div className="relative">
                  <input
                    type="text"
                    name="weight"
                    value={formData.weight}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^\d*\.?\d*$/.test(val)) {
                        setFormData(prev => ({
                          ...prev,
                          weight: val
                        }));
                      }
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent pr-10"
                    placeholder="请输入数字"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                    kg
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">花色</label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="例如：棕色、白色"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">所在城市</label>
                <div className="space-y-2">
                  <select
                    name="location"
                    value={showLocationInput ? '__OTHER__' : formData.location}
                    onChange={handleLocationSelect}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    {CITIES.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                    <option value="__OTHER__">其他 (手动输入)</option>
                  </select>
                  
                  {showLocationInput && (
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="请输入具体城市名称"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50"
                      required
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">活力程度</label>
                <select
                  name="energy"
                  value={formData.energy}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="High">精力充沛</option>
                  <option value="Medium">适中</option>
                  <option value="Low">安静</option>
                </select>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">宠物照片</label>
              <div className="space-y-4">
                {/* Preview Area */}
                <div className="relative aspect-video w-full max-w-md bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center group">
                  {formData.imageUrl ? (
                    <>
                      <img 
                        src={formData.imageUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <p className="text-white font-medium">点击下方更换图片</p>
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-400 flex flex-col items-center">
                      <span className="material-symbols-outlined text-4xl mb-2">add_photo_alternate</span>
                      <span>上传照片</span>
                    </div>
                  )}
                </div>

                {/* Upload Controls */}
                <div className="flex gap-4 items-center">
                  <label className="cursor-pointer bg-white px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm flex items-center gap-2">
                    <span className="material-symbols-outlined text-gray-600">upload</span>
                    <span className="text-sm font-medium text-gray-700">
                      {uploading ? '上传中...' : '选择本地图片'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                  
                  <div className="flex-1">
                    <input
                      type="text"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-500 bg-gray-50"
                      placeholder="或输入图片 URL"
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500">支持 JPG, PNG 格式，建议尺寸 16:9</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">性格标签 (逗号分隔)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="例如：亲人, 活泼, 听话"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">详细描述</label>
              <textarea
                name="description"
                required
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="介绍一下它的性格、习惯和故事..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">健康状况 (逗号分隔)</label>
                <input
                  type="text"
                  name="healthRecords"
                  value={formData.healthRecords}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="例如：已绝育, 疫苗齐全"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">领养要求 (逗号分隔)</label>
                <input
                  type="text"
                  name="requirements"
                  value={formData.requirements}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="例如：仅限同城, 接受回访"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="mr-4 px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center disabled:opacity-50"
              >
                {loading ? '发布中...' : (
                  <>
                    <span className="material-symbols-outlined mr-2">check</span>
                    确认发布
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

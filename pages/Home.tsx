
// Import React explicitly to allow usage of React.FC and other namespace features
import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { VideoRow } from '../components/VideoRow';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { GeminiAssistant } from '../components/GeminiAssistant';
import { MOCK_VIDEOS } from '../constants';
import { Video } from '../types';
import { Calendar, Play } from 'lucide-react';
import { supabase } from '../services/supabase';

export const Home: React.FC = () => {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [myListVideos, setMyListVideos] = useState<Video[]>([]);

  const syncUserProfile = async () => {
    const userStr = localStorage.getItem('lumen_user');
    if (!userStr) return;
    
    const localUser = JSON.parse(userStr);
    
    // Busca o status mais recente do banco
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status, role')
      .eq('id', localUser.id)
      .single();

    if (profile) {
      const updatedUser = { 
        ...localUser, 
        subscription: profile.subscription_status,
        role: profile.role 
      };
      localStorage.setItem('lumen_user', JSON.stringify(updatedUser));
    }
  };

  const updateMyList = () => {
      const savedIds = JSON.parse(localStorage.getItem('lumen_mylist') || '[]');
      const filtered = videos.filter(v => savedIds.includes(v.id));
      setMyListVideos(filtered);
  };

  useEffect(() => {
    const init = async () => {
        setLoading(true);
        await syncUserProfile(); // Garante que o usuário veja seu status real de assinatura
        
        try {
            const { data, error } = await supabase.from('videos').select('*');
            
            let finalVideos: Video[] = [];
            if (error || !data || data.length === 0) {
                finalVideos = MOCK_VIDEOS;
            } else {
                finalVideos = data.map((v: any) => ({
                    id: v.id,
                    title: v.title,
                    description: v.description,
                    thumbnailUrl: v.thumbnail_url,
                    videoUrl: v.video_url,
                    duration: v.duration || 'Unknown',
                    category: v.category,
                    isPremium: v.is_premium,
                    isNew: false
                }));
            }
            setVideos(finalVideos);
            
            const savedIds = JSON.parse(localStorage.getItem('lumen_mylist') || '[]');
            setMyListVideos(finalVideos.filter(v => savedIds.includes(v.id)));

        } catch (e) {
            setVideos(MOCK_VIDEOS);
        } finally {
            setLoading(false);
        }
    };

    init();

    window.addEventListener('mylist_updated', updateMyList);
    return () => window.removeEventListener('mylist_updated', updateMyList);
  }, []);

  useEffect(() => {
      if (videos.length > 0) updateMyList();
  }, [videos]);
  
  const featured = videos.length > 0 ? videos[0] : MOCK_VIDEOS[0];
  const trending = videos;
  const kids = videos.filter(v => v.category === 'Infantil');
  const movies = videos.filter(v => v.category === 'Filmes');
  const studies = videos.filter(v => v.category === 'Estudos' || v.category === 'Histórias Bíblicas');
  const dailyRec = videos.length > 2 ? videos[2] : featured; 

  if (loading) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-amber-500 font-bold animate-pulse">Buscando a luz...</p>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Navbar />
      
      <Hero featuredVideo={featured} onPlay={setSelectedVideo} />
      
      {/* Container for rows with adjusted negative margin and spacing */}
      <div className="relative z-20 -mt-2 md:-mt-6 space-y-6">
        
        {myListVideos.length > 0 && (
            <VideoRow 
                title="Minha Lista" 
                videos={myListVideos} 
                onVideoClick={setSelectedVideo}
            />
        )}

        <VideoRow 
            title="Em Alta Hoje" 
            videos={trending} 
            onVideoClick={setSelectedVideo}
        />
        
        <div className="px-4 md:px-8 py-8">
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-2xl p-8 border border-slate-800 flex flex-col md:flex-row items-center gap-8 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[100px] -z-10 group-hover:bg-amber-500/10 transition-colors"></div>
                <div className="relative w-full md:w-80 aspect-video flex-shrink-0 rounded-xl overflow-hidden shadow-2xl cursor-pointer" onClick={() => setSelectedVideo(dailyRec)}>
                    <img src={dailyRec.thumbnailUrl} alt={dailyRec.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-12 h-12 text-white fill-current" />
                    </div>
                </div>
                <div className="flex-1">
                    <div className="flex items-center space-x-2 text-amber-500 mb-3">
                        <div className="bg-amber-500/10 p-2 rounded-lg"><Calendar className="w-5 h-5" /></div>
                        <span className="text-xs font-black uppercase tracking-[0.2em]">Recomendação do Dia</span>
                    </div>
                    <h3 className="text-3xl font-black text-white mb-3">{dailyRec.title}</h3>
                    <p className="text-gray-400 text-lg line-clamp-2 mb-6 leading-relaxed font-light">
                        {dailyRec.description}
                    </p>
                    <button 
                        onClick={() => setSelectedVideo(dailyRec)} 
                        className="bg-white text-slate-950 px-8 py-3 rounded-full font-bold hover:bg-amber-500 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                    >
                        Assistir Agora
                    </button>
                </div>
            </div>
        </div>

        {movies.length > 0 && (
            <VideoRow 
                title="Grandes Produções" 
                videos={movies} 
                isLarge 
                onVideoClick={setSelectedVideo}
            />
        )}

        {kids.length > 0 && (
            <VideoRow 
                title="Lumen Kids: Diversão & Valores" 
                videos={kids} 
                onVideoClick={setSelectedVideo}
            />
        )}

         {studies.length > 0 && (
            <VideoRow 
                title="Estudos e Histórias Bíblicas" 
                videos={studies} 
                onVideoClick={setSelectedVideo}
            />
        )}
        
      </div>

      <GeminiAssistant />
      
      <VideoPlayerModal 
        video={selectedVideo} 
        onClose={() => setSelectedVideo(null)} 
      />
    </div>
  );
};

import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, PlayCircle, Lock, Plus, Check } from 'lucide-react';
import { Video } from '../types';

interface VideoRowProps {
  title: string;
  videos: Video[];
  isLarge?: boolean;
  onVideoClick: (video: Video) => void;
}

export const VideoRow: React.FC<VideoRowProps> = ({ title, videos, isLarge = false, onVideoClick }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [myList, setMyList] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('lumen_mylist');
    if (saved) setMyList(JSON.parse(saved));
  }, []);

  const toggleMyList = (e: React.MouseEvent, videoId: string) => {
    e.stopPropagation();
    let newList;
    if (myList.includes(videoId)) {
      newList = myList.filter(id => id !== videoId);
    } else {
      newList = [...myList, videoId];
    }
    setMyList(newList);
    localStorage.setItem('lumen_mylist', JSON.stringify(newList));
    // Emit custom event for Home page to refresh "Minha Lista" row
    window.dispatchEvent(new Event('mylist_updated'));
  };

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { current } = rowRef;
      const scrollAmount = direction === 'left' ? -current.clientWidth / 1.5 : current.clientWidth / 1.5;
      current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (videos.length === 0) return null;

  return (
    <div className="py-6 px-4 md:px-8 group/row">
      <h2 className="text-xl md:text-2xl font-semibold text-gray-100 mb-4 hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-2">
        {title}
        <span className="text-xs text-amber-500 opacity-0 group-hover/row:opacity-100 transition-opacity font-normal">Ver tudo &gt;</span>
      </h2>
      
      <div className="relative group">
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-40 bg-black/50 hover:bg-black/70 w-12 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-r-md"
        >
          <ChevronLeft className="w-8 h-8 text-white" />
        </button>

        <div 
          ref={rowRef}
          className="flex space-x-4 overflow-x-scroll no-scrollbar py-4 px-2 scroll-smooth"
        >
          {videos.map((video) => (
            <div 
              key={video.id}
              onClick={() => onVideoClick(video)}
              className={`flex-none relative cursor-pointer transition-all duration-300 ease-out hover:scale-105 z-0 hover:z-10 ${isLarge ? 'w-[200px] md:w-[300px]' : 'w-[180px] md:w-[280px]'}`}
            >
              <div className="relative group/card">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className={`w-full object-cover rounded-md shadow-lg ${isLarge ? 'h-[300px] md:h-[450px]' : 'aspect-video'}`}
                  />
                  
                  {/* Premium Badge */}
                  {video.isPremium && (
                      <div className="absolute top-2 right-2 bg-amber-500 text-black text-[10px] font-bold px-2 py-0.5 rounded shadow-lg flex items-center gap-1 z-20">
                          <Lock className="w-3 h-3" /> PREMIUM
                      </div>
                  )}

                  {/* Hover Buttons */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 rounded-md flex flex-col items-center justify-center gap-4 z-10">
                     <PlayCircle className="w-16 h-16 text-white/90 drop-shadow-xl" />
                     <button 
                        onClick={(e) => toggleMyList(e, video.id)}
                        className="bg-white/20 hover:bg-white/40 backdrop-blur-md p-2 rounded-full transition-colors border border-white/30"
                        title={myList.includes(video.id) ? "Remover da Lista" : "Adicionar à Lista"}
                     >
                        {myList.includes(video.id) ? <Check className="w-5 h-5 text-green-400" /> : <Plus className="w-5 h-5 text-white" />}
                     </button>
                  </div>
              </div>
              
              {video.progress && (
                <div className="absolute bottom-[3.5rem] left-2 right-2 h-1 bg-gray-600 rounded-full overflow-hidden z-20">
                  <div 
                    className="h-full bg-amber-500" 
                    style={{ width: `${video.progress}%` }}
                  />
                </div>
              )}

              <div className="mt-3 px-1">
                 <p className="text-sm font-bold text-gray-100 truncate group-hover:text-amber-400 transition-colors">{video.title}</p>
                 <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-gray-400 uppercase">{video.duration}</span>
                    <span className="text-[10px] text-amber-500/80 font-bold">{video.category}</span>
                 </div>
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-40 bg-black/50 hover:bg-black/70 w-12 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-l-md"
        >
          <ChevronRight className="w-8 h-8 text-white" />
        </button>
      </div>
    </div>
  );
};
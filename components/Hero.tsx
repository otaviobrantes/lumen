
import React from 'react';
import { Play, Info } from 'lucide-react';
import { Button } from './Button';
import { Video } from '../types';

interface HeroProps {
  featuredVideo: Video;
  onPlay: (video: Video) => void;
}

export const Hero: React.FC<HeroProps> = ({ featuredVideo, onPlay }) => {
  return (
    <div className="relative w-full h-[70vh] md:h-[90vh]">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src={featuredVideo.thumbnailUrl} 
          alt={featuredVideo.title} 
          className="w-full h-full object-cover"
        />
        {/* Deep Gradient Overlays for Netflix Look */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/60 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
        {/* Extra Bottom Overlay to blend with rows */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-950 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative z-30 h-full flex flex-col justify-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="max-w-2xl">
           <div className="flex items-center space-x-3 mb-4">
                <span className="bg-amber-600 text-white text-[10px] md:text-xs font-black px-2 py-0.5 rounded shadow-lg shadow-amber-950/20">TOP 10 HOJE</span>
                <span className="text-amber-400 text-sm font-semibold tracking-[0.2em] uppercase drop-shadow-md">Conteúdo Original Lumen</span>
           </div>
          <h1 className="text-5xl md:text-8xl font-black text-white mb-4 drop-shadow-2xl tracking-tighter leading-[0.9]">
            {featuredVideo.title}
          </h1>
          <p className="text-lg md:text-xl text-gray-100 mb-8 line-clamp-3 drop-shadow-md font-medium max-w-xl">
            {featuredVideo.description}
          </p>
          <div className="flex space-x-4">
            <Button 
                variant="primary" 
                size="lg" 
                onClick={() => onPlay(featuredVideo)}
                className="text-black hover:bg-amber-400 shadow-xl shadow-amber-900/10 active:scale-95 transition-all"
            >
              <Play className="w-5 h-5 mr-2 fill-current" />
              Assistir Agora
            </Button>
            <Button variant="secondary" size="lg" className="bg-white/10 backdrop-blur-md hover:bg-white/20 border border-white/20">
              <Info className="w-5 h-5 mr-2" />
              Ver Mais Detalhes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

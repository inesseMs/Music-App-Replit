import { useState, useRef, useEffect } from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2, Home, Compass, Heart, Library } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { motion } from "framer-motion";

const tracks = [
  {
    title: "Dreams",
    artist: "Artist One",
    image: "https://picsum.photos/300?1",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    title: "Night Drive",
    artist: "Artist Two",
    image: "https://picsum.photos/300?2",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    title: "Neon Lights",
    artist: "Synthwave",
    image: "https://picsum.photos/300?3",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  },
  {
    title: "Chill Vibes",
    artist: "Lo-Fi",
    image: "https://picsum.photos/300?4",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
  },
  {
    title: "Summer Breeze",
    artist: "Tropical",
    image: "https://picsum.photos/300?5",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
  },
  {
    title: "Midnight City",
    artist: "Retro",
    image: "https://picsum.photos/300?6",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"
  }
];

export default function MusicApp() {
  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = tracks[currentTrackIdx];

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(currentTrack.audio);
    }

    const audio = audioRef.current;
    
    // Update src if changed
    if (audio.src !== currentTrack.audio) {
      audio.src = currentTrack.audio;
      audio.load();
      if (isPlaying) {
        audio.play();
      }
    }

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      nextTrack();
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("loadedmetadata", updateProgress);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("loadedmetadata", updateProgress);
    };
  }, [currentTrackIdx]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIdx((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIdx((prev) => (prev - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current && audioRef.current.duration) {
      const seekTime = (value[0] / 100) * audioRef.current.duration;
      audioRef.current.currentTime = seekTime;
      setProgress(value[0]);
    }
  };

  const playTrack = (index: number) => {
    setCurrentTrackIdx(index);
    setIsPlaying(true);
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans selection:bg-primary/30">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar flex flex-col p-6 border-r border-white/5 z-10 shrink-0">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary/20">
            M
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">MyMusic</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={<Home size={20} />} label="Accueil" active />
          <SidebarItem icon={<Compass size={20} />} label="Explorer" />
          <SidebarItem icon={<Library size={20} />} label="Bibliothèque" />
          
          <div className="pt-6 pb-2">
            <p className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-3">Vos collections</p>
            <SidebarItem icon={<Heart size={20} />} label="Favoris" />
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col min-w-0 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-0 w-full h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 pointer-events-none"></div>
        
        <div className="flex-1 overflow-y-auto p-8 pb-32 z-10">
          <header className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white tracking-tight mb-1">Playlists pour vous</h2>
              <p className="text-muted-foreground text-sm">Basé sur vos écoutes récentes</p>
            </div>
            
            <div className="w-10 h-10 rounded-full bg-card border border-white/10 overflow-hidden cursor-pointer hover:border-primary/50 transition-colors">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" className="w-full h-full object-cover bg-white/5" />
            </div>
          </header>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {tracks.map((track, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.4 }}
                className="group relative bg-card/50 hover:bg-card border border-transparent hover:border-white/5 p-4 rounded-xl cursor-pointer transition-all duration-300 flex flex-col"
                onClick={() => playTrack(idx)}
              >
                <div className="relative aspect-square w-full rounded-md overflow-hidden mb-4 shadow-md group-hover:shadow-xl transition-shadow duration-300">
                  <img 
                    src={track.image} 
                    alt={track.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  
                  {/* Play button overlay */}
                  <div className={`absolute bottom-2 right-2 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg transform transition-all duration-300 ${currentTrackIdx === idx && isPlaying ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'}`}>
                    {currentTrackIdx === idx && isPlaying ? <Pause size={18} className="fill-current" /> : <Play size={18} className="fill-current ml-1" />}
                  </div>
                </div>
                
                <h3 className="font-semibold text-white truncate text-sm mb-1 group-hover:text-primary transition-colors">{track.title}</h3>
                <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
                
                {currentTrackIdx === idx && (
                  <div className="absolute top-2 right-2 flex gap-1">
                     <span className="w-1 h-3 bg-primary rounded-full animate-[pulse_1s_ease-in-out_infinite]"></span>
                     <span className="w-1 h-2 bg-primary rounded-full animate-[pulse_1s_ease-in-out_infinite_0.2s] mt-1"></span>
                     <span className="w-1 h-4 bg-primary rounded-full animate-[pulse_1s_ease-in-out_infinite_0.4s] -mt-1"></span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      {/* Player (Fixed Bottom) */}
      <div className="fixed bottom-0 left-0 right-0 h-24 bg-background/80 backdrop-blur-xl border-t border-white/5 flex items-center justify-between px-6 z-50">
        {/* Track Info */}
        <div className="flex items-center w-[30%] min-w-[200px]">
          <div className="w-14 h-14 rounded-md overflow-hidden mr-4 shadow-md bg-white/5 shrink-0">
            <img 
              src={currentTrack.image} 
              alt={currentTrack.title} 
              className={`w-full h-full object-cover ${isPlaying ? 'animate-[spin_20s_linear_infinite]' : ''}`} 
              style={{ borderRadius: isPlaying ? '50%' : '0.375rem', transition: 'border-radius 0.5s ease' }}
            />
          </div>
          <div className="flex flex-col truncate">
            <span className="font-semibold text-white text-sm truncate hover:underline cursor-pointer">{currentTrack.title}</span>
            <span className="text-xs text-muted-foreground truncate hover:underline cursor-pointer">{currentTrack.artist}</span>
          </div>
          <button className="ml-4 text-muted-foreground hover:text-white transition-colors">
            <Heart size={18} />
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center max-w-[40%] w-full">
          <div className="flex items-center gap-6 mb-2">
            <button 
              onClick={prevTrack}
              className="text-muted-foreground hover:text-white transition-colors p-2"
            >
              <SkipBack size={20} className="fill-current" />
            </button>
            
            <button 
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shadow-md"
            >
              {isPlaying ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ml-1" />}
            </button>
            
            <button 
              onClick={nextTrack}
              className="text-muted-foreground hover:text-white transition-colors p-2"
            >
              <SkipForward size={20} className="fill-current" />
            </button>
          </div>
          
          <div className="flex items-center w-full gap-3">
            <span className="text-[10px] text-muted-foreground w-8 text-right tabular-nums">
              {formatTime((progress / 100) * duration || 0)}
            </span>
            <Slider 
              value={[progress]} 
              max={100} 
              step={0.1}
              onValueChange={handleSeek}
              className="w-full"
            />
            <span className="text-[10px] text-muted-foreground w-8 tabular-nums">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Extra Controls */}
        <div className="flex items-center justify-end w-[30%] min-w-[200px] gap-3 text-muted-foreground">
          <Volume2 size={18} />
          <Slider defaultValue={[70]} max={100} step={1} className="w-24" />
        </div>
      </div>
    </div>
  );
}

// Helper Components & Functions
function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`flex items-center gap-4 px-3 py-2.5 rounded-md cursor-pointer transition-all duration-200 group ${active ? 'bg-white/10 text-white font-medium' : 'text-sidebar-foreground hover:bg-white/5 hover:text-white'}`}>
      <span className={`${active ? 'text-primary' : 'group-hover:text-white transition-colors'}`}>{icon}</span>
      <span className="text-sm">{label}</span>
    </div>
  );
}

function formatTime(seconds: number) {
  if (!seconds || isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
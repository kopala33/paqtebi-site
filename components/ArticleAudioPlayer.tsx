
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, Volume2, Loader2 } from 'lucide-react';
import { generateArticleAudio } from '../services/geminiService';

interface ArticleAudioPlayerProps {
  text: string;
}

export const ArticleAudioPlayer: React.FC<ArticleAudioPlayerProps> = ({ text }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Cleanup audio URL on unmount
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  const handlePlay = async () => {
    // If paused, resume
    if (isPaused && audioRef.current) {
      audioRef.current.play();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    // If already playing, do nothing
    if (isPlaying) return;

    // If audio already loaded, just play it
    if (audioRef.current && audioUrlRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      return;
    }

    // Generate new audio
    setIsLoading(true);
    setError(null);

    try {
      const audioUrl = await generateArticleAudio(text);
      
      if (!audioUrl) {
        setError('ვერ მოხერხდა აუდიოს გენერირება');
        setIsLoading(false);
        return;
      }

      // Clean up previous audio URL if exists
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }

      audioUrlRef.current = audioUrl;

      // Create audio element
      const audio = new Audio(audioUrl);
      audio.playbackRate = playbackRate;
      audioRef.current = audio;

      // Set up event handlers
      audio.onended = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };

      audio.onerror = (e) => {
        console.error('Audio playback error:', e);
        setError('ვერ მოხერხდა აუდიოს დაკვრა');
        setIsPlaying(false);
        setIsPaused(false);
        setIsLoading(false);
      };

      audio.onplay = () => {
        setIsPlaying(true);
        setIsLoading(false);
      };

      // Play audio
      await audio.play();
    } catch (error) {
      console.error('Error generating/playing audio:', error);
      setError('ვერ მოხერხდა კითხვა. გთხოვთ სცადოთ მოგვიანებით.');
      setIsLoading(false);
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setIsPaused(false);
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  return (
    <div className="bg-news-light dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800/60 rounded-sm p-4 mb-6 flex items-center justify-between animate-in fade-in slide-in-from-left duration-500 transition-colors duration-300">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isPlaying ? 'bg-news-accent text-white animate-pulse' : isLoading ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
          {isLoading ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <Volume2 size={20} />
          )}
        </div>
        <div>
          <h4 className="font-bold text-news-black dark:text-white text-sm">მოუსმინეთ სტატიას</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {isLoading 
              ? 'ხმის გენერირება...' 
              : isPlaying 
                ? 'მიმდინარეობს კითხვა...' 
                : error 
                  ? error 
                  : 'AI-ით გენერირებული ქართული ხმა'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded-sm p-1">
          {[1, 1.25, 1.5].map(rate => (
            <button
              key={rate}
              onClick={() => handleRateChange(rate)}
              className={`px-2 py-0.5 text-[10px] font-bold rounded-sm transition-colors ${playbackRate === rate ? 'bg-news-accent text-white' : 'text-gray-500 dark:text-gray-400 hover:text-news-black dark:hover:text-white'}`}
            >
              {rate}x
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {isLoading ? (
            <button
              disabled
              className="p-2 bg-gray-300 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-full cursor-not-allowed"
              title="გენერირება..."
            >
              <Loader2 size={18} className="animate-spin" />
            </button>
          ) : !isPlaying && !isPaused ? (
            <button
              onClick={handlePlay}
              disabled={!!error}
              className="p-2 bg-news-black dark:bg-gray-700 text-white rounded-full hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors disabled:bg-gray-300 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
              title="მოსმენა"
            >
              <Play size={18} fill="currentColor" />
            </button>
          ) : isPaused ? (
            <button
              onClick={handlePlay}
              className="p-2 bg-news-black dark:bg-gray-700 text-white rounded-full hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors"
              title="გაგრძელება"
            >
              <Play size={18} fill="currentColor" />
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="p-2 bg-news-accent text-white rounded-full hover:bg-red-700 transition-colors"
              title="დაპაუზება"
            >
              <Pause size={18} fill="currentColor" />
            </button>
          )}

          {(isPlaying || isPaused) && (
            <button
              onClick={handleStop}
              className="p-2 bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
              title="გაჩერება"
            >
              <Square size={18} fill="currentColor" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

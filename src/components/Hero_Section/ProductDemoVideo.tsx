import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PhoneMockup from './PhoneMockup';

import { Play, Pause, RotateCcw } from 'lucide-react';
import Scene1Problem from './Scene1Problem';
import Scene2Solution from './Scene2Solution';
import Scene3Dashboard from './Scene3Dashboard';
import Scene4Channels from './Scene4Channels';
import Scene5Success from './Scene5Success';

interface ProductDemoVideoProps {
  autoPlay?: boolean;
  className?: string;
}

const SCENE_DURATIONS = [2500, 2500, 4000, 4000, 4000]; // 17 seconds total - slower pace
const TOTAL_DURATION = SCENE_DURATIONS.reduce((a, b) => a + b, 0);

const sceneVariants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 1.05 }
};

const ProductDemoVideo = ({ autoPlay = true, className = '' }: ProductDemoVideoProps) => {
  const [currentScene, setCurrentScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [progress, setProgress] = useState(0);

  const scenes = [
    <Scene1Problem key="scene1" />,
    <Scene2Solution key="scene2" />,
    <Scene3Dashboard key="scene3" />,
    <Scene4Channels key="scene4" />,
    <Scene5Success key="scene5" />
  ];

  const getSceneStartTime = (sceneIndex: number) => {
    return SCENE_DURATIONS.slice(0, sceneIndex).reduce((a, b) => a + b, 0);
  };

  const restart = useCallback(() => {
    setCurrentScene(0);
    setProgress(0);
    setIsPlaying(true);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setProgress(prev => {
        const nextProgress = prev + 50;
        const newProgress = nextProgress >= TOTAL_DURATION ? 0 : nextProgress;

        // Calculate current scene based on progress
        let elapsed = 0;
        for (let i = 0; i < SCENE_DURATIONS.length; i++) {
          elapsed += SCENE_DURATIONS[i];
          if (newProgress < elapsed) {
            if (currentScene !== i) {
              setCurrentScene(i);
            }
            break;
          }
        }

        return newProgress;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPlaying, currentScene]);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* Phone with animated scenes */}
      <PhoneMockup>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScene}
            variants={sceneVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="h-full"
          >
            {scenes[currentScene]}
          </motion.div>
        </AnimatePresence>
      </PhoneMockup>

      {/* Controls */}
      <div className="mt-6 flex flex-col items-center gap-3">
        {/* Progress bar */}
        <div className="w-48 h-1.5 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            style={{ width: `${(progress / TOTAL_DURATION) * 100}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>

        {/* Scene indicators */}
        <div className="flex gap-2">
          {scenes.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentScene(index);
                setProgress(getSceneStartTime(index));
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${currentScene === index
                ? 'bg-primary w-6'
                : currentScene > index
                  ? 'bg-primary/60'
                  : 'bg-muted-foreground/30'
                }`}
            />
          ))}
        </div>

        {/* Play/Pause/Restart buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>
          <button
            onClick={restart}
            className="w-10 h-10 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center hover:bg-secondary/80 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Duration label */}
        <p className="text-xs text-muted-foreground">
          {Math.ceil(progress / 1000)}s / {TOTAL_DURATION / 1000}s
        </p>
      </div>
    </div>
  );
};

export default ProductDemoVideo;

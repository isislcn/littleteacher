import { useEffect } from 'react';
import { StoryReader } from '../../components/StoryReader';
import type { LessonProps } from './Lesson';

export function StoryTime({ topic, onDone, setStep }: LessonProps) {
  useEffect(() => { setStep(1); }, [setStep]);
  return <StoryReader topic={topic} onEnd={onDone} />;
}

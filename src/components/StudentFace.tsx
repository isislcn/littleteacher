import type { Mood, Student } from '../content/types';
import { Avatar } from './Avatar';

export function StudentFace({ student, mood, size = 54 }: { student: Student; mood?: Mood | 'proud'; size?: number }) {
  return <Avatar look={{ skin: student.skin, hair: student.hair, style: student.style }} mood={mood} size={size} />;
}

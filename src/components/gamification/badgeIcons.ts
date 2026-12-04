import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import {
  faAward, faBolt, faBook, faBookBookmark, faBookOpen, faBrain, faBullseye,
  faChalkboardUser, faClipboardCheck, faCrown, faFire, faFireFlameCurved,
  faFlagCheckered, faGem, faGraduationCap, faMedal, faPenToSquare, faRocket,
  faSeedling, faShareNodes, faShieldHalved, faStar, faTrophy, faUsers, faVideo,
} from '@fortawesome/free-solid-svg-icons';

const BADGE_ICONS: Record<string, IconDefinition> = {
  'First Class': faGraduationCap,
  'Regular Learner': faBookOpen,
  'Dedicated Learner': faAward,
  'Class Champion': faCrown,
  'First Quiz': faClipboardCheck,
  'Quiz Regular': faPenToSquare,
  'Perfect Score': faBullseye,
  'Sharp Mind': faBrain,
  'Getting Started': faSeedling,
  'Streak 7': faFire,
  'Streak 30': faFireFlameCurved,
  'Streak 90': faRocket,
  '100 XP Club': faStar,
  '500 XP Club': faGem,
  '1000 XP Club': faTrophy,
  'Challenge Rookie': faFlagCheckered,
  'Challenge Champion': faBolt,
  'First Class Taught': faChalkboardUser,
  'Experienced Tutor': faBookBookmark,
  'Veteran Tutor': faShieldHalved,
  'Century Tutor': faMedal,
  'Group Leader': faUsers,
  'Resource Sharer': faShareNodes,
  'Library Builder': faBook,
  'Class Recorder': faVideo,
};

export const badgeIcon = (name: string): IconDefinition => BADGE_ICONS[name] ?? faMedal;

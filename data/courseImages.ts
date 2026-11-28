export interface CourseImageMeta {
  imageUrl: string;
  flag: string;
  categoryLabel: string;
  categoryBadgeClass: string;
  deliveryIcon: string;
  tagline: string;
  accentColor: string;
}

export const COURSE_IMAGES_MAP: Record<string, string> = {
  // German Courses
  'course-ger-intensive':
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80', // Modern medical stethoscope & clinical charts
  'course-ger-grammar-06':
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80', // Classic scholarly study desk with open grammar notes & fountain pen
  'course-ger-phonetics':
    'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=1200&q=80', // Acoustic language lab with studio headphones & microphone
  'course-ger-medical':
    'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80', // Healthcare nurse with clinical records & stethoscope
  'course-ger-b1-mock':
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80', // Proctored exam testing desk with timer & papers
  'course-ger-foundations':
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80', // Vibrant beginner language classroom with notebooks & alphabet
  // English Course
  'course-eng-ielts':
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80', // Cambridge academy library & IELTS group
  // Japanese Course
  'course-jpn-jlpt':
    'https://images.unsplash.com/photo-1528164344705-475426879c0d?auto=format&fit=crop&w=1200&q=80', // Japanese pagoda, cherry blossoms & cultural study
  // Additional Language Defaults
  'lang-fr':
    'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80', // Parisian architecture & French scholarship
  'lang-it':
    'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80', // Italian cultural arts & heritage
  'lang-ko':
    'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1200&q=80', // Modern Korean academic study
  'lang-zh':
    'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=1200&q=80', // Mandarin Hanzi & Chinese scholarly heritage
  'lang-ru':
    'https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?auto=format&fit=crop&w=1200&q=80', // Russian medical & aerospace academia
};

export const LANGUAGE_FLAGS: Record<string, string> = {
  German: '🇩🇪',
  'lang-de': '🇩🇪',
  English: '🇬🇧',
  'lang-en': '🇬🇧',
  Japanese: '🇯🇵',
  'lang-ja': '🇯🇵',
  French: '🇫🇷',
  'lang-fr': '🇫🇷',
  Italian: '🇮🇹',
  'lang-it': '🇮🇹',
  Korean: '🇰🇷',
  'lang-ko': '🇰🇷',
  'Chinese / Mandarin': '🇨🇳',
  Chinese: '🇨🇳',
  'lang-zh': '🇨🇳',
  Russian: '🇷🇺',
  'lang-ru': '🇷🇺',
};

export function getCourseCoverImage(course: { id?: string; languageId?: string; languageName?: string; thumbnail?: string; category?: string }): string {
  if (course.id && COURSE_IMAGES_MAP[course.id]) {
    return COURSE_IMAGES_MAP[course.id];
  }
  if (course.languageId && COURSE_IMAGES_MAP[course.languageId]) {
    return COURSE_IMAGES_MAP[course.languageId];
  }
  if (course.thumbnail && course.thumbnail.startsWith('http')) {
    return course.thumbnail;
  }
  // Fallbacks by category
  if (course.category === 'Clinical' || (course.category as string) === 'Medical') {
    return COURSE_IMAGES_MAP['course-ger-medical'];
  }
  if (course.category === 'Audio Lab') {
    return COURSE_IMAGES_MAP['course-ger-phonetics'];
  }
  if (course.category === 'Grammar') {
    return COURSE_IMAGES_MAP['course-ger-grammar-06'];
  }
  if (course.category === 'Exam Prep') {
    return COURSE_IMAGES_MAP['course-ger-b1-mock'];
  }
  return COURSE_IMAGES_MAP['course-ger-intensive'];
}

export function getCourseFlag(course: { languageName?: string; languageId?: string }): string {
  if (course.languageName && LANGUAGE_FLAGS[course.languageName]) {
    return LANGUAGE_FLAGS[course.languageName];
  }
  if (course.languageId && LANGUAGE_FLAGS[course.languageId]) {
    return LANGUAGE_FLAGS[course.languageId];
  }
  return '🌐';
}

export function getCategoryBadge(category?: string): { label: string; icon: string; badgeClass: string } {
  switch (category) {
    case 'Flagship':
      return {
        label: 'Flagship Immersion',
        icon: 'stars',
        badgeClass: 'bg-rose-600/90 text-white border-rose-400/30 shadow-rose-900/40',
      };
    case 'Clinical':
      return {
        label: 'Clinical Nursing',
        icon: 'medical_services',
        badgeClass: 'bg-emerald-600/90 text-white border-emerald-400/30 shadow-emerald-900/40',
      };
    case 'Audio Lab':
      return {
        label: 'Acoustic Audio Lab',
        icon: 'graphic_eq',
        badgeClass: 'bg-cyan-600/90 text-white border-cyan-400/30 shadow-cyan-900/40',
      };
    case 'Grammar':
      return {
        label: 'Grammar Core',
        icon: 'menu_book',
        badgeClass: 'bg-indigo-600/90 text-white border-indigo-400/30 shadow-indigo-900/40',
      };
    case 'Exam Prep':
      return {
        label: 'Official Exam Prep',
        icon: 'fact_check',
        badgeClass: 'bg-amber-600/90 text-white border-amber-400/30 shadow-amber-900/40',
      };
    default:
      return {
        label: category || 'Specialized Track',
        icon: 'school',
        badgeClass: 'bg-slate-700/90 text-white border-slate-500/30 shadow-slate-900/40',
      };
  }
}

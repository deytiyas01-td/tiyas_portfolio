import { ExternalLinkEntry } from '../types/lab';

/**
 * TIYAS LAB — Central Hyperlink Configuration
 * ---------------------------------------------------------------------------
 * All 22 embedded hyperlinks were extracted directly from the owner's
 * original CV PDF (`public/assets/Tiyas_Dey_CV.pdf`).
 */
export const PORTFOLIO_LINKS: Record<string, ExternalLinkEntry> = {
  // Profile Links
  linkedin: {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/tiyas-dey-71424838a?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    placeholderHint: 'LinkedIn profile URL',
    category: 'profile',
  },
  github: {
    label: 'GitHub',
    url: 'https://github.com/deytiyas01-td',
    placeholderHint: 'GitHub profile URL',
    category: 'profile',
  },
  portfolio: {
    label: 'Portfolio',
    url: 'https://my-tiyas-portfolio.vercel.app/',
    placeholderHint: 'Deployed portfolio URL',
    category: 'profile',
  },

  // Project Links
  projectFakeNewsGithub: {
    label: 'GitHub Repository',
    url: 'https://github.com/deytiyas01-td/my-fake-news-app',
    placeholderHint: 'Multilingual & Multimodal Fake News Detector repo',
    category: 'project',
  },
  projectWaterPollutionGithub: {
    label: 'GitHub Repository',
    url: 'https://github.com/deytiyas01-td/water-pollution-detection',
    placeholderHint: 'Water Pollution Detection Using Grounding DINO repo',
    category: 'project',
  },
  projectExteriorObjectGithub: {
    label: 'GitHub Repository',
    url: 'https://github.com/deytiyas01-td/exterior_object_detection',
    placeholderHint: 'Exterior Object Detection repo',
    category: 'project',
  },
  projectSmartDiagnosticGithub: {
    label: 'GitHub Repository',
    url: 'https://github.com/deytiyas01-td/smart_diagonestic_center',
    placeholderHint: 'Smart Diagnostic Centre repo',
    category: 'project',
  },
  projectSmartDiagnosticLive: {
    label: 'Live Demo',
    url: 'https://digital-diagnostic-centre.vercel.app/',
    placeholderHint: 'Smart Diagnostic Centre Live Demo URL',
    category: 'project',
  },

  // Experience Credential Links
  expIedcCredentials: {
    label: 'Credentials',
    url: 'https://drive.google.com/file/d/1yQPlpU8UA3LHfvYMXqyWJMWqQ9qga2mA/view?usp=sharing',
    placeholderHint: 'IEDC Laboratory UEM Kolkata internship credential URL',
    category: 'experience',
  },
  expIemrfCredentials: {
    label: 'Credentials',
    url: 'https://drive.google.com/file/d/1O9ZK8zhM1uxl6YmwXuRSEFuP4SdBqcSv/view?usp=sharing',
    placeholderHint: 'IEMRF internship credential URL',
    category: 'experience',
  },
  expYuvainternCredentials: {
    label: 'Credentials',
    url: 'https://drive.google.com/file/d/1rkcjDQqEBnTny_EeOb9HI1sb0CUC53cW/view?usp=sharing',
    placeholderHint: 'Yuvaintern internship credential URL',
    category: 'experience',
  },
  expCodenovaCredentials1: {
    label: 'Credentials 1',
    url: 'https://drive.google.com/file/d/1zmMMk-PuvnUX08u71c6i_lWLttMnD1zt/view?usp=sharing',
    placeholderHint: 'Codenova internship credential 1 URL',
    category: 'experience',
  },
  expCodenovaCredentials2: {
    label: 'Credentials 2',
    url: 'https://drive.google.com/file/d/1igxHsUolVUGWQZ6SK34YU_BcoNLv6pOh/view?usp=sharing',
    placeholderHint: 'Codenova internship credential 2 URL',
    category: 'experience',
  },

  // Achievement Credential Link
  achievementIjsremCredentials: {
    label: 'Credentials',
    url: 'https://drive.google.com/file/d/1EqJvJ2XLuAAoqf0XN-HWT4s7lA7NXdro/view?usp=sharing',
    placeholderHint: 'IJSREM published research paper credential URL',
    category: 'achievement',
  },

  // Certification Credential Links
  certMicrosoftAiMl: {
    label: 'Microsoft AI ML Engineering',
    url: 'https://drive.google.com/file/d/1ee2uvN1JzxAfNKAoHw6f8MfCnQ5SHOe6/view?usp=drivesdk',
    placeholderHint: 'Microsoft AI ML Engineering certificate URL',
    category: 'certification',
  },
  certMetaDataAnalyst: {
    label: 'Meta Data Analyst',
    url: 'https://drive.google.com/file/d/1_g8-1F5cZOgZUlxU6U4KzAN0lAK5Ehjh/view?usp=drivesdk',
    placeholderHint: 'Meta Data Analyst certificate URL',
    category: 'certification',
  },
  certGoogleAiEssentials: {
    label: 'Google AI Essentials',
    url: 'https://drive.google.com/file/d/1UPnlQs91jRtYfj0krOIAc-c2aoGElDhs/view?usp=drivesdk',
    placeholderHint: 'Google AI Essentials certificate URL',
    category: 'certification',
  },
  certGooglePrompting: {
    label: 'Google Prompting Essentials',
    url: 'https://drive.google.com/file/d/10JJg20Ux_gJNUhFuOGJKnLyTE0jo-vSP/view?usp=drivesdk',
    placeholderHint: 'Google Prompting Essentials certificate URL',
    category: 'certification',
  },
  certDsa: {
    label: 'Data Structures and Algorithms',
    url: 'https://drive.google.com/file/d/1G-IuYfCCqaN2Amtsmw7MVmDEwvBLkYTK/view?usp=drivesdk',
    placeholderHint: 'Data Structures and Algorithms certificate URL',
    category: 'certification',
  },
  certGenAi: {
    label: 'Essential Skills in Generative AI',
    url: 'https://drive.google.com/file/d/1Ihsqm0VDo8rclSgFp1SdZQeD1zGM0cvF/view?usp=drivesdk',
    placeholderHint: 'Essential Skills in Generative AI certificate URL',
    category: 'certification',
  },
  certAiForBeginners: {
    label: 'AI for Beginners',
    url: 'https://drive.google.com/file/d/15Szt-f4apoh7miCk1boXwvs3LdN4m248/view?usp=drivesdk',
    placeholderHint: 'AI for Beginners certificate URL',
    category: 'certification',
  },
  certNasaOpenScience: {
    label: 'NASA Open Science 101',
    url: 'https://drive.google.com/file/d/1yzgXaYij_tekzgRufKlWa5036hASRQNg/view?usp=drivesdk',
    placeholderHint: 'NASA Open Science 101 certificate URL',
    category: 'certification',
  },
};

export const CV_DOWNLOADS = {
  pdfPath: '/assets/Tiyas_Dey_CV.pdf',
  pdfFilename: 'Tiyas_Dey_CV.pdf',
  jpgPath: '/assets/Tiyas_Dey_CV.jpg',
  jpgFilename: 'Tiyas_Dey_CV.jpg',
};

export const CONTACT_CONFIG = {
  email: 'deytiyas01@gmail.com',
  phoneDisplay: '+91 9874147814',
  whatsappNumber: '919874147814',
  defaultCountryCode: '+91',
  location: '222/1, Belilious Road, Howrah: 711101, West Bengal, India',
};

export function getUnconfiguredLinks(): Array<{ key: string; entry: ExternalLinkEntry }> {
  return Object.entries(PORTFOLIO_LINKS)
    .filter(([, entry]) => !entry.url)
    .map(([key, entry]) => ({ key, entry }));
}

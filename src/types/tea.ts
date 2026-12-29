export type RecipeSection =
  | 'Teas and Infusions'
  | 'Juices and Shots'
  | 'Baths and Soaks'
  | 'Homemade Gels and Balms'
  | 'Foods and Functional Recipes'
  | 'Self-Massage and Exercises';

export type TeaCategory =
  | 'Caffeine-free tea'
  | 'Herbal tea'
  | 'Green tea & botanical'
  | 'Leaf infusion'
  | 'Juice'
  | 'Morning shot'
  | 'Smoothie'
  | 'Infused water'
  | 'Leg soak'
  | 'Foot soak'
  | 'Compress'
  | 'Gel'
  | 'Balm'
  | 'Dry oil'
  | 'Exfoliating cream'
  | 'Cooling mask'
  | 'Salad'
  | 'Broth'
  | 'Spread'
  | 'Main dish'
  | 'Self-massage'
  | 'Exercise'
  | 'Evening routine';

export type CaffeineStatus =
  | 'Caffeine-free'
  | 'Contains caffeine'
  | 'Not specified';

export interface PreparationStep {
  stepNumber: number;
  instruction: string;
  durationSeconds?: number;
  note?: string;
}

export interface TeaProfile {
  id: string;
  recipeNumber: string;
  name: string;
  subtitle: string;
  section: RecipeSection;
  category: TeaCategory;
  isOfficial: boolean;
  caffeineStatus: CaffeineStatus;
  preparationTime: string;
  waterQuantity: string;
  waterTemperature: string;
  brewingTime: string;
  brewingSeconds: number;
  recommendedUse: string;
  servingInfo: string;
  ingredients: string[];
  method: string;
  preparationSteps: PreparationStep[];
  whyIncluded: string;
  caution: string;
  crossReference?: string;
  sourcePageRange: string;
  palette: {
    surface: string;
    accent: string;
    ink: string;
  };
}

export type LogStatus = 'prepared' | 'consumed';

export interface TeaLogRecord {
  id: string;
  ownerId: string;
  teaId: string;
  teaName: string;
  isOtherTea: boolean;
  category: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  cups: number;
  status: LogStatus;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface TeaRoutineItem {
  id: string;
  ownerId: string;
  teaId: string;
  teaName: string;
  preferredTime: string; // HH:mm
  reminderEnabled: boolean;
  reminderNote: string;
  daysOfWeek: Weekday[];
  cupsPlanned: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  dailyTarget: number;
  favoriteTeaIds: string[];
  protocolStartDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type AppTab = 'home' | 'teas' | 'add' | 'progress' | 'profile';

export const MAX_LIMITS = {
  DISPLAY_NAME: 120,
  TEA_NAME: 120,
  CATEGORY: 80,
  NOTES: 500,
  REMINDER_NOTE: 200,
  DAILY_TARGET_MIN: 1,
  DAILY_TARGET_MAX: 20,
  CUPS_MIN: 0.5,
  CUPS_MAX: 20,
  CUPS_PLANNED_MIN: 1,
  CUPS_PLANNED_MAX: 10,
  FAVORITES_MAX: 40,
} as const;

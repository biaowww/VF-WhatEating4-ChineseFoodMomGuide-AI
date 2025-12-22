
export enum CategoryType {
  MEAT = '荤菜',
  VEGGIE = '素菜',
  SPECIAL = '特别情况'
}

export interface ProfileMember {
  id: string;
  name: string;
  age: string;
  height: string;
  weight: string;
  bmi?: string;
  conditions: string[]; // 自由填写的长期症状或忌口
  isDefault?: boolean;
}

export interface UserProfile {
  members: ProfileMember[];
  selectedMemberIds: string[];
  location?: {
    latitude: number;
    longitude: number;
    city?: string;
  };
}

export interface IngredientGroup {
  id: string;
  name: string;
  icon: string;
  category: CategoryType;
  subs: string[];
  seasonalMonths?: number[]; // 1-12
}

export interface CookingMethod {
  id: string;
  name: string;
  description: string;
}

export interface DishSuggestion {
  id: string;
  name: string;
  description: string;
  shoppingList: string[];
  seasonings: string[];
  steps: string[];
  oneLiner: string;
  imageTheme: string;
  videoQuery: string;
  healthTips?: string; // 妈妈的叨叨
  dietTag?: string; // 食疗术语
}

export type AppView = 'HOME' | 'GROUP_PICKER' | 'SUB_PICKER' | 'METHOD_PICKER' | 'SPECIAL_PICKER' | 'SPECIAL_SUB_PICKER' | 'RESULTS' | 'SHOPPING_LIST' | 'FAVORITES' | 'PROFILE_LIST' | 'PROFILE_EDIT';

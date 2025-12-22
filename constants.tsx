
import { CategoryType, IngredientGroup, CookingMethod } from './types';

export const INGREDIENT_GROUPS: IngredientGroup[] = [
  // Meat
  { id: 'pork', name: '猪肉', icon: '🥩', category: CategoryType.MEAT, subs: ['五花肉', '里脊肉', '排骨', '猪蹄', '梅花肉', '猪心肺'] },
  { id: 'beef', name: '牛肉', icon: '🐂', category: CategoryType.MEAT, subs: ['牛腩', '肥牛卷', '牛腱子', '牛排', '吊龙', '牛尾'], seasonalMonths: [11, 12, 1, 2] },
  { id: 'lamb', name: '羊肉', icon: '🐑', category: CategoryType.MEAT, subs: ['羊排', '羊腿肉', '羊肉卷', '羊蝎子'], seasonalMonths: [11, 12, 1, 2] },
  { id: 'rabbit', name: '兔肉', icon: '🐇', category: CategoryType.MEAT, subs: ['整兔', '兔腿', '兔头'] },
  { id: 'chicken', name: '鸡肉', icon: '🐔', category: CategoryType.MEAT, subs: ['鸡腿', '鸡胸肉', '整鸡', '鸡翅', '爪子'] },
  { id: 'duck', name: '鸭肉', icon: '🦆', category: CategoryType.MEAT, subs: ['鸭腿', '老鸭', '鸭胸', '鸭舌'], seasonalMonths: [7, 8, 9] },
  { id: 'fish', name: '鲜鱼', icon: '🐟', category: CategoryType.MEAT, subs: ['草鱼', '鲈鱼', '鲫鱼', '黑鱼', '带鱼', '黄花鱼'] },
  { id: 'seafood', name: '海鲜', icon: '🐚', category: CategoryType.MEAT, subs: ['扇贝', '生蚝', '鲍鱼', '鱿鱼'], seasonalMonths: [9, 10, 11] },
  { id: 'shrimp', name: '虾蟹', icon: '🦐', category: CategoryType.MEAT, subs: ['基围虾', '大闸蟹', '小龙虾', '青虾仁'], seasonalMonths: [6, 7, 8, 9, 10] },
  // Veggie
  { id: 'leaf', name: '叶菜', icon: '🥬', category: CategoryType.VEGGIE, subs: ['上海青', '生菜', '菠菜', '空心菜', '娃娃菜', '茼蒿'], seasonalMonths: [3, 4, 5, 10, 11] },
  { id: 'tofu', name: '豆制品', icon: '🍱', category: CategoryType.VEGGIE, subs: ['嫩豆腐', '老豆腐', '腐竹', '千张', '油豆腐', '素鸡'] },
  { id: 'root', name: '根茎类', icon: '🥔', category: CategoryType.VEGGIE, subs: ['土豆', '红薯', '胡萝卜', '山药', '莲藕', '芋头'], seasonalMonths: [9, 10, 11, 12] },
  { id: 'mushroom', name: '菌菇', icon: '🍄', category: CategoryType.VEGGIE, subs: ['香菇', '金针菇', '杏鲍菇', '木耳', '平菇'], seasonalMonths: [8, 9, 10] },
  { id: 'melon', name: '瓜果', icon: '🍆', category: CategoryType.VEGGIE, subs: ['茄子', '西红柿', '黄瓜', '苦瓜', '冬瓜', '丝瓜'], seasonalMonths: [6, 7, 8] },
  { id: 'beans', name: '豆角', icon: '🎋', category: CategoryType.VEGGIE, subs: ['四季豆', '豇豆', '荷兰豆', '蚕豆'], seasonalMonths: [4, 5, 6] },
];

export const SPECIAL_GROUPS = [
  { id: 'fitness', name: '健康塑形', icon: '💪', subs: ['减脂餐', '增肌餐', '轻食沙拉', '高蛋白补给'] },
  { id: 'illness', name: '身体抱恙', icon: '🌡️', subs: ['发烧感冒', '换季过敏', '肠胃不适'] },
];

export const ILLNESS_SUBS: Record<string, string[]> = {
  '发烧感冒': ['风热型 (口干喉痛)', '风寒型 (畏寒流涕)', '流感季 (浑身酸痛)'],
  '换季过敏': ['春季花粉', '秋季干燥', '常年敏感'],
  '肠胃不适': ['消化不良', '腹泻拉稀', '胃寒隐痛'],
  '减脂餐': ['低卡饱腹', '断碳组合', '清肠刮油'],
  '增肌餐': ['牛肉派对', '鸡胸狂欢', '鸡蛋补充'],
  '轻食沙拉': ['杂粮碗', '鲜虾果萃'],
  '高蛋白补给': ['海鲜拼盘', '豆蛋奶组合'],
};

export const COOKING_METHODS: CookingMethod[] = [
  { id: 'stir_fry', name: '爆炒', description: '大火快手，锁住鲜嫩' },
  { id: 'braise', name: '红烧', description: '浓油赤酱，软糯入味' },
  { id: 'soup', name: '煲汤', description: '清淡醇厚，营养滋补' },
  { id: 'steam', name: '清蒸', description: '原汁原味，极简鲜甜' },
  { id: 'cold', name: '凉拌', description: '爽脆开胃，简单省事' },
  { id: 'fry', name: '煎炸', description: '外焦里嫩，油脂香气' },
  { id: 'roast', name: '烤/炙', description: '焦香扑鼻，风味浓郁' },
];

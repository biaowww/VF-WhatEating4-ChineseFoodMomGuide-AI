
import { GoogleGenAI, Type } from "@google/genai";
import { DishSuggestion, CategoryType, UserProfile, ProfileMember } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSeasonName = (month: number) => {
  if ([3, 4, 5].includes(month)) return '春季';
  if ([6, 7, 8].includes(month)) return '夏季';
  if ([9, 10, 11].includes(month)) return '秋季';
  return '冬季';
};

/**
 * 核心逻辑：根据选中的食材和健康状况推荐菜谱
 */
export async function getDishSuggestions(
  category: CategoryType,
  ingredient: string,
  subIngredient: string,
  method: string | null,
  profile: UserProfile
): Promise<DishSuggestion[]> {
  const selectedMembers = profile.members.filter(m => profile.selectedMemberIds.includes(m.id));
  const currentMonth = new Date().getMonth() + 1;
  const season = getSeasonName(currentMonth);
  const city = profile.location?.city || "当地";
  
  const healthContext = selectedMembers.map(m => 
    `${m.name}(${m.age}岁, BMI:${m.bmi || '未知'}, 长期关注/忌口:${m.conditions.join('、') || '无'})`
  ).join('；');

  const quantityInstruction = "必须严格遵守：食材清单（shoppingList）中的每一项都必须标注精确的克数。";
  const seasonalInstruction = `重要：请优先推荐在【${city}】当前【${season}】正当季产出的新鲜品种食材，不要标注固定的地名，而是描述为适合当地季节的鲜货。`;
  const dietTagInstruction = "重要：提供一个4字的专业食疗术语作为 dietTag。";
  const momNaggingInstruction = "healthTips必须以妈妈关爱孩子的口吻，结合用户的BMI和忌口情况给予温情的身体提醒。";

  let prompt = `你是一位居住在${city}、极其懂生活且深爱孩子的妈妈。
  现在是${season}。孩子准备买【${subIngredient}】做菜给：${healthContext}。
  
  要求：
  1. 推荐3个【以${subIngredient}为核心】且最适合当前季节和用户身体背景的菜。
  2. ${quantityInstruction}
  3. ${seasonalInstruction}
  4. ${dietTagInstruction}
  5. ${momNaggingInstruction}
  返回JSON：id, name, description, shoppingList, seasonings, steps, oneLiner, videoQuery, healthTips, dietTag。`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              shoppingList: { type: Type.ARRAY, items: { type: Type.STRING } },
              seasonings: { type: Type.ARRAY, items: { type: Type.STRING } },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              oneLiner: { type: Type.STRING },
              videoQuery: { type: Type.STRING },
              healthTips: { type: Type.STRING },
              dietTag: { type: Type.STRING }
            },
            required: ["id", "name", "description", "shoppingList", "seasonings", "steps", "oneLiner", "videoQuery", "dietTag", "healthTips"],
          },
        },
      },
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Error:", error);
    return [];
  }
}

/**
 * 核心逻辑：购物篮智能搭配
 */
export async function getSmartSuggestionsFromBought(boughtItems: string[], profile: UserProfile): Promise<{ mealIdeas: string[], extraNeeded: string[] }> {
  const currentMonth = new Date().getMonth() + 1;
  const season = getSeasonName(currentMonth);
  const city = profile.location?.city || "当地";
  
  const prompt = `孩子在${city}的${season}买了：${boughtItems.join('、')}。
  作为爱操心的妈妈，请给出：
  1. 利用已有食材能做出的2-3个完整菜名建议（mealIdeas）。
  2. 还需要搭配买点什么当地当季的新鲜配菜能让营养更均衡（extraNeeded）。
  返回JSON：{ "mealIdeas": [], "extraNeeded": [] }`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mealIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
            extraNeeded: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    return JSON.parse(response.text || '{ "mealIdeas": [], "extraNeeded": [] }');
  } catch {
    return { mealIdeas: ["时蔬炒肉"], extraNeeded: ["当地应季绿叶菜"] };
  }
}

export async function getSingleDishDetail(dishName: string, profile: UserProfile): Promise<DishSuggestion | null> {
  const prompt = `详细教孩子做“${dishName}”。包含精确克数和食疗术语。妈妈口吻叮嘱。返回JSON。`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            shoppingList: { type: Type.ARRAY, items: { type: Type.STRING } },
            seasonings: { type: Type.ARRAY, items: { type: Type.STRING } },
            steps: { type: Type.ARRAY, items: { type: Type.STRING } },
            oneLiner: { type: Type.STRING },
            videoQuery: { type: Type.STRING },
            healthTips: { type: Type.STRING },
            dietTag: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text || "null");
  } catch { return null; }
}

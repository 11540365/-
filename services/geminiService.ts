
import { GoogleGenAI } from "@google/genai";
import { Transaction, BankAccount } from "../types";

export const getFinancialAdvice = async (
  transactions: Transaction[],
  accounts: BankAccount[]
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const income = transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const categorySummary = transactions.reduce((acc, t) => {
    if (t.type === 'EXPENSE') {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
    }
    return acc;
  }, {} as Record<string, number>);

  const prompt = `
    你是一位專業的個人理財顧問。請根據以下財務數據提供具體的改進建議。
    請用繁體中文回答，語氣要親切且具專業性。
    
    當前總資產: ${totalBalance} TWD
    本期總收入: ${income} TWD
    本期總支出: ${expenses} TWD
    
    支出分類統計:
    ${Object.entries(categorySummary).map(([cat, amt]) => `- ${cat}: ${amt} TWD`).join('\n')}
    
    請分析目前的收支狀況，並給予 3-4 個具體的理財建議或警示。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "無法生成建議。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 顧問暫時離線，請稍後再試。";
  }
};

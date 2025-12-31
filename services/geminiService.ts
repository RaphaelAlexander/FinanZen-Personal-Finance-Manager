
import { GoogleGenAI } from "@google/genai";
import { Transaction, Goal, FinancialInsight, Family } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const parseJsonResponse = (text: string): any => {
    try {
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString);
    } catch (e) {
        console.error("Failed to parse JSON response from AI:", text);
        // Return a default error structure
        return {
            overBudgetCategory: null,
            unusualSpendingPattern: null,
            savingsRisk: false,
            proactiveAlert: null,
            financialTip: "Desculpe, não consegui processar a análise. Tente novamente."
        };
    }
};

export const suggestCategoryForDescription = async (description: string, categories: string[]): Promise<string> => {
    if (!API_KEY) return '';
    try {
        const prompt = `Dada a descrição da transação "${description}" e as categorias disponíveis [${categories.join(", ")}], qual categoria é a mais apropriada? Responda apenas com o nome da categoria da lista. Se nenhuma categoria se encaixar bem, responda com "Outros".`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });

        const suggestedCategory = response.text.trim();
        
        if (categories.includes(suggestedCategory)) {
            return suggestedCategory;
        }
        return 'Outros';

    } catch (error) {
        console.error("Error suggesting category:", error);
        return '';
    }
};

export const generateFinancialAnalysis = async (transactions: Transaction[], goals: Goal): Promise<FinancialInsight> => {
    if (!API_KEY) {
        return {
            overBudgetCategory: null,
            unusualSpendingPattern: null,
            savingsRisk: false,
            proactiveAlert: null,
            financialTip: "A Chave de API não foi configurada. Os insights de IA estão desativados."
        };
    }

    try {
        const prompt = `
        Você é um consultor financeiro proativo. Analise os dados financeiros pessoais do mês atual.
        Dados:
        - Transações: ${JSON.stringify(transactions.map(t => ({type: t.type, amount: t.amount, category: t.category, description: t.description})))}
        - Limites de Gastos: ${JSON.stringify(goals.categorySpendingLimits)}
        - Meta de Economia: ${goals.monthlySavingsGoal}

        Com base nestes dados, identifique em português:
        1. proactiveAlert: Uma string de alerta se o ritmo de gastos em alguma categoria projeta ultrapassar o limite até o fim do mês. Ex: "No ritmo atual, seus gastos com 'Alimentação' podem exceder o orçamento em R$XX.". Se nenhum risco, retorne null.
        2. unusualSpendingPattern: Uma string descrevendo um padrão de gasto incomum ou recorrente. Ex: "Detectamos 5 compras em cafeterias este mês, totalizando R$XX.". Se nada se destacar, retorne null.
        3. overBudgetCategory: O nome de uma categoria que *já* ultrapassou o limite. Se nenhuma, retorne null.
        4. savingsRisk: Um booleano (true/false) se a meta de economia mensal está em risco com base na projeção de gastos totais.
        5. financialTip: Uma dica acionável (máx. 25 palavras) diretamente ligada ao 'proactiveAlert' ou 'unusualSpendingPattern'.

        Responda com um único objeto JSON válido com as chaves: "proactiveAlert", "unusualSpendingPattern", "overBudgetCategory", "savingsRisk", "financialTip".
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        return parseJsonResponse(response.text);

    } catch (error) {
        console.error("Error generating personal financial analysis:", error);
        throw new Error("Falha ao obter insights da IA.");
    }
};

export const generateFamilyFinancialAnalysis = async (transactions: Transaction[], family: Family): Promise<FinancialInsight> => {
    if (!API_KEY) {
        return {
            overBudgetCategory: null,
            unusualSpendingPattern: null,
            savingsRisk: false,
            proactiveAlert: null,
            financialTip: "A Chave de API não foi configurada. Os insights de IA estão desativados."
        };
    }

    try {
        const prompt = `
        Você é um consultor financeiro proativo para famílias. Analise os dados financeiros consolidados da família para o mês atual.
        Dados:
        - Transações Familiares: ${JSON.stringify(transactions.map(t => ({type: t.type, amount: t.amount, category: t.category, memberName: t.memberName})))}
        - Orçamentos Compartilhados: ${JSON.stringify(family.sharedCategoryBudgets)}

        Com base nestes dados, identifique em português:
        1. proactiveAlert: Uma string de alerta se o ritmo de gastos da família em alguma categoria projeta ultrapassar o orçamento. Ex: "No ritmo atual, os gastos da família com 'Supermercado' podem exceder o orçamento em R$XX.". Se nenhum risco, retorne null.
        2. unusualSpendingPattern: Uma string descrevendo um padrão de gasto familiar. Ex: "Os gastos com 'Lazer' aumentaram 20% em relação à semana passada.". Se nada se destacar, retorne null.
        3. overBudgetCategory: O nome de uma categoria onde o gasto total da família *já* ultrapassou o orçamento. Se nenhuma, retorne null.
        4. savingsRisk: (Ignore este campo, retorne false).
        5. financialTip: Uma dica colaborativa para a família (máx. 30 palavras) relacionada ao 'proactiveAlert' ou 'unusualSpendingPattern'.

        Responda com um único objeto JSON válido com as chaves: "proactiveAlert", "unusualSpendingPattern", "overBudgetCategory", "savingsRisk", "financialTip".
        `;
        
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        return parseJsonResponse(response.text);

    } catch (error) {
        console.error("Error generating family financial analysis:", error);
        throw new Error("Falha ao obter insights da IA para a família.");
    }
};

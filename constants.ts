import { CrmData } from "./types";

export const LINE_GREEN = '#06C755';
export const LINE_BG = '#7494C0'; // Typical LINE chat background color
export const BUBBLE_GREEN = '#Dcf8c6'; // Slightly lighter for WhatsApp/Line style user bubbles

export const MOCK_CRM_DATA: CrmData = {
  customerName: '山田太郎',
  company: '株式会社ABC',
  status: '商談中',
  lastContact: '昨日',
  opportunityValue: 5000000,
  opportunityPhase: '提案フェーズ',
  nextAction: '電話連絡',
  nextActionTime: '本日 14:00'
};

export const INITIAL_SYSTEM_PROMPT = `
You are a helpful Sales CRM Assistant integrated into a chat application. 
Your goal is to help sales representatives manage their Salesforce data quickly.
Keep your responses concise, professional, and helpful. 
The user is Japanese, so please respond in Japanese.
If the user asks for customer data, pretend you are retrieving it.
`;

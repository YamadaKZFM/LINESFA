export enum Sender {
  USER = 'USER',
  BOT = 'BOT'
}

export enum MessageType {
  TEXT = 'TEXT',
  CRM_CARD = 'CRM_CARD' // Represents the rich cards seen in the image
}

export interface CrmData {
  customerName: string;
  company: string;
  status: string;
  lastContact: string;
  opportunityValue: number;
  opportunityPhase: string;
  nextAction: string;
  nextActionTime: string;
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
  type: MessageType;
  crmData?: CrmData; // Optional data for rich cards
}

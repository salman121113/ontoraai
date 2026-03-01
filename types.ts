
export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  reactions?: string[];
}

export enum View {
  Home = 'home',
  Chat = 'chat',
  Voice = 'voice'
}

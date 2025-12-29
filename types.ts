
export interface Question {
  id: number;
  question: string;
  options: string[];
}

export type Member = '爸爸' | '妈妈' | '大姐' | '二姐' | '三姐' | 'Jenny' | 'Didi' | 'Kai Sing' | 'Kylie' | '小弟' | '姑姑' | '叔叔';

export interface VoteRecord {
  [questionId: number]: {
    [member in Member]?: number;
  };
}

export enum GameStatus {
  WELCOME = 'WELCOME',
  VOTING = 'VOTING',
  RESULT = 'RESULT',
  FINISHED = 'FINISHED'
}

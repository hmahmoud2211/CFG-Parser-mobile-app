import { create } from 'zustand';

type ParserDraftState = {
  grammar: string;
  input: string;
  setGrammar: (grammar: string) => void;
  setInput: (input: string) => void;
  setDraft: (grammar: string, input: string) => void;
};

export const useParserDraftStore = create<ParserDraftState>((set) => ({
  grammar: 'S -> a S b | epsilon',
  input: 'aabb',
  setGrammar: grammar => set({ grammar }),
  setInput: input => set({ input }),
  setDraft: (grammar, input) => set({ grammar, input }),
}));

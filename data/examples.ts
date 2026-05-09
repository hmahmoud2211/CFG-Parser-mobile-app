export interface CFGExample {
  id: string;
  title: string;
  description: string;
  query: string;
  category: 'balanced' | 'expression' | 'regular';
}

export const cfgExamples: CFGExample[] = [
  {
    id: 'balanced-ab',
    title: 'Balanced a/b Language',
    description: 'Generates strings with the same number of a symbols before b symbols',
    query: 'S -> a S b | epsilon\nInput: aabb',
    category: 'balanced',
  },
  {
    id: 'palindrome',
    title: 'Binary Palindrome',
    description: 'Accepts palindromes over 0 and 1',
    query: 'S -> 0 S 0 | 1 S 1 | 0 | 1 | epsilon\nInput: 0110',
    category: 'balanced',
  },
  {
    id: 'simple-expression',
    title: 'Simple Expression',
    description: 'Parses id + id using a non-left-recursive expression grammar',
    query: 'E -> id R\nR -> + id R | epsilon\nInput: id + id',
    category: 'expression',
  },
  {
    id: 'parentheses',
    title: 'Nested Parentheses',
    description: 'Accepts nested pairs of parentheses',
    query: 'S -> ( S ) S | epsilon\nInput: ( ( ) )',
    category: 'balanced',
  },
  {
    id: 'one-or-more-a',
    title: 'One or More a',
    description: 'A small regular grammar written as a CFG',
    query: 'S -> a S | a\nInput: aaa',
    category: 'regular',
  },
];

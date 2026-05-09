import { useCallback, useState } from 'react';
import CFGParser, { CFGParseResult } from '@/lib/CFGParser';

type UseCFGParsingResult = {
  parseCFG: (grammar: string, input: string) => CFGParseResult;
  lastResult: CFGParseResult | null;
};

const emptyResult: CFGParseResult = {
  grammar: [],
  startSymbol: null,
  input: '',
  tokens: [],
  parseTree: null,
  parseTreeLines: [],
  derivation: [],
  is_valid: false,
  errors: [],
};

export function useCFGParsing(): UseCFGParsingResult {
  const [lastResult, setLastResult] = useState<CFGParseResult | null>(null);

  const parseCFG = useCallback((grammar: string, input: string): CFGParseResult => {
    try {
      const parser = new CFGParser();
      parser.parse(grammar, input);
      const result = parser.getResult();
      setLastResult(result);
      return result;
    } catch (error) {
      const errorResult: CFGParseResult = {
        ...emptyResult,
        input,
        errors: [`Parsing error: ${error instanceof Error ? error.message : String(error)}`],
      };
      setLastResult(errorResult);
      return errorResult;
    }
  }, []);

  return { parseCFG, lastResult };
}

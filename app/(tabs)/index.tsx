import React from 'react';
import { Platform, Text, View, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import Screen from '@/components/Screen';
import HeaderBar from '@/components/HeaderBar';
import CFGEditor from '@/components/CFGEditor';
import ResultsDisplay from '@/components/ResultsDisplay';
import { useCFGParsing } from '@/hooks/useCFGParsing';
import { useHistoryStore } from '@/store/historyStore';
import { useParserDraftStore } from '@/store/parserDraftStore';
import { useTheme } from '@/contexts/ThemeContext';

export default function QueryScreen() {
  const { parseCFG, lastResult } = useCFGParsing();
  const addToHistory = useHistoryStore(state => state.addToHistory);
  const { grammar, input, setGrammar, setInput } = useParserDraftStore();
  const { colors } = useTheme();

  const executeParse = () => {
    if (!grammar.trim()) return;
    
    // Provide haptic feedback on native platforms
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const result = parseCFG(grammar, input);
    addToHistory(grammar, input, result);
  };

  return (
    <Screen paddingHorizontal={0} paddingVertical={0} scrollable={false}>
      <HeaderBar title="CFG Parser" />
      
      <Screen>
        <View style={styles.fieldHeader}>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>Grammar</Text>
          <Text style={[styles.fieldHint, { color: colors.subtext }]}>
            Use rules like S -&gt; a S b | epsilon
          </Text>
        </View>
        <CFGEditor
          value={grammar}
          onChangeText={setGrammar}
          onExecute={executeParse}
          minHeight={200}
          placeholder="S -> a S b | epsilon"
          showActions={false}
        />

        <View style={styles.fieldHeader}>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>Input String</Text>
          <Text style={[styles.fieldHint, { color: colors.subtext }]}>
            Use spaces for token input, or write characters directly
          </Text>
        </View>
        <CFGEditor
          value={input}
          onChangeText={setInput}
          onExecute={executeParse}
          minHeight={90}
          placeholder="aabb"
          executeLabel="Parse"
        />
        
        <ResultsDisplay results={lastResult} />
      </Screen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fieldHeader: {
    marginBottom: 8,
    marginTop: 16,
  },
  fieldLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
  },
  fieldHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    marginTop: 4,
  },
});

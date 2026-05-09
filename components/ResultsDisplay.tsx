import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { CFGParseResult } from '@/lib/CFGParser';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';

type ResultsDisplayProps = {
  results: CFGParseResult | null;
};

export default function ResultsDisplay({ results }: ResultsDisplayProps) {
  const { colors } = useTheme();
  const offset = useSharedValue(20);

  React.useEffect(() => {
    if (results) {
      offset.value = withSpring(0);
    }
  }, [results, offset]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: offset.value }],
    };
  });

  if (!results) {
    return null;
  }

  return (
    <Animated.View
      style={[styles.container, animatedStyle]}
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(300)}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: results.is_valid ? colors.success : colors.error,
          },
        ]}
      >
        <Text style={styles.headerText}>
          {results.is_valid ? 'String Accepted' : 'String Rejected'}
        </Text>
      </View>

      <View
        style={[
          styles.content,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        {results.errors.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.error }]}>Errors</Text>
            {results.errors.map((error, index) => (
              <Text key={index} style={[styles.errorText, { color: colors.error }]}>
                - {error}
              </Text>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Start Symbol</Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {results.startSymbol ?? 'None'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Input Tokens</Text>
          <Text
            style={[
              styles.codeBlock,
              {
                color: colors.text,
                backgroundColor: colors.codeBackground,
                borderColor: colors.codeBorder,
              },
            ]}
          >
            {results.tokens.length > 0 ? results.tokens.join(' ') : 'epsilon'}
          </Text>
        </View>

        {results.grammar.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Grammar</Text>
            {results.grammar.map(rule => (
              <Text
                key={rule.left}
                style={[
                  styles.codeBlock,
                  {
                    color: colors.text,
                    backgroundColor: colors.codeBackground,
                    borderColor: colors.codeBorder,
                  },
                ]}
              >
                {rule.left} -&gt;{' '}
                {rule.productions
                  .map(production => (production.length > 0 ? production.join(' ') : 'epsilon'))
                  .join(' | ')}
              </Text>
            ))}
          </View>
        )}

        {results.derivation.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Leftmost Derivation
            </Text>
            {results.derivation.map((step, index) => (
              <View
                key={`${step}-${index}`}
                style={[
                  styles.step,
                  {
                    backgroundColor: colors.codeBackground,
                    borderColor: colors.codeBorder,
                  },
                ]}
              >
                <Text style={[styles.stepIndex, { color: colors.subtext }]}>{index + 1}</Text>
                <Text style={[styles.code, { color: colors.text }]}>{step}</Text>
              </View>
            ))}
          </View>
        )}

        {results.parseTreeLines.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Parse Tree</Text>
            <ScrollView
              horizontal
              nestedScrollEnabled
              style={[
                styles.treeBlock,
                { backgroundColor: colors.codeBackground, borderColor: colors.codeBorder },
              ]}
              contentContainerStyle={styles.treeContent}
              showsHorizontalScrollIndicator
            >
              <Text style={[styles.treeText, { color: colors.text }]}>
                {results.parseTreeLines.join('\n')}
              </Text>
            </ScrollView>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 8,
    overflow: 'hidden',
  },
  header: {
    padding: 12,
    alignItems: 'center',
  },
  headerText: {
    color: 'white',
    fontFamily: 'Inter-Bold',
    fontSize: 16,
  },
  content: {
    padding: 16,
    borderWidth: 1,
    borderTopWidth: 0,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    marginBottom: 8,
  },
  value: {
    fontFamily: 'Inter-Regular',
    fontSize: 15,
    lineHeight: 20,
  },
  code: {
    fontFamily: 'FiraCode-Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  codeBlock: {
    borderRadius: 4,
    borderWidth: 1,
    fontFamily: 'FiraCode-Regular',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
    padding: 10,
  },
  treeBlock: {
    borderRadius: 4,
    borderWidth: 1,
  },
  treeContent: {
    padding: 10,
  },
  treeText: {
    fontFamily: 'FiraCode-Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  step: {
    alignItems: 'center',
    borderRadius: 4,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
    padding: 10,
  },
  stepIndex: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    minWidth: 20,
  },
  errorText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    marginBottom: 4,
  },
});

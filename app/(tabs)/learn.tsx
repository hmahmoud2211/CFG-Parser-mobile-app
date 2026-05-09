import React, { useState } from 'react';
import { View, StyleSheet, Text, ScrollView, Pressable } from 'react-native';
import { useNavigation } from 'expo-router';
import Screen from '@/components/Screen';
import HeaderBar from '@/components/HeaderBar';
import ExampleCard from '@/components/ExampleCard';
import { cfgExamples } from '@/data/examples';
import { useTheme } from '@/contexts/ThemeContext';
import { useParserDraftStore } from '@/store/parserDraftStore';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Define category tabs
const categories = [
  { id: 'all', label: 'All Examples' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'expression', label: 'Expressions' },
  { id: 'regular', label: 'Regular' }
];

export default function LearnScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const [activeCategory, setActiveCategory] = useState('all');
  const setDraft = useParserDraftStore(state => state.setDraft);
  
  // Filter examples based on active category
  const filteredExamples = activeCategory === 'all' 
    ? cfgExamples
    : cfgExamples.filter(example => example.category === activeCategory);

  const handleExamplePress = (query: string) => {
    // Provide haptic feedback on mobile
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    const lines = query.split(/\r?\n/);
    const inputLineIndex = lines.findIndex(line => line.trim().toLowerCase().startsWith('input:'));
    const grammar = inputLineIndex >= 0
      ? lines.slice(0, inputLineIndex).join('\n').trim()
      : query.trim();
    const input = inputLineIndex >= 0
      ? lines[inputLineIndex].replace(/^input:/i, '').trim()
      : '';

    setDraft(grammar, input);
    navigation.navigate('index' as never);
  };

  const handleCategoryPress = (categoryId: string) => {
    // Provide haptic feedback on mobile
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setActiveCategory(categoryId);
  };

  return (
    <Screen paddingHorizontal={0} paddingVertical={0}>
      <HeaderBar title="Learn CFG" />
      
      <View style={styles.categoriesContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContent}
        >
          {categories.map((category, index) => (
            <Pressable
              key={category.id}
              style={[
                styles.categoryTab,
                activeCategory === category.id && { 
                  backgroundColor: colors.primary,
                  borderColor: colors.primary
                },
                { borderColor: colors.border }
              ]}
              onPress={() => handleCategoryPress(category.id)}
            >
              <Text
                style={[
                  styles.categoryText,
                  {
                    color: activeCategory === category.id
                      ? 'white'
                      : colors.text
                  }
                ]}
              >
                {category.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      
      <ScrollView contentContainerStyle={styles.content}>
        {filteredExamples.map((example, index) => (
          <ExampleCard
            key={example.id}
            title={example.title}
            description={example.description}
            query={example.query}
            onPress={handleExamplePress}
            delay={index * 100} // Staggered animation
          />
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  categoriesContainer: {
    paddingVertical: 8,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryText: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
});

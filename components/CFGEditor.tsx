import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Pressable,
  Text,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { CirclePlay as PlayCircle, Trash2 } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

type CFGEditorProps = {
  value: string;
  onChangeText: (text: string) => void;
  onExecute: () => void;
  minHeight?: number;
  placeholder?: string;
  executeLabel?: string;
  showActions?: boolean;
};

export default function CFGEditor({
  value,
  onChangeText,
  onExecute,
  minHeight = 200,
  placeholder = 'Enter CFG grammar here...',
  executeLabel = 'Parse',
  showActions = true,
}: CFGEditorProps) {
  const { colors } = useTheme();
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  const borderColor = useSharedValue(colors.border);

  // Animation for border color
  useEffect(() => {
    borderColor.value = withTiming(
      isFocused ? colors.primary : colors.border,
      { duration: 200 }
    );
  }, [isFocused, colors.primary, colors.border]);

  const animatedBorderStyle = useAnimatedStyle(() => {
    return {
      borderColor: borderColor.value,
    };
  });

  const handleClear = () => {
    onChangeText('');
    inputRef.current?.focus();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.editorContainer,
            animatedBorderStyle,
            {
              backgroundColor: colors.codeBackground,
              minHeight: minHeight,
            },
          ]}
        >
          <ScrollView style={styles.scrollContainer}>
            <TextInput
              ref={inputRef}
              style={[
                styles.editor,
                {
                  color: colors.text,
                  fontFamily: 'FiraCode-Regular',
                },
              ]}
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
              placeholderTextColor={colors.subtext}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
          </ScrollView>
        </Animated.View>

        {showActions && (
          <View style={styles.buttonsContainer}>
            <Pressable
              style={[styles.button, { backgroundColor: colors.error }]}
              onPress={handleClear}
            >
              <Trash2 size={20} color="white" />
              <Text style={styles.buttonText}>Clear</Text>
            </Pressable>

            <Pressable
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={onExecute}
            >
              <PlayCircle size={20} color="white" />
              <Text style={styles.buttonText}>{executeLabel}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  editorContainer: {
    borderWidth: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },
  scrollContainer: {
    flex: 1,
  },
  editor: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    lineHeight: 24,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 100,
  },
  buttonText: {
    color: 'white',
    marginLeft: 8,
    fontFamily: 'Inter-Bold',
  },
});

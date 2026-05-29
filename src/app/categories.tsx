import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';

const STORAGE_KEY = '@todo_list_data';

interface SubTask {
  id: string;
  text: string;
  completed: boolean;
}

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  category: string;
  date: string;
  time?: string;
  subTasks: SubTask[];
  createdAt: number;
}

const CATEGORIES = [
  {
    name: 'Grocery',
    color: '#F8D8F0',
    textColor: '#A62B8D',
    badgeColor: 'rgba(166, 43, 141, 0.1)',
  },
  {
    name: 'Educational',
    color: '#CCE0FF',
    textColor: '#285DA3',
    badgeColor: 'rgba(40, 93, 163, 0.1)',
  },
  {
    name: 'Home Related',
    color: '#FFF2B2',
    textColor: '#8F721A',
    badgeColor: 'rgba(143, 114, 26, 0.1)',
  },
  {
    name: 'Work Related',
    color: '#3B9C6A', // rich green like mockup
    textColor: '#0B3A20',
    badgeColor: 'rgba(11, 58, 32, 0.15)',
  },
  {
    name: 'Mandatory Work',
    color: '#FFD2EB',
    textColor: '#B5307F',
    badgeColor: 'rgba(181, 48, 127, 0.1)',
  },
  {
    name: 'Personal Notes',
    color: '#D6F8F3',
    textColor: '#1A7B6C',
    badgeColor: 'rgba(26, 123, 108, 0.1)',
  },
];

export default function CategoriesScreen() {
  const router = useRouter();
  const [todos, setTodos] = useState<Todo[]>([]);

  // Load todos whenever screen is focused
  useFocusEffect(
    useCallback(() => {
      const loadTodos = async () => {
        try {
          const storedTodos = await AsyncStorage.getItem(STORAGE_KEY);
          if (storedTodos !== null) {
            setTodos(JSON.parse(storedTodos));
          }
        } catch (error) {
          console.error('Error loading todos in categories screen:', error);
        }
      };
      loadTodos();
    }, [])
  );

  const getCategoryStats = (categoryName: string) => {
    const categoryTodos = todos.filter((t) => t.category === categoryName);
    const completedTodos = categoryTodos.filter((t) => t.completed);
    return {
      total: categoryTodos.length,
      completed: completedTodos.length,
    };
  };

  const handleCategoryPress = (categoryName: string) => {
    router.replace({
      pathname: '/',
      params: { categoryFilter: categoryName },
    });
  };

  const handleBackPress = () => {
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <Feather name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Task List</Text>
      </View>

      {/* Category List */}
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {CATEGORIES.map((cat) => {
          const stats = getCategoryStats(cat.name);
          return (
            <TouchableOpacity
              key={cat.name}
              style={[styles.card, { backgroundColor: cat.color }]}
              onPress={() => handleCategoryPress(cat.name)}
              activeOpacity={0.9}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: cat.textColor }]}>{cat.name}</Text>
                <View style={[styles.badge, { backgroundColor: cat.badgeColor }]}>
                  <Text style={[styles.badgeText, { color: cat.textColor }]}>
                    {stats.completed} Completed
                  </Text>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={[styles.notesCount, { color: cat.textColor }]}>
                  {stats.total} {stats.total === 1 ? 'Note' : 'Notes'}
                </Text>
                <View style={[styles.arrowContainer, { borderColor: cat.textColor }]}>
                  <Feather name="arrow-up-right" size={20} color={cat.textColor} />
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 16 : 8,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f1f1',
  },
  backButton: {
    padding: 4,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
  },
  scrollContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-bold',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notesCount: {
    fontSize: 16,
    fontWeight: '500',
    opacity: 0.9,
  },
  arrowContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.9,
  },
});

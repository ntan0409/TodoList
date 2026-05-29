/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  StatusBar,
  Platform,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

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
  date: string; // 'Today' | 'Yesterday' | '2026-05-27' etc.
  time?: string; // '4:50 PM' etc.
  subTasks: SubTask[];
  createdAt: number;
}

const CATEGORIES = [
  { name: 'Grocery', color: '#F8D8F0', textColor: '#A62B8D' },
  { name: 'Educational', color: '#CCE0FF', textColor: '#285DA3' },
  { name: 'Home Related', color: '#FFF2B2', textColor: '#8F721A' },
  { name: 'Work Related', color: '#3B9C6A', textColor: '#0B3A20' },
  { name: 'Mandatory Work', color: '#FFD2EB', textColor: '#B5307F' },
  { name: 'Personal Notes', color: '#D6F8F3', textColor: '#1A7B6C' },
];

const DEFAULT_TODOS: Todo[] = [
  {
    id: '1',
    text: 'Project retrospective',
    completed: false,
    category: 'Educational',
    date: 'Today',
    time: '4:50 PM',
    subTasks: [],
    createdAt: Date.now() - 10000,
  },
  {
    id: '2',
    text: 'Evening team meeting',
    completed: false,
    category: 'Work Related',
    date: 'Today',
    time: '4:50 PM',
    subTasks: [],
    createdAt: Date.now() - 9000,
  },
  {
    id: '3',
    text: 'Create monthly deck',
    completed: false,
    category: 'Mandatory Work',
    date: 'Today',
    subTasks: [],
    createdAt: Date.now() - 8000,
  },
  {
    id: '4',
    text: 'Shop for groceries',
    completed: false,
    category: 'Grocery',
    date: 'Today',
    time: '6:00 PM',
    subTasks: [
      { id: '4-1', text: 'Pick up bag', completed: false },
      { id: '4-2', text: 'Rice', completed: false },
      { id: '4-3', text: 'Meat', completed: false },
    ],
    createdAt: Date.now() - 7000,
  },
  {
    id: '5',
    text: 'Read book',
    completed: false,
    category: 'Educational',
    date: 'Yesterday',
    time: '10:30 PM',
    subTasks: [],
    createdAt: Date.now() - 6000,
  },
  {
    id: 't-comp-1',
    text: 'Check emails & messages',
    completed: true,
    category: 'Work Related',
    date: 'Today',
    time: '9:00 AM',
    subTasks: [],
    createdAt: Date.now() - 50000,
  },
  {
    id: 't-comp-2',
    text: 'Review pull requests',
    completed: true,
    category: 'Work Related',
    date: 'Today',
    time: '11:30 AM',
    subTasks: [],
    createdAt: Date.now() - 40000,
  },
  {
    id: 's-1',
    text: 'Weekly planning session',
    completed: false,
    category: 'Work Related',
    date: '2026-05-28',
    time: '10:00 AM',
    subTasks: [],
    createdAt: Date.now() - 30000,
  },
  {
    id: 's-2',
    text: 'Dentist appointment',
    completed: false,
    category: 'Personal Notes',
    date: '2026-05-29',
    time: '3:00 PM',
    subTasks: [],
    createdAt: Date.now() - 25000,
  },
  {
    id: 's-3',
    text: 'Gym workout session',
    completed: true,
    category: 'Home Related',
    date: '2026-05-30',
    time: '6:30 PM',
    subTasks: [],
    createdAt: Date.now() - 20000,
  },
  {
    id: 's-4',
    text: 'Buy study materials',
    completed: false,
    category: 'Educational',
    date: '2026-06-01',
    time: '2:00 PM',
    subTasks: [],
    createdAt: Date.now() - 15000,
  },
  {
    id: 's-5',
    text: 'Fix kitchen faucet',
    completed: false,
    category: 'Home Related',
    date: '2026-06-02',
    time: '9:00 AM',
    subTasks: [],
    createdAt: Date.now() - 10000,
  },
  {
    id: 'o-1',
    text: 'Submit weekly report',
    completed: false,
    category: 'Work Related',
    date: '2026-05-24',
    time: '5:00 PM',
    subTasks: [],
    createdAt: Date.now() - 120000,
  },
  {
    id: 'o-2',
    text: 'Pay electricity bill',
    completed: false,
    category: 'Home Related',
    date: '2026-05-25',
    time: '11:59 PM',
    subTasks: [],
    createdAt: Date.now() - 110000,
  },
];

function getUniqueId(): string {
  return Date.now().toString() + Math.random().toString(36).substring(2, 9);
}

function getTimestamp(): number {
  return Date.now();
}

function parseTaskDateTime(dateStr: string, timeStr?: string): Date {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();
  let day = now.getDate();

  const lowerDate = dateStr.trim().toLowerCase();

  if (lowerDate === 'today') {
    // Keep today
  } else if (lowerDate === 'yesterday') {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    year = yesterday.getFullYear();
    month = yesterday.getMonth();
    day = yesterday.getDate();
  } else if (lowerDate === 'tomorrow') {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    year = tomorrow.getFullYear();
    month = tomorrow.getMonth();
    day = tomorrow.getDate();
  } else if (lowerDate === 'scheduled') {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    year = tomorrow.getFullYear();
    month = tomorrow.getMonth();
    day = tomorrow.getDate();
  } else {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
        year = y;
        month = m;
        day = d;
      }
    } else {
      const parsed = Date.parse(dateStr);
      if (!isNaN(parsed)) {
        const d = new Date(parsed);
        year = d.getFullYear();
        month = d.getMonth();
        day = d.getDate();
      }
    }
  }

  let hours = 23;
  let minutes = 59;

  if (timeStr && timeStr.trim() !== '') {
    const timeClean = timeStr.trim().toUpperCase();
    const timeMatch = timeClean.match(/^(\d+):(\d+)\s*(AM|PM)?$/);
    if (timeMatch) {
      let h = parseInt(timeMatch[1], 10);
      const m = parseInt(timeMatch[2], 10);
      const ampm = timeMatch[3];

      if (!isNaN(h) && !isNaN(m)) {
        if (ampm) {
          if (ampm === 'PM' && h < 12) h += 12;
          if (ampm === 'AM' && h === 12) h = 0;
        }
        hours = h;
        minutes = m;
      }
    } else {
      const parts = timeClean.split(':');
      if (parts.length >= 2) {
        const h = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10);
        if (!isNaN(h) && !isNaN(m)) {
          hours = h;
          minutes = m;
        }
      }
    }
  }

  return new Date(year, month, day, hours, minutes, 0, 0);
}

export default function HomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>('today'); // 'all' | 'today' | 'scheduled' | 'overdue' | categoryName
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);

  // Task Options Modal State
  const [optionsTodo, setOptionsTodo] = useState<Todo | null>(null);

  // Form Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskText, setTaskText] = useState('');
  const [taskCategory, setTaskCategory] = useState('Work Related');
  const [taskDate, setTaskDate] = useState('Today');
  const [taskTime, setTaskTime] = useState('4:50 PM');
  const [modalSubTasks, setModalSubTasks] = useState<SubTask[]>([]);
  const [newSubTaskInput, setNewSubTaskInput] = useState('');
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);

  // Inline SubTask Addition State for specific Todo Item
  const [activeInlineSubtaskTodoId, setActiveInlineSubtaskTodoId] = useState<string | null>(null);
  const [inlineSubTaskText, setInlineSubTaskText] = useState('');

  const loadTodos = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        setTodos(JSON.parse(stored));
      } else {
        // Populate defaults on first run
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TODOS));
        setTodos(DEFAULT_TODOS);
      }
    } catch (error) {
      console.error('Error loading todos:', error);
    }
  };

  const saveTodos = async (newTodos: Todo[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos));
      setTodos(newTodos);
    } catch {
      Alert.alert('Error', 'Could not save tasks.');
    }
  };

  // 1. Load todos on mount
  useEffect(() => {
    loadTodos();
  }, []);

  // Reload or apply category filter if returning from categories screen
  useFocusEffect(
    useCallback(() => {
      if (params.categoryFilter) {
        setSelectedCategoryFilter(params.categoryFilter as string);
        setActiveFilter(params.categoryFilter as string);
        // Clear params after consuming them so it doesn't get stuck
        router.setParams({ categoryFilter: '' });
      } else {
        loadTodos();
      }
    }, [params.categoryFilter, router])
  );

  // Check if a date string refers to Today, Yesterday, or Tomorrow
  const isToday = (dateStr: string) => {
    if (dateStr.toLowerCase() === 'today') return true;
    const today = new Date().toISOString().split('T')[0];
    return dateStr === today;
  };


  const isFutureDate = (dateStr: string) => {
    const lower = dateStr.toLowerCase();
    if (lower === 'today' || lower === 'yesterday') return false;
    if (lower === 'tomorrow' || lower === 'scheduled') return true;
    
    const parsed = Date.parse(dateStr);
    if (isNaN(parsed)) return true; // fallback to scheduled if custom text

    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    const itemDate = new Date(parsed);
    itemDate.setHours(0, 0, 0, 0);
    
    return itemDate.getTime() > todayDate.getTime();
  };

  const isPastDate = (dateStr: string, timeStr?: string) => {
    const taskDateTime = parseTaskDateTime(dateStr, timeStr);
    const now = new Date();
    return taskDateTime.getTime() < now.getTime();
  };

  // Dynamic Statistics Calculations (Matching math exactly)
  const todayCount = todos.filter((t) => isToday(t.date)).length;
  const scheduledCount = todos.filter((t) => isFutureDate(t.date)).length;
  const overdueCount = todos.filter((t) => isPastDate(t.date, t.time) && !t.completed).length;
  const allCount = todos.length;

  // Filter logic
  const getFilteredTodos = () => {
    let filtered = todos;

    // Filter by main categories/statuses
    if (activeFilter === 'today') {
      filtered = todos.filter((t) => isToday(t.date));
    } else if (activeFilter === 'scheduled') {
      filtered = todos.filter((t) => isFutureDate(t.date));
    } else if (activeFilter === 'overdue') {
      filtered = todos.filter((t) => isPastDate(t.date, t.time) && !t.completed);
    } else if (activeFilter === 'all') {
      filtered = todos;
    } else {
      // Filter by category name
      filtered = todos.filter((t) => t.category === activeFilter);
    }

    // Sort: incomplete first, then by date, newest first
    return filtered.sort((a, b) => {
      if (a.completed === b.completed) {
        return b.createdAt - a.createdAt;
      }
      return a.completed ? 1 : -1;
    });
  };

  // Toggle task completion
  const handleToggleTodo = (id: string) => {
    const updated = todos.map((t) => {
      if (t.id === id) {
        const nextCompletedState = !t.completed;
        // If completing the main task, automatically complete all subtasks
        const updatedSubtasks = t.subTasks.map((st) => ({
          ...st,
          completed: nextCompletedState,
        }));
        return { ...t, completed: nextCompletedState, subTasks: updatedSubtasks };
      }
      return t;
    });
    saveTodos(updated);
  };

  // Toggle subtask completion
  const handleToggleSubTask = (todoId: string, subTaskId: string) => {
    const updated = todos.map((t) => {
      if (t.id === todoId) {
        const updatedSub = t.subTasks.map((st) =>
          st.id === subTaskId ? { ...st, completed: !st.completed } : st
        );
        // If all subtasks are complete, does that complete the main task?
        // Let's keep it separate or check. In general, keep it manual.
        return { ...t, subTasks: updatedSub };
      }
      return t;
    });
    saveTodos(updated);
  };

  // Add sub-task inline from task card
  const handleAddInlineSubTask = (todoId: string) => {
    if (inlineSubTaskText.trim() === '') return;
    const newSub: SubTask = {
      id: getUniqueId(),
      text: inlineSubTaskText.trim(),
      completed: false,
    };
    const updated = todos.map((t) => {
      if (t.id === todoId) {
        return { ...t, subTasks: [...t.subTasks, newSub] };
      }
      return t;
    });
    saveTodos(updated);
    setInlineSubTaskText('');
    setActiveInlineSubtaskTodoId(null);
  };

  // Delete Todo
  const handleDeleteTodo = (id: string) => {
    if (Platform.OS === 'web') {
      const confirmDelete = window.confirm('Are you sure you want to delete this task?');
      if (confirmDelete) {
        const updated = todos.filter((t) => t.id !== id);
        saveTodos(updated);
      }
    } else {
      Alert.alert('Confirm Delete', 'Are you sure you want to delete this task?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updated = todos.filter((t) => t.id !== id);
            saveTodos(updated);
          },
        },
      ]);
    }
  };

  // Open task editor
  const handleStartEditTodo = (todo: Todo) => {
    setEditingTodoId(todo.id);
    setTaskText(todo.text);
    setTaskCategory(todo.category);
    setTaskDate(todo.date);
    setTaskTime(todo.time || '');
    setModalSubTasks(todo.subTasks);
    setIsModalOpen(true);
  };

  // Options menu sheet
  const handleShowOptions = (todo: Todo) => {
    setOptionsTodo(todo);
  };

  // Add or edit submit inside Modal
  const handleSaveTodo = () => {
    if (taskText.trim() === '') {
      if (Platform.OS === 'web') {
        alert('Please enter a task title.');
      } else {
        Alert.alert('Info', 'Please enter a task title.');
      }
      return;
    }

    if (editingTodoId) {
      // Edit
      const updated = todos.map((t) => {
        if (t.id === editingTodoId) {
          return {
            ...t,
            text: taskText.trim(),
            category: taskCategory,
            date: taskDate.trim(),
            time: taskTime.trim() || undefined,
            subTasks: modalSubTasks,
          };
        }
        return t;
      });
      saveTodos(updated);
      setEditingTodoId(null);
    } else {
      // Add
      const newTodo: Todo = {
        id: getUniqueId(),
        text: taskText.trim(),
        completed: false,
        category: taskCategory,
        date: taskDate.trim(),
        time: taskTime.trim() || undefined,
        subTasks: modalSubTasks,
        createdAt: getTimestamp(),
      };
      saveTodos([...todos, newTodo]);
    }

    resetFormModal();
  };

  const resetFormModal = () => {
    setTaskText('');
    setTaskCategory('Work Related');
    setTaskDate('Today');
    setTaskTime('4:50 PM');
    setModalSubTasks([]);
    setNewSubTaskInput('');
    setEditingTodoId(null);
    setIsModalOpen(false);
  };

  // Subtask managers inside the form modal
  const handleAddModalSubTask = () => {
    if (newSubTaskInput.trim() === '') return;
    const newSub: SubTask = {
      id: getUniqueId(),
      text: newSubTaskInput.trim(),
      completed: false,
    };
    setModalSubTasks([...modalSubTasks, newSub]);
    setNewSubTaskInput('');
  };

  const handleRemoveModalSubTask = (id: string) => {
    setModalSubTasks(modalSubTasks.filter((st) => st.id !== id));
  };

  const getCategoryColor = (catName: string) => {
    const c = CATEGORIES.find((cat) => cat.name === catName);
    return c ? c.textColor : '#666';
  };

  const renderTodoItem = ({ item }: { item: Todo }) => {
    const isEditingInline = activeInlineSubtaskTodoId === item.id;

    return (
      <View style={styles.todoCard}>
        {/* Main task row */}
        <View style={styles.todoMainRow}>
          {/* Circular Custom Checkbox */}
          <TouchableOpacity
            style={[styles.checkboxContainer, item.completed && styles.checkboxCompleted]}
            onPress={() => handleToggleTodo(item.id)}
            activeOpacity={0.7}
          >
            {item.completed && <Ionicons name="checkmark" size={14} color="#ffffff" />}
          </TouchableOpacity>

          {/* Task Info Area */}
          <View style={styles.todoContent}>
            {/* Badges row */}
            <View style={styles.badgesRow}>
              {item.date && (
                <View style={styles.badgeItem}>
                  <Feather name="calendar" size={11} color="#6E7C90" style={styles.badgeIcon} />
                  <Text style={styles.badgeText}>{item.date}</Text>
                </View>
              )}
              {item.time && (
                <View style={styles.badgeItem}>
                  <Feather name="clock" size={11} color="#6E7C90" style={styles.badgeIcon} />
                  <Text style={styles.badgeText}>{item.time}</Text>
                </View>
              )}
              {item.category && (
                <View style={[styles.badgeItem, { backgroundColor: 'rgba(0,0,0,0.03)' }]}>
                  <View
                    style={[
                      styles.categoryDot,
                      { backgroundColor: getCategoryColor(item.category) },
                    ]}
                  />
                  <Text style={[styles.badgeText, { color: getCategoryColor(item.category) }]}>
                    {item.category}
                  </Text>
                </View>
              )}
            </View>

            {/* Task Title */}
            <Text style={[styles.todoText, item.completed && styles.todoTextCompleted]}>
              {item.text}
            </Text>
          </View>

          {/* More options button */}
          <TouchableOpacity style={styles.optionsButton} onPress={() => handleShowOptions(item)}>
            <Feather name="more-horizontal" size={18} color="#A0AAB8" />
          </TouchableOpacity>
        </View>

        {/* Sub-tasks list */}
        {item.subTasks && item.subTasks.length > 0 && (
          <View style={styles.subtasksContainer}>
            {item.subTasks.map((sub) => (
              <View key={sub.id} style={styles.subtaskRow}>
                <TouchableOpacity
                  style={[styles.subCheckbox, sub.completed && styles.subCheckboxChecked]}
                  onPress={() => handleToggleSubTask(item.id, sub.id)}
                  activeOpacity={0.7}
                >
                  {sub.completed && <Ionicons name="checkmark" size={10} color="#ffffff" />}
                </TouchableOpacity>
                <Text style={[styles.subtaskText, sub.completed && styles.subtaskTextCompleted]}>
                  {sub.text}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Add Subtask Area */}
        <View style={styles.addSubtaskContainer}>
          {isEditingInline ? (
            <View style={styles.inlineInputRow}>
              <TextInput
                style={styles.inlineInput}
                placeholder="Enter subtask title..."
                value={inlineSubTaskText}
                onChangeText={setInlineSubTaskText}
                autoFocus
              />
              <TouchableOpacity
                style={styles.inlineSaveBtn}
                onPress={() => handleAddInlineSubTask(item.id)}
              >
                <Text style={styles.inlineSaveText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.inlineCancelBtn}
                onPress={() => {
                  setActiveInlineSubtaskTodoId(null);
                  setInlineSubTaskText('');
                }}
              >
                <Text style={styles.inlineCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addSubtaskButton}
              onPress={() => {
                setActiveInlineSubtaskTodoId(item.id);
                setInlineSubTaskText('');
              }}
            >
              <Feather name="plus" size={12} color="#005BFF" style={{ marginRight: 4 }} />
              <Text style={styles.addSubtaskBtnText}>Add Sub-Task</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const getFilterTitle = () => {
    if (activeFilter === 'today') return "Today's Task";
    if (activeFilter === 'scheduled') return 'Scheduled Tasks';
    if (activeFilter === 'overdue') return 'Overdue Tasks';
    if (activeFilter === 'all') return 'All Tasks';
    return `${activeFilter} Tasks`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F6FA" />

      {/* Header Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greetingTitle}>Hello Jack,</Text>
          <Text style={styles.greetingSubtitle}>You have work today</Text>
        </View>

        <View style={styles.headerIconsContainer}>
          <TouchableOpacity style={styles.headerIconButton}>
            <Feather name="bell" size={20} color="#1A2D42" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerIconButton, { marginLeft: 12 }]}
            onPress={() => router.push('/categories')}
          >
            <Ionicons name="grid-outline" size={20} color="#1A2D42" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter Stats Row (2x2 Grid) */}
      <View style={styles.statsContainer}>
        {/* Row 1 */}
        <View style={styles.statsRow}>
          {/* Today Card */}
          <TouchableOpacity
            style={[
              styles.statCard,
              { backgroundColor: '#C2D3FF' },
              activeFilter === 'today' && styles.activeStatCardBorder,
            ]}
            onPress={() => {
              setActiveFilter('today');
              setSelectedCategoryFilter(null);
            }}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconContainer, { backgroundColor: '#A2BCFC' }]}>
              <Feather name="clock" size={16} color="#2A53C1" />
            </View>
            <View style={styles.statCardTextContainer}>
              <Text style={[styles.statLabel, { color: '#2A53C1' }]}>Today</Text>
              <Text style={[styles.statNumber, { color: '#2A53C1' }]}>{todayCount}</Text>
            </View>
          </TouchableOpacity>

          {/* Scheduled Card */}
          <TouchableOpacity
            style={[
              styles.statCard,
              { backgroundColor: '#FFF5C0' },
              activeFilter === 'scheduled' && styles.activeStatCardBorder,
            ]}
            onPress={() => {
              setActiveFilter('scheduled');
              setSelectedCategoryFilter(null);
            }}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconContainer, { backgroundColor: '#FFEFA0' }]}>
              <Feather name="calendar" size={16} color="#856804" />
            </View>
            <View style={styles.statCardTextContainer}>
              <Text style={[styles.statLabel, { color: '#856804' }]}>Scheduled</Text>
              <Text style={[styles.statNumber, { color: '#856804' }]}>{scheduledCount}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Row 2 */}
        <View style={styles.statsRow}>
          {/* All Card */}
          <TouchableOpacity
            style={[
              styles.statCard,
              { backgroundColor: '#D2F6EC' },
              activeFilter === 'all' && styles.activeStatCardBorder,
            ]}
            onPress={() => {
              setActiveFilter('all');
              setSelectedCategoryFilter(null);
            }}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconContainer, { backgroundColor: '#B2EFE0' }]}>
              <Feather name="refresh-cw" size={16} color="#155D4A" />
            </View>
            <View style={styles.statCardTextContainer}>
              <Text style={[styles.statLabel, { color: '#155D4A' }]}>All</Text>
              <Text style={[styles.statNumber, { color: '#155D4A' }]}>{allCount}</Text>
            </View>
          </TouchableOpacity>

          {/* Overdue Card */}
          <TouchableOpacity
            style={[
              styles.statCard,
              { backgroundColor: '#FFD6F3' },
              activeFilter === 'overdue' && styles.activeStatCardBorder,
            ]}
            onPress={() => {
              setActiveFilter('overdue');
              setSelectedCategoryFilter(null);
            }}
            activeOpacity={0.8}
          >
            <View style={[styles.statIconContainer, { backgroundColor: '#FFC0EB' }]}>
              <MaterialCommunityIcons name="clock-alert-outline" size={18} color="#902674" />
            </View>
            <View style={styles.statCardTextContainer}>
              <Text style={[styles.statLabel, { color: '#902674' }]}>Overdue</Text>
              <Text style={[styles.statNumber, { color: '#902674' }]}>{overdueCount}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Task List Header */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>{getFilterTitle()}</Text>
        {selectedCategoryFilter && (
          <TouchableOpacity
            style={styles.clearFilterChip}
            onPress={() => {
              setSelectedCategoryFilter(null);
              setActiveFilter('all');
            }}
          >
            <Text style={styles.clearFilterText}>Show All</Text>
            <Feather name="x" size={12} color="#005BFF" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        )}
      </View>

      {/* Todo FlatList */}
      <FlatList
        data={getFilteredTodos()}
        renderItem={renderTodoItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tasks found in this section.</Text>
            <Text style={styles.emptySubText}>Add one below or select another category!</Text>
          </View>
        }
      />

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setEditingTodoId(null);
          setIsModalOpen(true);
        }}
        activeOpacity={0.8}
      >
        <Feather name="plus" size={24} color="#ffffff" />
      </TouchableOpacity>

      {/* Add/Edit Task Modal Sheet */}
      <Modal
        visible={isModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={resetFormModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalDismissArea} onPress={resetFormModal} />
          <View style={styles.modalContent}>
            {/* Modal Drag Bar */}
            <View style={styles.modalDragBar} />

            {/* Modal Title */}
            <Text style={styles.modalTitle}>{editingTodoId ? 'Edit Task' : 'Add New Task'}</Text>

            {/* Scrollable form */}
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Task Title Input */}
              <Text style={styles.fieldLabel}>What needs to be done?</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter task name..."
                placeholderTextColor="#A0AAB8"
                value={taskText}
                onChangeText={setTaskText}
              />

              {/* Category selector chips */}
              <Text style={styles.fieldLabel}>Select Category</Text>
              <View style={styles.categoryChipsRow}>
                {CATEGORIES.map((cat) => {
                  const isSelected = taskCategory === cat.name;
                  return (
                    <TouchableOpacity
                      key={cat.name}
                      style={[
                        styles.catChip,
                        { backgroundColor: cat.color },
                        isSelected && styles.selectedCatChip,
                      ]}
                      onPress={() => setTaskCategory(cat.name)}
                    >
                      <Text style={[styles.catChipText, { color: cat.textColor }]}>
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Date & Time Row */}
              <View style={styles.dateTimeInputRow}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.fieldLabel}>Due Date</Text>
                  <TextInput
                    style={styles.dateTimeInput}
                    placeholder="Today, Tomorrow, YYYY-MM-DD"
                    placeholderTextColor="#A0AAB8"
                    value={taskDate}
                    onChangeText={setTaskDate}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.fieldLabel}>Due Time (Optional)</Text>
                  <TextInput
                    style={styles.dateTimeInput}
                    placeholder="4:50 PM, 10:00 AM"
                    placeholderTextColor="#A0AAB8"
                    value={taskTime}
                    onChangeText={setTaskTime}
                  />
                </View>
              </View>

              {/* Sub-tasks management */}
              <Text style={styles.fieldLabel}>Sub-Tasks checklist</Text>

              {/* Modal Subtasks list */}
              {modalSubTasks.length > 0 && (
                <View style={styles.modalSubTasksList}>
                  {modalSubTasks.map((st) => (
                    <View key={st.id} style={styles.modalSubTaskItem}>
                      <Text style={styles.modalSubTaskText}>• {st.text}</Text>
                      <TouchableOpacity onPress={() => handleRemoveModalSubTask(st.id)}>
                        <Feather name="trash-2" size={14} color="#FF3B30" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              {/* Subtask Input Field */}
              <View style={styles.subtaskFormRow}>
                <TextInput
                  style={styles.subtaskFormInput}
                  placeholder="Add a subtask to check off..."
                  placeholderTextColor="#A0AAB8"
                  value={newSubTaskInput}
                  onChangeText={setNewSubTaskInput}
                />
                <TouchableOpacity style={styles.subtaskFormAddBtn} onPress={handleAddModalSubTask}>
                  <Feather name="plus" size={16} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </ScrollView>

            {/* Action buttons */}
            <View style={styles.modalActionRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={resetFormModal}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveTodo}>
                <Text style={styles.saveBtnText}>{editingTodoId ? 'Save' : 'Add Task'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Task Options Bottom Sheet Modal */}
      <Modal
        visible={optionsTodo !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setOptionsTodo(null)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalDismissArea} onPress={() => setOptionsTodo(null)} />
          <View style={styles.modalContent}>
            {/* Modal Drag Bar */}
            <View style={styles.modalDragBar} />

            {/* Modal Title */}
            <Text style={styles.modalTitle} numberOfLines={1}>
              Task: {optionsTodo?.text}
            </Text>

            {/* Actions list */}
            <View style={styles.optionsModalList}>
              <TouchableOpacity
                style={styles.optionModalBtn}
                onPress={() => {
                  if (optionsTodo) {
                    const todoToEdit = optionsTodo;
                    setOptionsTodo(null);
                    handleStartEditTodo(todoToEdit);
                  }
                }}
              >
                <View style={[styles.optionIconContainer, { backgroundColor: '#E6EEFF' }]}>
                  <Feather name="edit-2" size={18} color="#005BFF" />
                </View>
                <Text style={styles.optionModalText}>Edit Task Details</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.optionModalBtn, { marginTop: 12 }]}
                onPress={() => {
                  if (optionsTodo) {
                    const idToDelete = optionsTodo.id;
                    setOptionsTodo(null);
                    handleDeleteTodo(idToDelete);
                  }
                }}
              >
                <View style={[styles.optionIconContainer, { backgroundColor: '#FFEBEA' }]}>
                  <Feather name="trash-2" size={18} color="#FF3B30" />
                </View>
                <Text style={[styles.optionModalText, { color: '#FF3B30' }]}>Delete Task</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.cancelBtn, { marginTop: 24, width: '100%', marginRight: 0 }]}
                onPress={() => setOptionsTodo(null)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const { height: screenHeight } = Dimensions.get('window');

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F6FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 24 : 16,
    paddingBottom: 20,
  },
  greetingTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A2D42',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
  },
  greetingSubtitle: {
    fontSize: 14,
    color: '#6E7C90',
    marginTop: 2,
    fontWeight: '500',
  },
  headerIconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  statsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    height: 70,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 5,
    elevation: 1,
  },
  activeStatCardBorder: {
    borderWidth: 2,
    borderColor: '#005BFF',
  },
  statIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  statCardTextContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A2D42',
  },
  clearFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6EEFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  clearFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#005BFF',
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingBottom: 100, // Make sure FAB doesn't overlay too tight
  },
  todoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  todoMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#005BFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  checkboxCompleted: {
    backgroundColor: '#005BFF',
    borderColor: '#005BFF',
  },
  todoContent: {
    flex: 1,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
    marginBottom: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeIcon: {
    marginRight: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6E7C90',
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  todoText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A2D42',
    lineHeight: 20,
  },
  todoTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#A0AAB8',
  },
  optionsButton: {
    padding: 6,
  },
  subtasksContainer: {
    marginTop: 12,
    paddingLeft: 38,
    borderLeftWidth: 1,
    borderLeftColor: '#F0F3F6',
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  subCheckbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#005BFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  subCheckboxChecked: {
    backgroundColor: '#005BFF',
    borderColor: '#005BFF',
  },
  subtaskText: {
    fontSize: 13,
    color: '#4B5B6E',
    fontWeight: '500',
  },
  subtaskTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#A0AAB8',
  },
  addSubtaskContainer: {
    marginTop: 12,
    paddingLeft: 38,
  },
  addSubtaskButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  addSubtaskBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#005BFF',
  },
  inlineInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inlineInput: {
    flex: 1,
    backgroundColor: '#F4F6FA',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
    color: '#1A2D42',
  },
  inlineSaveBtn: {
    marginLeft: 8,
    backgroundColor: '#005BFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  inlineSaveText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  inlineCancelBtn: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  inlineCancelText: {
    color: '#6E7C90',
    fontSize: 12,
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#005BFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6E7C90',
  },
  emptySubText: {
    fontSize: 13,
    color: '#A0AAB8',
    marginTop: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(26, 45, 66, 0.4)',
    justifyContent: 'flex-end',
  },
  modalDismissArea: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: screenHeight * 0.85,
  },
  modalDragBar: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#E2E8F0',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A2D42',
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6E7C90',
    marginBottom: 8,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  modalInput: {
    backgroundColor: '#F4F6FA',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1A2D42',
    fontWeight: '600',
  },
  categoryChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    marginHorizontal: 4,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCatChip: {
    borderColor: '#005BFF',
  },
  catChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  dateTimeInputRow: {
    flexDirection: 'row',
  },
  dateTimeInput: {
    backgroundColor: '#F4F6FA',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1A2D42',
    fontWeight: '600',
  },
  modalSubTasksList: {
    backgroundColor: '#F4F6FA',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  modalSubTaskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalSubTaskText: {
    fontSize: 14,
    color: '#4B5B6E',
    fontWeight: '500',
  },
  subtaskFormRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subtaskFormInput: {
    flex: 1,
    backgroundColor: '#F4F6FA',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1A2D42',
  },
  subtaskFormAddBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#005BFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  modalActionRow: {
    flexDirection: 'row',
    marginTop: 24,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#F4F6FA',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelBtnText: {
    color: '#6E7C90',
    fontSize: 15,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 1.5,
    backgroundColor: '#005BFF',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginLeft: 8,
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  optionsModalList: {
    paddingVertical: 12,
  },
  optionModalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F6FA',
    padding: 16,
    borderRadius: 16,
  },
  optionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  optionModalText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A2D42',
  },
});
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

interface MenuOption {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  gradient?: string[];
}

interface MenuComponentProps {
  onOptionPress?: (optionId: string) => void;
}

export default function MenuComponent({ onOptionPress }: MenuComponentProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const menuOptions: MenuOption[] = [
    {
      id: 'vehicles',
      title: 'Vehicles',
      icon: 'car-outline',
      onPress: () => onOptionPress?.('vehicles'),
      gradient: ['#4CAF50', '#45a049'],
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: 'settings-outline',
      onPress: () => onOptionPress?.('settings'),
      gradient: ['#2196F3', '#1976D2'],
    },
    {
      id: 'workshop',
      title: 'Workshop',
      icon: 'construct-outline',
      onPress: () => onOptionPress?.('workshop'),
      gradient: ['#FF9800', '#F57C00'],
    },
    {
      id: 'maintenances',
      title: 'Maintenances',
      icon: 'build-outline',
      onPress: () => onOptionPress?.('maintenances'),
      gradient: ['#9C27B0', '#7B1FA2'],
    },
    {
      id: 'other1',
      title: 'Other Option 1',
      icon: 'ellipsis-horizontal-outline',
      onPress: () => onOptionPress?.('other1'),
      gradient: ['#607D8B', '#455A64'],
    },
    {
      id: 'other2',
      title: 'Other Option 2',
      icon: 'grid-outline',
      onPress: () => onOptionPress?.('other2'),
      gradient: ['#795548', '#5D4037'],
    },
  ];

  const handleOptionPress = (option: MenuOption) => {
    option.onPress();
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? Colors.dark.text : Colors.light.text }]}>
          Maintenance Menu
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? '#9BA1A6' : '#687076' }]}>
          Choose an option to continue
        </Text>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.menuGrid}>
          {menuOptions.map((option, index) => (
            <TouchableOpacity
              key={option.id}
              style={styles.menuItem}
              onPress={() => handleOptionPress(option)}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={option.gradient || ['#667eea', '#764ba2']}
                style={styles.menuItemGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.iconContainer}>
                  <Ionicons 
                    name={option.icon} 
                    size={32} 
                    color="white" 
                  />
                </View>
                <Text style={styles.menuItemText}>
                  {option.title}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  menuItem: {
    width: (width - 60) / 2, // 2 columns with proper spacing
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  menuItemGradient: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  menuItemText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
});

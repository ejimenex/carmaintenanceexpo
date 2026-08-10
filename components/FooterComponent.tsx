import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
    Dimensions,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

interface FooterOption {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}

interface FooterComponentProps {
  activeTab?: string;
  onTabPress?: (tabId: string) => void;
}

export default function FooterComponent({ activeTab, onTabPress }: FooterComponentProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [selectedTab, setSelectedTab] = useState(activeTab || 'dashboard');

  const footerOptions: FooterOption[] = [
    {
      id: 'dashboard',
      icon: 'grid-outline',
      activeIcon: 'grid',
      label: 'Dashboard',
      onPress: () => handleTabPress('dashboard'),
    },
    {
      id: 'profile',
      icon: 'person-outline',
      activeIcon: 'person',
      label: 'Profile',
      onPress: () => handleTabPress('profile'),
    },
  ];

  const handleTabPress = (tabId: string) => {
    setSelectedTab(tabId);
    onTabPress?.(tabId);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[
        styles.container,
        { 
          backgroundColor: isDark ? Colors.dark.background : Colors.light.background,
          borderTopColor: isDark ? '#333' : '#E0E0E0',
        }
      ]}>
        <LinearGradient
          colors={isDark ? ['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.9)'] : ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.95)']}
          style={styles.gradient}
        >
          <View style={styles.tabContainer}>
            {footerOptions.map((option, index) => {
              const isActive = selectedTab === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={styles.tab}
                  onPress={option.onPress}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.iconContainer,
                    isActive && styles.activeIconContainer
                  ]}>
                    <Ionicons
                      name={isActive ? option.activeIcon : option.icon}
                      size={24}
                      color={
                        isActive 
                          ? '#667eea' 
                          : isDark ? '#9BA1A6' : '#687076'
                      }
                    />
                  </View>
                  <Text style={[
                    styles.tabLabel,
                    {
                      color: isActive 
                        ? '#667eea' 
                        : isDark ? '#9BA1A6' : '#687076'
                    }
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </LinearGradient>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: 'transparent',
  },
  container: {
    borderTopWidth: 1,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  gradient: {
    paddingTop: 8,
    paddingBottom: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    transition: 'all 0.2s ease',
  },
  activeIconContainer: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    transform: [{ scale: 1.1 }],
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});

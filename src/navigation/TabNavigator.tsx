import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import HomeScreen from '../screens/HomeScreen';
import MyProfile from '../screens/MyProfile';
import Ionicons from 'react-native-vector-icons/Ionicons';

const Tab = createBottomTabNavigator();

function TabNavigator() {
  const iconMap: Record<string, { active: string; inactive: string }> = {
    Home: { active: 'home', inactive: 'home-outline' },
    Profile: { active: 'person', inactive: 'person-outline' },
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerTitleAlign: 'center',
        tabBarLabelStyle: { fontSize: 12 },
        tabBarActiveTintColor: '#1f6feb',
        tabBarInactiveTintColor: '#6b7280',
        tabBarIcon: ({
          focused,
          color,
          size,
        }: {
          focused: boolean;
          color: string;
          size: number;
        }) => {
          const map = iconMap[route.name] || {
            active: 'ellipse',
            inactive: 'ellipse-outline',
          };
          const name = focused ? map.active : map.inactive;
          return <Ionicons name={name} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarAccessibilityLabel: 'Home tab',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={MyProfile}
        options={{
          tabBarLabel: 'Profile',
          tabBarAccessibilityLabel: 'Profile tab',
        }}
      />
    </Tab.Navigator>
  );
}

export default TabNavigator;

// tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) => {
//   const name: string =
//     route.name === 'Home'
//       ? focused
//         ? 'home'
//         : 'home-outline'
//       : focused
//       ? 'person'
//       : 'person-outline';
//   return <Ionicons name={name} size={size} color={color} />;

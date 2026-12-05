
import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';

import {
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';

import useAuth from '../../features/auth/hooks/useAuth';

import { Colors } from '../../constants/colors';

export default function TabsLayout() {
  const {
    authenticated,
    loading,
  } = useAuth();

  // Wait for session restoration before
  // rendering protected patient screens.

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          accessibilityLabel="Restoring CURA session"
        />
      </View>
    );
  }

  // Never mount patient tabs without
  // an authenticated session.

  if (!authenticated) {
    return (
      <Redirect href="/(auth)/login" />
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.muted,

        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          position: 'absolute',

          left: 14,
          right: 14,
          bottom: 14,

          height: 66,

          borderRadius: 22,
          borderTopWidth: 0,

          backgroundColor: 'rgba(255,255,255,0.97)',

          paddingTop: 7,
          paddingBottom: 7,

          shadowColor: 'rgba(11,110,98,0.18)',

          shadowOffset: {
            width: 0,
            height: 4,
          },

          shadowOpacity: 1,
          shadowRadius: 10,

          elevation: 8,
        },

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
      }}
    >
      {/* HOME */}
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="home-outline"
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : '#6B7280'
              }
            />
          ),
        }}
      />

      {/* BOOK */}
      <Tabs.Screen
        name="book"
        options={{
          title: 'Book',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="calendar-outline"
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : '#6B7280'
              }
            />
          ),
        }}
      />

      {/* RECORDS */}
      <Tabs.Screen
        name="records"
        options={{
          title: 'Records',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="document-text-outline"
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : '#6B7280'
              }
            />
          ),
        }}
      />

      {/* MEDICINE */}
      <Tabs.Screen
        name="medicine"
        options={{
          title: 'Medicine',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="medkit-outline"
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : '#6B7280'
              }
            />
          ),
        }}
      />

      {/* PROFILE */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person-outline"
              size={size}
              color={
                typeof color === 'string'
                  ? color
                  : '#6B7280'
              }
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
});

import { useEffect } from 'react';
import { Tabs, Slot } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { View, Text, StyleSheet, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, interpolate, interpolateColor } from 'react-native-reanimated';
import { theme } from '../../src/constants/theme';
import BottomBar, { BarItem } from '../../src/components/BottomBar';

const BRAND = theme.colors.primary;
const MUTED = '#B0B0B0';
const PILL_BG = 'rgba(122,36,36,0.08)';

type TabIconProps = {
  iconFocused: string;
  iconBlur: string;
  label: string;
  focused: boolean;
  badge?: boolean;
};

function TabIcon({ iconFocused, iconBlur, label, focused, badge }: TabIconProps) {
  const sv = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    sv.value = withSpring(focused ? 1 : 0, { damping: 14, stiffness: 180 });
  }, [focused, sv]);

  const pillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(sv.value, [0, 1], ['transparent', PILL_BG]),
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(sv.value, [0, 1], [1, 1.12]) }],
  }));

  return (
    <View style={styles.tabWrap}>
      <Animated.View style={[styles.pill, pillStyle]}>
        <Animated.View style={[{ position: 'relative' }, iconStyle]}>
          <Ionicons
            name={(focused ? iconFocused : iconBlur) as any}
            size={21}
            color={focused ? BRAND : MUTED}
          />
          {badge && <View style={styles.badgeDot} />}
        </Animated.View>
      </Animated.View>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}

export default function TabsLayout() {
  const { user, loading } = useAuth();
  const isWeb = Platform.OS === 'web';

  if (loading) return null;

  // Any web (desktop or mobile browser): no bottom tab bar — the website
  // navbar / hamburger menu handles navigation on all screen sizes.
  if (isWeb) return <Slot />;

  // Mobile app / mobile web: guests can browse the home page and public tabs.
  // Protected tabs (Bookings, Profile) show their own sign-in prompt.
  const isPujari = user?.role === 'poojari';
  const barItems: BarItem[] = [
    ...(isPujari ? [{ key: 'pujari', label: 'My Poojas', icon: 'grid-outline', iconOn: 'grid' }] : []),
    { key: 'index', label: 'Home', icon: 'home-outline', iconOn: 'home' },
    { key: 'temples', label: 'Temples', icon: 'business-outline', iconOn: 'business' },
    { key: 'calendar', label: 'Calendar', icon: 'calendar-outline', iconOn: 'calendar' },
    { key: 'live', label: 'Live', icon: 'radio-outline', iconOn: 'radio', badge: true },
    ...(isPujari ? [] : [{ key: 'bookings', label: 'Bookings', icon: 'receipt-outline', iconOn: 'receipt' }]),
    { key: 'profile', label: 'Profile', icon: 'person-circle-outline', iconOn: 'person-circle' },
  ];

  return (
    <Tabs
      initialRouteName={isPujari ? 'pujari' : 'index'}
      tabBar={(props) => (
        <BottomBar
          items={barItems}
          activeKey={props.state.routes[props.state.index]?.name ?? null}
          bottomInset={props.insets.bottom}
          onSelect={(key) => {
            Haptics.selectionAsync().catch(() => {});
            const route = props.state.routes.find((r) => r.name === key);
            if (!route) return;
            const ev = props.navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!ev.defaultPrevented) props.navigation.navigate(route.name as never);
          }}
        />
      )}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: BRAND,
        tabBarInactiveTintColor: MUTED,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tabs.Screen
        name="pujari"
        options={{
          href: isPujari ? undefined : null,
          tabBarIcon: ({ focused }) => (
            <TabIcon iconFocused="grid" iconBlur="grid-outline" label="My Poojas" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon iconFocused="home" iconBlur="home-outline" label="Home" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="temples"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon iconFocused="business" iconBlur="business-outline" label="Temples" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon iconFocused="calendar" iconBlur="calendar-outline" label="Calendar" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="live"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon iconFocused="radio" iconBlur="radio-outline" label="Live" focused={focused} badge />
          ),
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          href: isPujari ? null : undefined,
          tabBarIcon: ({ focused }) => (
            <TabIcon iconFocused="receipt" iconBlur="receipt-outline" label="Bookings" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon iconFocused="person-circle" iconBlur="person-circle-outline" label="Profile" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen name="notifications" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    height: 78,
    borderTopWidth: 0,
    paddingBottom: 0,
    elevation: 32,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
  },
  tabWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 8,
  },
  pill: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: MUTED,
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: BRAND,
    fontWeight: '800',
  },
  badgeDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E53935',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
});

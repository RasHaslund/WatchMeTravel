import { Link, Stack, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Image, Pressable, Text, View, useWindowDimensions } from 'react-native';



const tabs = [
  {
    href: '/',
    title: 'Andres rejser',
    icon: require('../../assets/icons/Explore.png'),
  },
  {
    href: '/My_travels',
    title: 'Mine rejser',
    icon: require('../../assets/icons/MyTravels.png'),
  },
] as const;



export default function NavigationLayout() {


  const screen = useWindowDimensions();
  const pathname = usePathname();
  const isMyTravels = pathname === '/My_travels';
  const isTabRoute = isMyTravels || pathname === '/' || pathname.startsWith('/users/');
  const [lastTabWasMyTravels, setLastTabWasMyTravels] = useState(isMyTravels);
  // En rejse og dens postkort beholder fanen, som brugeren kom fra.
  if (isTabRoute && lastTabWasMyTravels !== isMyTravels) {
    setLastTabWasMyTravels(isMyTravels);
  }

  const activeTab = lastTabWasMyTravels ? '/My_travels' : '/';
  const [indicator] = useState(() => new Animated.Value(activeTab === '/My_travels' ? 1 : 0));

  useEffect(() => {
    Animated.timing(indicator, {
      toValue: activeTab === '/My_travels' ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [activeTab, indicator]);

  const indicatorLeft = indicator.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '50%'],
  });

  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: true,
          headerTitle: '',
          headerBackTitle: activeTab === '/My_travels' ? 'Mine rejser' : 'Udforsk',
          headerBackButtonDisplayMode: 'default',
          headerTransparent: true
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: 'Udforsk', animation: 'none', headerBackVisible: false }}
        />
        <Stack.Screen
          name="My_travels"
          options={{ title: 'Mine rejser', animation: 'none', headerBackVisible: false }}
        />
        <Stack.Screen
          name="postcards/[postcardId]"
          options={{
            title: 'Postkort',
            headerBackVisible: true,
            headerBackTitle: 'Rejser',
            headerTitle: 'Postkort',
            headerTransparent: false,
            headerStyle: { backgroundColor: '#FAF6EE' },
            headerShadowVisible: false,
          }}
        />
      </Stack>

      <View
        style={{
          flexDirection: 'row',
          backgroundColor: '#ffffff',
        }}
      >
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: indicatorLeft,
            width: '50%',
            alignItems: 'center',
          }}
        >
          <View
            style={{
              width: screen.width / 3,
              height: 3,
              borderRadius: 2,
              backgroundColor: '#2563EB',
            }}
          />
        </Animated.View>

        {tabs.map((tab) => (
          <Link key={tab.href} href={tab.href} dismissTo asChild>
            <Pressable
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 18,
                gap: 10,
              }}
            >
              <Image
                source={tab.icon}
                style={{ 
                  width: 30, 
                  height: 30, 
                  tintColor: activeTab === tab.href ? '#2563EB' : '#111',
                }}
                resizeMode="contain"
              />
              <Text style={{ color: activeTab === tab.href ? '#2563EB' : '#111' }}>{tab.title}</Text>
            </Pressable>
          </Link>
        ))}
      </View>
    </View>
  );
}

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
    href: '/my-travels',
    title: 'Mine rejser',
    icon: require('../../assets/icons/MyTravels.png'),
  },
] as const;



export default function NavigationLayout() {


  const screen = useWindowDimensions();
  const pathname = usePathname();
  const [indicator] = useState(() => new Animated.Value(pathname === '/my-travels' ? 1 : 0));

  useEffect(() => {

    Animated.timing(indicator, {
      toValue: pathname === '/my-travels' ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [pathname, indicator]);

  const indicatorLeft = indicator.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '50%'],
  });

  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: 'Udforsk', animation: 'none' }}
        />
        <Stack.Screen
          name="my-travels"
          options={{ title: 'Mine rejser', animation: 'none' }}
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
                  tintColor: pathname === tab.href ? '#2563EB' : '#111', 
                }}
                resizeMode="contain"
              />
              <Text style={{ color: pathname === tab.href ? '#2563EB' : '#111' }}>{tab.title}</Text>
            </Pressable>
          </Link>
        ))}
      </View>
    </View>
  );
}

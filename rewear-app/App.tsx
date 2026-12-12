import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  CommonActions,
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import {
  CardStyleInterpolators,
  createStackNavigator,
  StackNavigationOptions,
  TransitionSpecs,
} from '@react-navigation/stack';
import { Platform, View } from 'react-native';
import 'react-native-gesture-handler';

import MobileTabBar from './components/MobileTabBar';
import { Colors, Fonts } from './constants/theme';
import { StoreProvider } from './context/StoreContext';
import { useResponsive } from './hooks/useResponsive';
import CheckoutScreen from './screens/CheckoutScreen';
import DetailScreen from './screens/DetailScreen';
import ExploreScreen from './screens/ExploreScreen';
import HomeScreen from './screens/HomeScreen';
import LoginScreen from './screens/LoginScreen';
import OrdersScreen from './screens/OrdersScreen';
import ProfileScreen from './screens/ProfileScreen';
import SellScreen from './screens/SellScreen';
import WelcomeScreen from './screens/WelcomeScreen';

const RootStack = createStackNavigator();
const HomeStackNav = createStackNavigator();
const Tab = createBottomTabNavigator();
const navigationRef = createNavigationContainerRef<any>();

const stackOptions: StackNavigationOptions = {
  gestureEnabled: Platform.OS !== 'web',
  animationEnabled: Platform.OS !== 'web',
  cardStyle: { flex: 1, minHeight: 0, backgroundColor: Colors.background },
  cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
  transitionSpec: {
    open: TransitionSpecs.TransitionIOSSpec,
    close: TransitionSpecs.TransitionIOSSpec,
  },
  headerStyle: {
    backgroundColor: Colors.surface,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  headerTintColor: Colors.primary,
  headerTitleStyle: {
    fontFamily: Fonts.serif,
    fontWeight: '700',
    fontSize: 17,
  },
};

function HomeStack() {
  return (
    <HomeStackNav.Navigator screenOptions={stackOptions}>
      <HomeStackNav.Screen name="HomeList" component={HomeScreen} options={{ headerShown: false }} />
      <HomeStackNav.Screen name="Detail" component={DetailScreen} options={{ headerShown: false }} />
    </HomeStackNav.Navigator>
  );
}

function MainTabs() {
  const { isWide } = useResponsive();

  return (
    <Tab.Navigator
      tabBar={(props) => (isWide ? null : <MobileTabBar {...props} />)}
      screenOptions={{
        headerShown: false,
        sceneStyle: { flex: 1, minHeight: 0, backgroundColor: Colors.background },
      }}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Sell" component={SellScreen} />
      <Tab.Screen name="Orders" component={OrdersScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const { isWide } = useResponsive();

  const handleResetToLogin = () => {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    }
  };

  return (
    <StoreProvider onLoggedOut={handleResetToLogin}>
      <View
        style={
          Platform.OS === 'web'
            ? ({
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              } as any)
            : { flex: 1 }
        }
      >
        <NavigationContainer ref={navigationRef}>
          <RootStack.Navigator screenOptions={stackOptions}>
            <RootStack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <RootStack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <RootStack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <RootStack.Screen
              name="Checkout"
              component={CheckoutScreen}
              options={{ headerShown: !isWide, title: 'Konfirmasi Pembelian' }}
            />
          </RootStack.Navigator>
        </NavigationContainer>
      </View>
    </StoreProvider>
  );
}
import 'react-native-gesture-handler';
import * as React from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Platform, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import ProductosScreen from './screens/ProductosScreen';
import CarritoScreen from './screens/CarritoScreen';
import PedidosScreen from './screens/PedidosScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import { CartProvider, useCart } from './components/CartContext';
import { AuthProvider, useAuth } from './components/AuthProvider';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

function HeaderButtons({ navigation }) {
  const { cart } = useCart();
  const count = cart.length;
  const scaleCart = React.useRef(new Animated.Value(1)).current;
  const scaleBox = React.useRef(new Animated.Value(1)).current;
  const digits = String(count).length;
  const badgeSize = Math.min(28, 16 + digits * 4);

  const pressCart = () => {
    Animated.sequence([
      Animated.timing(scaleCart, { toValue: 0.92, duration: 90, useNativeDriver: true }),
      Animated.timing(scaleCart, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start(() => {
      navigation.navigate('Carrito');
    });
  };

  const pressPedidos = () => {
    Animated.sequence([
      Animated.timing(scaleBox, { toValue: 0.92, duration: 90, useNativeDriver: true }),
      Animated.timing(scaleBox, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start(() => {
      navigation.navigate('Pedidos');
    });
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Animated.View style={{ transform: [{ scale: scaleCart }] }}>
        <TouchableOpacity
          onPress={() => { pressCart(); }}
          activeOpacity={0.6}
          style={styles.iconBtn}
          accessibilityLabel="Ir al carrito"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="cart-outline" size={22} color="#000" />
          {count > 0 && (
            <View style={[styles.badge, { minWidth: badgeSize, height: badgeSize, borderRadius: badgeSize / 2, paddingHorizontal: 6 }] }>
              <Text style={[styles.badgeText, { fontSize: 10 + Math.min(4, 2 - (digits - 1)) }]}>{count}</Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
      <TouchableOpacity
        onPress={() => { pressPedidos(); }}
        activeOpacity={0.6}
        style={[styles.iconBtn, { marginLeft: 12 }]}
        accessibilityLabel="Ver pedidos"
        accessibilityRole="button"
      >
        <Animated.View style={{ transform: [{ scale: scaleBox }] }}>
          <Feather name="box" size={20} color="#000" />
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
}

function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <SafeAreaView style={{ flex: 1 }} edges={['top','left','right']}> 
        <Stack.Navigator
          initialRouteName={user ? 'Productos' : 'Login'}
          screenOptions={{
            headerStyle: { backgroundColor: '#fff', borderBottomColor: '#000', borderBottomWidth: 0.5 },
            headerTintColor: '#000',
            headerTitleStyle: { fontWeight: '600', color: '#000' },
            contentStyle: { backgroundColor: '#fff' },
            animation: Platform.select({ ios: 'default', android: 'slide_from_right' }),
          }}
        >
          {!user ? (
            <>
              <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
              <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
            </>
          ) : (
            <>
              <Stack.Screen
                name="Productos"
                component={ProductosScreen}
                options={({ navigation }) => ({
                  headerRight: () => <HeaderButtons navigation={navigation} />,
                  title: 'Productos',
                })}
              />
              <Stack.Screen name="Carrito" component={CarritoScreen} options={{ title: 'Carrito' }} />
              <Stack.Screen name="Pedidos" component={PedidosScreen} options={{ title: 'Pedidos' }} />
            </>
          )}
        </Stack.Navigator>
      </SafeAreaView>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <CartProvider>
            <RootNavigator />
          </CartProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  iconBtn: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: { fontSize: 20, color: '#000' },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#000',
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
    minWidth: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  debugBtn: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: '#000',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 24,
    elevation: 5,
  }
});

import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProductosScreen from './screens/ProductosScreen';
import CarritoScreen from './screens/CarritoScreen';
import PedidosScreen from './screens/PedidosScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Productos"
        screenOptions={{
          headerStyle: { backgroundColor: '#22223b' },
          headerTintColor: '#f2e9e4',
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: '#f2e9e4' },
        }}
      >
        <Stack.Screen name="Productos" component={ProductosScreen} />
        <Stack.Screen name="Carrito" component={CarritoScreen} />
        <Stack.Screen name="Pedidos" component={PedidosScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

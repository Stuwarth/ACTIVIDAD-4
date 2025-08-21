import React, { useEffect, useState, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable, ActivityIndicator, Alert, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { font, moderateScale, vw } from '../services/layout';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useCart } from '../components/CartContext';
import theme from '../components/Theme';
import { formatCurrency } from '../services/orderUtils';


export default function ProductosScreen({ navigation }) {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    let mounted = true;
    const fetchProductos = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'productos'));
        const productosData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (mounted) setProductos(productosData);
      } catch (error) {
        console.error('Error al obtener productos:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchProductos();
    return () => { mounted = false; };
  }, []);

  const handleAddToCart = (item) => {
    addToCart(item);
    Alert.alert('Agregado', `${item.nombre} agregado al carrito`);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <View style={styles.cardContent}>
          <Text style={styles.title}>{item.nombre}</Text>
          <Text style={styles.description}>{item.descripcion}</Text>
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.price}>{formatCurrency(item.precio)}</Text>
          <AddButton onPress={() => handleAddToCart(item)} />
        </View>
      </View>
    </View>
  );

  function AddButton({ onPress }) {
    const scale = useRef(new Animated.Value(1)).current;
    const handlePress = () => {
      Animated.sequence([
        Animated.timing(scale, { toValue: 0.94, duration: 100, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }),
      ]).start();
      onPress();
    };
    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable
          style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.85 }]}
          onPress={handlePress}
          hitSlop={8}
          accessibilityLabel="Agregar al carrito"
          accessibilityRole="button"
        >
          <Text style={styles.addBtnText}>Agregar</Text>
          <MaterialCommunityIcons name="plus" size={14} color="#fff" style={styles.addIcon} />
        </Pressable>
      </Animated.View>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={productos}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        ListEmptyComponent={<Text style={styles.empty}>No hay productos disponibles.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f3f3',
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 2,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  cardContent: { flex: 1, paddingRight: 8 },
  title: { fontSize: font(17), color: theme.colors.text, fontWeight: '800' },
  description: { fontSize: font(13), color: '#777', marginTop: 6 },
  cardRight: { alignItems: 'flex-end' },
  price: { fontSize: font(16), color: theme.colors.primary, fontWeight: '700' },
  addBtn: { marginTop: 8, backgroundColor: theme.colors.primary, paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(14), borderRadius: 10, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 6 }, shadowRadius: 10, elevation: 2 },
  addBtnText: { color: '#fff', fontWeight: '800', marginRight: 8, fontSize: font(14) },
  addIcon: { marginLeft: 4 },
  empty: { textAlign: 'center', color: '#666', marginTop: 40 },
});

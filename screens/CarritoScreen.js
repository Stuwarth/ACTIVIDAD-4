import React, { useState, useRef } from 'react';
import { View, Text, FlatList, Pressable, Alert, StyleSheet, TextInput, Modal, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { font, moderateScale, vh } from '../services/layout';
import { Feather } from '@expo/vector-icons';
import { db } from '../firebaseConfig';
import { collection, addDoc, Timestamp, doc, runTransaction } from 'firebase/firestore';
import { useCart } from '../components/CartContext';
import LottieView from 'lottie-react-native';
import { getAnimation } from '../assets/lottie';
import { computeCartTotals, mapCartProducts, formatCurrency } from '../services/orderUtils';
import theme from '../components/Theme';
import { useAuth } from '../components/AuthProvider';

export default function CarritoScreen({ navigation }) {
  const { cart, clearCart, removeFromCart, increaseQty, decreaseQty, setQuantity } = useCart();
  const { user } = useAuth();

  const creandoRef = useRef(false);
  const [creando, setCreando] = useState(false);
  const realizarPedido = async () => {
    if (cart.length === 0) return;
    if (creandoRef.current) return;
    try {
      creandoRef.current = true;
      setCreando(true);
      const { itemCount, totalValue } = computeCartTotals(cart);


      // Descontar stock de productos en una transacción
      // Firestore crea automáticamente la colección 'pedidos' si no existe al usar addDoc
      await runTransaction(db, async (transaction) => {
        for (const item of cart) {
          const prodRef = doc(db, 'productos', item.id);
          const prodSnap = await transaction.get(prodRef);
          if (!prodSnap.exists()) throw new Error(`Producto no encontrado: ${item.nombre}`);
          const currentStock = prodSnap.data().stock || 0;
          if (currentStock < (item.cantidad || 1)) throw new Error(`Stock insuficiente para ${item.nombre}`);
          transaction.update(prodRef, { stock: currentStock - (item.cantidad || 1) });
        }
        // Crear el pedido (Firestore creará la colección 'pedidos' si fue eliminada)
        await addDoc(collection(db, 'pedidos'), {
          productos: mapCartProducts(cart),
          cantidad: itemCount,
          totalPrendas: itemCount,
          total: totalValue,
          estado: 'pendiente',
          fecha: Timestamp.now(),
          userId: user?.uid || null,
        });
      });

      Alert.alert('Pedido realizado', `Total: ${formatCurrency(totalValue)}\nPrendas: ${itemCount}`);
      clearCart();
      navigation.navigate('Pedidos');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', error.message || 'No se pudo registrar el pedido.');
    } finally {
      creandoRef.current = false;
      setCreando(false);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.nombre}</Text>
          <Text style={styles.qty}>Precio: {formatCurrency(item.precio)}</Text>
        </View>
        <View style={styles.controls}>
          <View style={styles.quantityRow}>
            <Pressable
              onPress={() => decreaseQty(item.id)}
              style={({ pressed }) => [styles.iconBtn, pressed && { transform: [{ scale: 0.96 }] }]}
              hitSlop={8}
              accessibilityLabel={`Disminuir cantidad de ${item.nombre}`}
              accessibilityRole="button"
            >
              <Feather name="minus" size={18} color="#000" />
            </Pressable>

            <TextInput
              value={String(item.cantidad || 1)}
              onChangeText={(text) => {
                let numeric = text.replace(/[^0-9]/g, '');
                numeric = numeric.replace(/^0+(\d)/, '$1');
                if (numeric === '') {
                  setQuantity(item.id, 0);
                } else {
                  let value = parseInt(numeric, 10);
                  if (value < 0) value = 0;
                  if (value > 999) value = 999;
                  setQuantity(item.id, value);
                }
              }}
              keyboardType="numeric"
              style={styles.qtyInput}
            />

            <Pressable
              onPress={() => increaseQty(item.id)}
              style={({ pressed }) => [styles.iconBtn, pressed && { transform: [{ scale: 0.96 }] }]}
              hitSlop={8}
              accessibilityLabel={`Aumentar cantidad de ${item.nombre}`}
              accessibilityRole="button"
            >
              <Feather name="plus" size={18} color="#000" />
            </Pressable>
          </View>

          <Pressable
            onPress={() => removeFromCart(item.id)}
            style={({ pressed }) => [styles.removeBtn, pressed && { transform: [{ scale: 0.98 }] }]}
            hitSlop={8}
            accessibilityLabel={`Eliminar ${item.nombre}`}
            accessibilityRole="button"
          >
            <Feather name="trash-2" size={14} color="#000" />
          </Pressable>
        </View>
      </View>
    </View>
  );

  const { totalValue: total } = computeCartTotals(cart);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={styles.container}>
        <Text style={styles.header}>Tu Carrito</Text>
        <FlatList
          data={cart}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 24 + (Platform.OS === 'android' ? 12 : 0) }}
          ListEmptyComponent={<Text style={styles.empty}>El carrito está vacío.</Text>}
        />
        {cart.length > 0 && (
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
          </View>
        )}
        <View style={styles.footer}>
          <TouchableOpacity style={[styles.orderButton, (cart.length === 0 || creando) && { opacity: 0.3 }]} onPress={realizarPedido} disabled={cart.length === 0 || creando}>
            <Text style={styles.orderButtonText}>{creando ? 'Creando...' : 'Realizar Pedido'}</Text>
          </TouchableOpacity>
          <Pressable
            style={({ pressed }) => [styles.clearBtn, pressed && { opacity: 0.8 }]}
            onPress={() => clearCart()}
            hitSlop={8}
            accessibilityLabel="Vaciar carrito"
            accessibilityRole="button"
          >
            <Text style={styles.clearBtnText}>Vaciar</Text>
          </Pressable>
        </View>
        <Modal visible={creando} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <LottieView
                source={getAnimation('pending')}
                style={{ width: 120, height: 120 }}
                autoPlay
                loop
              />
              <Text style={styles.modalText}>Creando pedido...</Text>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { fontSize: font(22), fontWeight: '900', color: theme.colors.text, padding: 16 },
  card: { borderWidth: 1, borderColor: '#f0f0f0', borderRadius: 12, padding: 14, marginBottom: 12, marginHorizontal: 16, backgroundColor: '#fff' },
  row: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: font(17), color: theme.colors.text, fontWeight: '800' },
  qty: { fontSize: font(13), color: '#555', marginTop: 6 },
  controls: { alignItems: 'flex-end' },
  quantityRow: { flexDirection: 'row', alignItems: 'center' },
  qtyInput: { width: moderateScale(56), textAlign: 'center', marginHorizontal: 8, borderWidth: 1, borderColor: '#eee', borderRadius: 6, paddingVertical: 6, color: '#000', fontWeight: '600', fontSize: font(14) },
  removeBtn: { marginTop: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#f0f0f0', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 8 },
  empty: { textAlign: 'center', color: '#666', marginTop: 40 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 16, marginBottom: 8, marginTop: 8 },
  totalLabel: { fontSize: font(18), fontWeight: 'bold', color: '#111' },
  totalValue: { fontSize: font(18), fontWeight: 'bold', color: theme.colors.primary },
  footer: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderTopWidth: 0.5, borderTopColor: '#ccc', backgroundColor: '#fff' },
  orderButton: { flex: 1, backgroundColor: theme.colors.primary, paddingVertical: 14, paddingHorizontal: 22, borderRadius: 10, marginRight: 12, alignItems: 'center' },
  orderButtonText: { color: '#fff', fontWeight: '800' },
  clearBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#f0f0f0', paddingVertical: 14, paddingHorizontal: 22, borderRadius: 10 },
  clearBtnText: { color: '#000', fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.18)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: '#fff', padding: 28, borderRadius: 18, alignItems: 'center', elevation: 8 },
  modalText: { marginTop: 12, fontSize: 16, fontWeight: '700', color: '#222' },
  iconBtn: { backgroundColor: 'transparent' }
});

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Modal, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { font } from '../services/layout';
import { collection, getDocs, updateDoc, doc, onSnapshot, deleteDoc, writeBatch, query, where, runTransaction } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import LottieView from 'lottie-react-native';
import { getAnimation } from '../assets/lottie';
import { deriveTotalsFromPedido, formatCurrency } from '../services/orderUtils';
import theme from '../components/Theme';
import { useAuth } from '../components/AuthProvider';

export default function PedidosScreen() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAnim, setShowAnim] = useState(false);
  const [animMsg, setAnimMsg] = useState('');
  const [animName, setAnimName] = useState('canceled');
  const lottieRef = useRef(null);
  const [deletingAll, setDeletingAll] = useState(false);
  const { user } = useAuth();

  // Suscripción en tiempo real a la colección de pedidos
  useEffect(() => {
    const colRef = collection(db, 'pedidos');
    // listen only to user's pedidos
    const q = user ? query(colRef, where('userId', '==', user.uid)) : colRef;
    const unsubscribe = onSnapshot(q, snapshot => {
      const pedidosData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setPedidos(pedidosData);
      setLoading(false);
    }, () => setLoading(false));
    return () => unsubscribe();
  }, [user]);
  const missingTotals = pedidos.some(p => typeof p.total !== 'number');
  const [migrating, setMigrating] = useState(false);
  const migratePedidos = useCallback(async () => {
    if (migrating) return;
    setMigrating(true);
    try {
      const snapshot = await getDocs(collection(db, 'pedidos'));
      const ops = snapshot.docs.map(async d => {
        const data = d.data();
        const derived = deriveTotalsFromPedido(data);
        if (derived) {
          await updateDoc(doc(db, 'pedidos', d.id), derived);
        }
      });
      await Promise.all(ops);
      Alert.alert('Migración completada', 'Pedidos antiguos actualizados.');
    } catch (e) {
      Alert.alert('Error', 'No se pudo migrar todos los pedidos.');
    } finally {
      setMigrating(false);
    }
  }, [migrating]);

  const cancelarPedido = async (pedidoId) => {
    try {
      // Reintegrar stock de productos al cancelar
      await runTransaction(db, async (transaction) => {
        const pedidoRef = doc(db, 'pedidos', pedidoId);
        const pedidoSnap = await transaction.get(pedidoRef);
        if (!pedidoSnap.exists()) throw new Error('Pedido no encontrado');
        const pedido = pedidoSnap.data();
        if (pedido.estado === 'cancelado') return; // ya cancelado
        if (Array.isArray(pedido.productos)) {
          for (const prod of pedido.productos) {
            const prodRef = doc(db, 'productos', prod.id);
            const prodSnap = await transaction.get(prodRef);
            if (!prodSnap.exists()) continue;
            const currentStock = prodSnap.data().stock || 0;
            transaction.update(prodRef, { stock: currentStock + (prod.cantidad || 1) });
          }
        }
        transaction.update(pedidoRef, { estado: 'cancelado' });
      });
      setAnimName('canceled');
      setAnimMsg('¡Pedido cancelado!');
      setShowAnim(true);
      setTimeout(() => {
        setShowAnim(false);
        setAnimMsg('');
      }, 1800);
    } catch (e) {
      setAnimName('canceled');
      setAnimMsg('Error al cancelar');
      setShowAnim(true);
      setTimeout(() => {
        setShowAnim(false);
        setAnimMsg('');
      }, 1800);
    }
  };

  const completarPedido = async (pedidoId) => {
    try {
      // No modificar stock, ya fue descontado al crear el pedido
      await updateDoc(doc(db, 'pedidos', pedidoId), { estado: 'completado' });
      setAnimName('completed');
      setAnimMsg('¡Pedido completado!');
      setShowAnim(true);
      setTimeout(() => {
        setShowAnim(false);
        setAnimMsg('');
      }, 1800);
    } catch (e) {
      setAnimName('completed');
      setAnimMsg('Error al completar');
      setShowAnim(true);
      setTimeout(() => {
        setShowAnim(false);
        setAnimMsg('');
      }, 1800);
    }
  };

  const deletePedido = async (pedidoId) => {
    try {
      await deleteDoc(doc(db, 'pedidos', pedidoId));
    } catch (e) {
      Alert.alert('Error', 'No se pudo borrar el pedido');
    }
  };

  const confirmDeletePedido = (id) => {
    Alert.alert('Borrar pedido', 'Esta acción no se puede deshacer. ¿Borrar?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => deletePedido(id) }
    ]);
  };

  const deleteAllPedidos = async () => {
    if (deletingAll) return;
    setDeletingAll(true);
    try {
      const snap = await getDocs(collection(db, 'pedidos'));
      const batch = writeBatch(db);
      snap.docs.forEach(d => batch.delete(d.ref));
      await batch.commit();
      Alert.alert('Listo', 'Todos los pedidos fueron eliminados');
    } catch (e) {
      Alert.alert('Error', 'No se pudieron eliminar todos');
    } finally {
      setDeletingAll(false);
    }
  };

  const confirmDeleteAll = () => {
    Alert.alert('Eliminar todos', '¿Seguro que deseas borrar TODOS los pedidos?', [
      { text: 'No', style: 'cancel' },
      { text: 'Sí, borrar', style: 'destructive', onPress: deleteAllPedidos }
    ]);
  };

  const confirmAccion = (titulo, mensaje, accion) => {
    Alert.alert(titulo, mensaje, [
      { text: 'No', style: 'cancel' },
      { text: 'Sí', onPress: accion },
    ], { cancelable: true });
  };

  const renderItem = ({ item }) => {
    const totalLine = typeof item.total === 'number' ? `Total: ${formatCurrency(item.total)}  ·  Prendas: ${item.totalPrendas || item.cantidad}` : null;
    return (
      <View style={styles.card}>
        <Text style={styles.estado}>Estado: {item.estado}</Text>
        <Text style={styles.fecha}>Fecha: {item.fecha?.toDate ? item.fecha.toDate().toLocaleString() : ''}</Text>
        <Text style={styles.cantidad}>Productos: {Array.isArray(item.productos) ? item.productos.map(p => `${p.nombre} x${p.cantidad}`).join(', ') : item.productos}</Text>
        {totalLine && <Text style={styles.totalLine}>{totalLine}</Text>}
        {item.estado === 'pendiente' && (
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => confirmAccion('Cancelar pedido', '¿Confirmas que deseas cancelar este pedido?', () => cancelarPedido(item.id))}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.completeBtn} onPress={() => confirmAccion('Completar pedido', '¿Marcar como completado?', () => completarPedido(item.id))}>
              <Text style={styles.completeBtnText}>Completar</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={[styles.actionsRow, { marginTop: 10 }]}> 
          <TouchableOpacity style={styles.deleteBtn} onPress={() => confirmDeletePedido(item.id)}>
            <Text style={styles.deleteBtnText}>Borrar</Text>
          </TouchableOpacity>
        </View>
        {item.estado === 'cancelado' && <Text style={styles.canceladoLabel}>Pedido cancelado</Text>}
        {item.estado === 'completado' && <Text style={styles.completadoLabel}>Pedido completado</Text>}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={pedidos}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === 'android' ? 24 : 40 }}
        ListEmptyComponent={<Text style={styles.empty}>No tienes pedidos aún.</Text>}
      />
      <View style={styles.topActions}>
        {missingTotals && (
          <TouchableOpacity style={styles.migrateBtn} disabled={migrating} onPress={() => migratePedidos()}>
            <Text style={styles.migrateBtnText}>{migrating ? 'Migrando...' : 'Migrar legacy'}</Text>
          </TouchableOpacity>
        )}
        {pedidos.length > 0 && (
          <TouchableOpacity style={[styles.deleteAllBtn, deletingAll && { opacity: 0.5 }]} disabled={deletingAll} onPress={confirmDeleteAll}>
            <Text style={styles.deleteAllText}>{deletingAll ? 'Borrando...' : 'Borrar todos'}</Text>
          </TouchableOpacity>
        )}
      </View>
      <Modal visible={showAnim} transparent animationType="fade">
        <View style={styles.animOverlay}>
          <View style={styles.animBox}>
            <LottieView
              key={animName + animMsg}
              ref={lottieRef}
              source={getAnimation(animName)}
              autoPlay
              loop={false}
              style={{ width: 140, height: 140 }}
            />
            <Text style={styles.animMsg}>{animMsg || 'Pedido cancelado'}</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background },
  card: { borderWidth: 1, borderColor: '#000', borderRadius: 12, padding: 14, marginBottom: 12, backgroundColor: '#fff' },
  estado: { fontSize: font(15), color: '#000', fontWeight: '700' },
  fecha: { fontSize: font(13), color: '#222', marginTop: 6 },
  cantidad: { fontSize: font(13), color: '#222', marginTop: 6 },
  totalLine: { fontSize: font(13), color: '#000', marginTop: 6, fontWeight: '600' },
  empty: { textAlign: 'center', color: '#666', marginTop: 40 },
  actionsRow: { flexDirection: 'row', marginTop: 14, gap: 10 },
  cancelBtn: { flex: 1, backgroundColor: '#ff3b30', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  completeBtn: { flex: 1, backgroundColor: '#0a7d32', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  cancelBtnText: { color: '#fff', fontWeight: '700', fontSize: font(15) },
  completeBtnText: { color: '#fff', fontWeight: '700', fontSize: font(15) },
  canceladoLabel: { marginTop: 14, color: '#ff3b30', fontWeight: '700', fontSize: font(15) },
  completadoLabel: { marginTop: 14, color: '#0a7d32', fontWeight: '700', fontSize: font(15) },
  animOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.18)', justifyContent: 'center', alignItems: 'center' },
  animBox: { backgroundColor: '#fff', borderRadius: 18, padding: 28, alignItems: 'center', elevation: 8 },
  animMsg: { marginTop: 10, fontSize: font(17), fontWeight: '700', color: '#222', textAlign: 'center' },
  migrateBtn: { margin: 16, backgroundColor: theme.colors.primary, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  migrateBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  topActions: { flexDirection: 'row', justifyContent: 'flex-start', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16, paddingTop: 8 },
  deleteAllBtn: { backgroundColor: '#ff3b30', paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10 },
  deleteAllText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  deleteBtn: { flex: 1, backgroundColor: '#222', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  deleteBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});

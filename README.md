# ACTIVIDAD-4 - Gestión de Pedidos (Híbrida)

Este repositorio contiene una aplicación móvil híbrida para gestión de pedidos con Firebase Firestore y autenticación.

## Resumen
- Catálogo de productos
- Carrito de compras (estado local)
- Realizar pedidos guardados en Firestore (cada pedido está ligado al uid del usuario)
- Historial de pedidos (filtrado por usuario)
- Inicio de sesión / Registro con correo (y botones UI para redes sociales)
- Diseño inspirado en Hypee (colores rojos, blancos y negros)

## Requisitos
- Node.js
- Expo CLI
- Cuenta Firebase con Firestore y Auth habilitados

## Estructura recomendada de Firestore
Colecciones:
- `productos` (documentos):
  - `nombre` (string)
  - `descripcion` (string)
  - `precio` (number)
  - `stock` (number)

- `pedidos` (documentos):
  - `productos` (array de objetos { id, nombre, cantidad, precio })
  - `cantidad` (number) // total items
  - `totalPrendas` (number)
  - `total` (number)
  - `estado` (string) // 'pendiente' | 'completado' | 'cancelado'
  - `fecha` (timestamp)
  - `userId` (string) // uid del usuario que creó el pedido

En la consola de Firebase ya deberías ver la colección `productos` (ej. `Camiseta` con `precio: 20`, `stock: 50`).

## Reglas de seguridad básicas (Firestore)
Asegúrate de ajustar estas reglas según tu caso; aquí hay un ejemplo mínimo que obliga a autenticación y limita lectura/escritura de `pedidos` al propietario:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /productos/{productId} {
      allow read: if true; // catlogo público
      allow write: if request.auth != null; // solo autenticados para crear/editar productos
    }

    match /pedidos/{orderId} {
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow read, update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

Esto permite que solo el creador del pedido lea/actualice/borre su propio pedido.

## Social Login (Google / Facebook)
- Este proyecto incluye botones UI para Google y Facebook en `components/SocialButtons.js`.
- Para funcionalidad completa en Expo necesitas configurar `expo-auth-session` o `react-native-fbsdk-next` y luego usar `signInWithCredential` de Firebase Auth con los proveedores `GoogleAuthProvider` / `FacebookAuthProvider`.
- Pasos resumidos para Google (Expo):
  1. Instala `expo-auth-session`.
  2. En Firebase Console, habilita Google sign-in y anota el Client ID.
  3. En tu app Expo, usa `AuthSession` para abrir el flujo OAuth y consigue el `id_token`.
  4. Llama `signInWithCredential(auth, GoogleAuthProvider.credential(id_token))`.

## Ejecución rápida
```bash
npm install
expo start
```

## Notas
- La moneda por defecto se configuró a Bolivianos (BOB) en `services/orderUtils.js`.
- Aún falta integrar los providers sociales (se incluyen stubs y la guía en README para hacerlo rápidamente).

---

Entrega: sube el proyecto a un repositorio Git y añade un video opcional de demostración.

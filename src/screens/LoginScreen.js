import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen({ navigation }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // Base de datos simulada en memoria
  const [usersDB, setUsersDB] = useState({}); 

  const handleAuth = () => {
    // 1. Validación: Campos en blanco
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error de Validación', 'No puedes dejar campos en blanco.');
      return;
    }

    // 2. Validación: Valores negativos o caracteres no permitidos
    if (username.includes('-') || password.includes('-')) {
      Alert.alert('Error de Validación', 'No se permiten valores negativos ni guiones.');
      return;
    }

    if (isLogin) {
      // 3. Validación: Usuario no encontrado
      if (usersDB[username] === undefined) {
        Alert.alert('Acceso Denegado', 'El usuario ingresado no existe. Por favor, regístrate.');
        return;
      }
      
      // 4. Validación: Contraseña incorrecta
      if (usersDB[username] !== password) {
        Alert.alert('Acceso Denegado', 'La contraseña es incorrecta.');
        return;
      }

      // Éxito: Navegamos al panel principal
      navigation.replace('Home', { username });
      
    } else {
      // Validación: Registro duplicado
      if (usersDB[username]) {
        Alert.alert('Error', 'Este nombre de usuario ya está en uso.');
      } else {
        setUsersDB({ ...usersDB, [username]: password });
        Alert.alert('Éxito', 'Usuario creado correctamente. Ahora inicia sesión.');
        setIsLogin(true);
        setPassword('');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <Ionicons name="earth" size={60} color="#0052cc" />
        </View>
        <Text style={styles.title}>{isLogin ? 'Iniciar Sesión' : 'Crear Usuario'}</Text>

        <View style={styles.inputContainer}>
          <Ionicons name="person-outline" size={20} color="#888" style={styles.inputIcon} />
          <TextInput 
            style={styles.input} 
            placeholder="Nombre de usuario" 
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#888" style={styles.inputIcon} />
          <TextInput 
            style={styles.input} 
            placeholder="Contraseña" 
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={styles.mainButton} onPress={handleAuth}>
          <Text style={styles.mainButtonText}>{isLogin ? 'Ingresar' : 'Registrarse'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.switchButton} onPress={() => setIsLogin(!isLogin)}>
          <Text style={styles.switchButtonText}>
            {isLogin ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0052cc', justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#fff', width: '85%', borderRadius: 20, padding: 25, elevation: 5 },
  iconContainer: { alignItems: 'center', marginBottom: 15 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: 25 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F2F2F7', borderRadius: 10, paddingHorizontal: 15, marginBottom: 15, height: 50 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: '#333' },
  mainButton: { backgroundColor: '#0052cc', borderRadius: 10, height: 50, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  mainButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  switchButton: { marginTop: 20, alignItems: 'center' },
  switchButtonText: { color: '#007AFF', fontSize: 14, fontWeight: '500' }
});
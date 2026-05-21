import React, { useState, useEffect } from 'react';
import { 
  View, Text, FlatList, ActivityIndicator, StyleSheet, 
  SafeAreaView, TextInput, TouchableOpacity, Image, Modal, Dimensions, ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCountries } from '../api/countriesApi';

const { width } = Dimensions.get('window');

export default function HomeScreen({ route, navigation }) {
  const username = route.params?.username || 'Invitado';
  
  const [allCountries, setAllCountries] = useState([]);
  const [displayedCountries, setDisplayedCountries] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Controles del Menú Lateral (Hamburguesa)
  const [menuVisible, setMenuVisible] = useState(false);
  const [continents, setContinents] = useState([]);
  const [currentTitle, setCurrentTitle] = useState('Todos los Países');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getCountries();
      const sortedData = data.sort((a, b) => a.name.common.localeCompare(b.name.common));
      
      setAllCountries(sortedData);
      setDisplayedCountries(sortedData); // Mostramos todos al inicio

      // Estructura de continentes
      const groupedData = [
        { id: 'Africa', name: 'África', icon: 'earth', countries: [] },
        { id: 'Antarctic', name: 'Antártida', icon: 'snow', countries: [] },
        { id: 'Asia', name: 'Asia', icon: 'earth', countries: [] },
        { id: 'Europe', name: 'Europa', icon: 'business', countries: [] },
        { id: 'North America', name: 'América del Norte', icon: 'earth', countries: [] },
        { id: 'Oceania', name: 'Oceanía', icon: 'airplane', countries: [] },
        { id: 'South America', name: 'América del Sur', icon: 'earth', countries: [] },
      ];

      // Agrupamos usando el campo region que ahora sí viene en la API
      data.forEach(country => {
        let regionId = country.region;
        if (regionId === 'Americas') {
          regionId = (country.subregion === 'South America') ? 'South America' : 'North America';
        }
        const cont = groupedData.find(c => c.id === regionId);
        if(cont) cont.countries.push(country);
      });

      setContinents(groupedData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearch(text);
    const filtered = allCountries.filter(c => 
      c.name.common.toLowerCase().includes(text.toLowerCase())
    );
    setDisplayedCountries(filtered);
    setCurrentTitle('Resultados');
  };

  const filterByRegion = (regionName, regionCountries) => {
    setDisplayedCountries(regionCountries);
    setCurrentTitle(regionName);
    setMenuVisible(false); // Cierra el menú al seleccionar
    setSearch('');
  };

  const resetFilter = () => {
    setDisplayedCountries(allCountries);
    setCurrentTitle('Todos los Países');
    setMenuVisible(false);
    setSearch('');
  };

  const handleLogout = () => {
    navigation.replace('Login');
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.listItem} 
      onPress={() => navigation.navigate('Detail', { country: item })}
    >
      <Image source={{ uri: item.flags?.png }} style={styles.listFlag} />
      <View style={styles.listInfo}>
        <Text style={styles.listName}>{item.name?.common}</Text>
        <View style={styles.listCapitalRow}>
          <Ionicons name="business" size={12} color="#888" />
          <Text style={styles.listCapital}>
            {item.capital && item.capital[0] ? item.capital[0] : 'Sin capital'}
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator style={styles.center} size="large" color="#0052cc" />;

  return (
    <SafeAreaView style={styles.container}>
      
      {/* Cabecera Principal */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          {/* BOTÓN DE HAMBURGUESA */}
          <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.menuBtn}>
            <Ionicons name="menu" size={32} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.userSection}>
            <Ionicons name="person-circle" size={24} color="#fff" />
            <Text style={styles.welcomeText}>{username}</Text>
          </View>
          
          {/* BOTÓN CERRAR SESIÓN */}
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={26} color="#fff" />
          </TouchableOpacity>
        </View>

        <Text style={styles.headerTitle}>{currentTitle}</Text>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#888" style={{ marginRight: 10 }} />
          <TextInput 
            style={styles.searchInput} 
            placeholder="Buscar país..." 
            value={search} 
            onChangeText={handleSearch} 
          />
        </View>
        <Text style={styles.countText}>{displayedCountries.length} países disponibles</Text>
      </View>

      {/* Lista Principal de Países */}
      <FlatList 
        data={displayedCountries} 
        keyExtractor={(item) => item.name.common} 
        renderItem={renderItem} 
        contentContainerStyle={styles.listContainer} 
        showsVerticalScrollIndicator={false} 
      />

      {/* MENÚ LATERAL (Se activa con las 3 rayas) */}
      <Modal visible={menuVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          {/* Zona oscura para cerrar al tocar fuera */}
          <TouchableOpacity style={styles.modalCloseArea} onPress={() => setMenuVisible(false)} />
          
          <View style={styles.sidebar}>
            <View style={styles.sidebarHeader}>
              <Ionicons name="earth" size={40} color="#0052cc" />
              <Text style={styles.sidebarTitle}>Explorar</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity style={styles.sidebarItem} onPress={resetFilter}>
                <Ionicons name="list" size={24} color="#333" style={styles.sidebarIcon} />
                <Text style={styles.sidebarItemText}>Todos los Países</Text>
                <View style={styles.badge}><Text style={styles.badgeText}>{allCountries.length}</Text></View>
              </TouchableOpacity>

              <Text style={styles.sidebarSubtitle}>CONTINENTES</Text>

              {continents.map((cont) => (
                <TouchableOpacity 
                  key={cont.id} 
                  style={styles.sidebarItem} 
                  onPress={() => filterByRegion(cont.name, cont.countries)}
                >
                  <Ionicons name={cont.icon} size={24} color="#0052cc" style={styles.sidebarIcon} />
                  <Text style={styles.sidebarItemText}>{cont.name}</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{cont.countries.length}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: '#0052cc', padding: 20, paddingTop: 40, borderBottomLeftRadius: 25, borderBottomRightRadius: 25 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  menuBtn: { padding: 5, marginLeft: -5 },
  userSection: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  welcomeText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  logoutBtn: { padding: 5 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#fff', marginBottom: 15 },
  searchContainer: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 15, alignItems: 'center', height: 45 },
  searchInput: { flex: 1, fontSize: 16 },
  countText: { color: 'rgba(255,255,255,0.8)', marginTop: 10, fontSize: 14 },
  listContainer: { padding: 15 },
  listItem: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 10, alignItems: 'center', elevation: 2 },
  listFlag: { width: 50, height: 35, borderRadius: 5, marginRight: 15 },
  listInfo: { flex: 1 },
  listName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  listCapitalRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  listCapital: { fontSize: 13, color: '#888', marginLeft: 4 },
  
  /* ESTILOS DEL MENÚ LATERAL (DRAWER SIMULADO) */
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', flexDirection: 'row' },
  modalCloseArea: { flex: 1 },
  sidebar: { width: width * 0.75, backgroundColor: '#fff', height: '100%', padding: 20, paddingTop: 50 },
  sidebarHeader: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: '#eee', paddingBottom: 20, marginBottom: 20 },
  sidebarTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginLeft: 15 },
  sidebarSubtitle: { fontSize: 12, fontWeight: 'bold', color: '#888', marginTop: 15, marginBottom: 10, marginLeft: 5 },
  sidebarItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderColor: '#f9f9f9' },
  sidebarIcon: { marginRight: 15, width: 25, textAlign: 'center' },
  sidebarItemText: { flex: 1, fontSize: 16, color: '#333', fontWeight: '500' },
  badge: { backgroundColor: '#0052cc', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' }
});
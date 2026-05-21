import React, { useState } from 'react';
import { 
  View, Text, FlatList, StyleSheet, SafeAreaView, 
  TextInput, TouchableOpacity, Image 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function RegionScreen({ route, navigation }) {
  const { regionName, countries } = route.params;
  const [search, setSearch] = useState('');
  const [filteredCountries, setFilteredCountries] = useState(countries);

  const handleSearch = (text) => {
    setSearch(text);
    const filtered = countries.filter(c => 
      c.name.common.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredCountries(filtered);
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{regionName}</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#888" style={{ marginRight: 10 }} />
          <TextInput 
            style={styles.searchInput} 
            placeholder="Buscar país..." 
            value={search} 
            onChangeText={handleSearch} 
          />
        </View>
      </View>
      <FlatList 
        data={filteredCountries} 
        keyExtractor={(item) => item.name.common} 
        renderItem={renderItem} 
        contentContainerStyle={styles.listContainer} 
        showsVerticalScrollIndicator={false} 
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  header: { backgroundColor: '#0052cc', padding: 20, paddingTop: 40, borderBottomLeftRadius: 25, borderBottomRightRadius: 25 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  searchContainer: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 15, alignItems: 'center', height: 45 },
  searchInput: { flex: 1, fontSize: 16 },
  listContainer: { padding: 15 },
  listItem: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 10, alignItems: 'center', elevation: 2 },
  listFlag: { width: 50, height: 35, borderRadius: 5, marginRight: 15 },
  listInfo: { flex: 1 },
  listName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  listCapitalRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  listCapital: { fontSize: 13, color: '#888', marginLeft: 4 },
});
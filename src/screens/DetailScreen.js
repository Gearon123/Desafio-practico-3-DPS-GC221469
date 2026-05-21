import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ActivityIndicator, ScrollView, 
  TouchableOpacity, Image, Linking 
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { getWeatherByCoordinates } from '../api/weatherApi';

export default function DetailScreen({ route, navigation }) {
  const { country } = route.params;
  const [weather, setWeather] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(true);

  const capitalCoords = country.capitalInfo?.latlng;
  const hasCoords = capitalCoords && capitalCoords.length === 2;

  useEffect(() => {
    if (hasCoords) {
      fetchWeather(capitalCoords[0], capitalCoords[1]);
    } else {
      setLoadingWeather(false);
    }
  }, []);

  const fetchWeather = async (lat, lon) => {
    try {
      const data = await getWeatherByCoordinates(lat, lon);
      setWeather(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingWeather(false);
    }
  };

  const getCurrency = () => {
    if (country.currencies) {
      const keys = Object.keys(country.currencies);
      if (keys.length > 0) return `${country.currencies[keys[0]].name} (${country.currencies[keys[0]].symbol})`;
    }
    return 'N/A';
  };

  const getLanguages = () => country.languages ? Object.values(country.languages).join('\n') : 'N/A';

  const openExternalMap = () => {
    if (hasCoords) {
      const url = `http://maps.google.com/maps?q=${capitalCoords[0]},${capitalCoords[1]}`;
      Linking.openURL(url);
    }
  };

  return (
    <ScrollView style={styles.container} bounces={false}>
      <View style={styles.headerBlueSection}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Home</Text>
        </TouchableOpacity>
        
        <Image source={{ uri: country.flags?.png }} style={styles.mainFlag} />
        <Text style={styles.countryName}>{country.name?.common}</Text>
        
        <View style={styles.capitalBadge}>
          <Ionicons name="business" size={16} color="#fff" />
          <Text style={styles.capitalBadgeText}>
            Capital: {country.capital ? country.capital[0] : 'N/A'}
          </Text>
        </View>
      </View>

      <View style={styles.contentContainer}>
        {/* MAPA */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="location" size={20} color="#E53935" />
            <Text style={styles.cardTitle}>Ubicación de la Capital</Text>
          </View>
          <View style={styles.mapWrapper}>
            {hasCoords ? (
              <MapView 
                style={StyleSheet.absoluteFillObject} 
                initialRegion={{ 
                  latitude: capitalCoords[0], longitude: capitalCoords[1], 
                  latitudeDelta: 2.5, longitudeDelta: 2.5 
                }}
              >
                <Marker coordinate={{ latitude: capitalCoords[0], longitude: capitalCoords[1] }} title="Capital" />
              </MapView>
            ) : (
              <Text style={styles.noDataText}>Coordenadas no disponibles.</Text>
            )}
          </View>
          {hasCoords && (
            <TouchableOpacity style={styles.mapButton} onPress={openExternalMap}>
              <Ionicons name="map" size={18} color="#007AFF" />
              <Text style={styles.mapButtonText}>Ver en el mapa</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* INFORMACIÓN */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="information-circle" size={20} color="#007AFF" />
            <Text style={styles.cardTitle}>Información General</Text>
          </View>
          <View style={styles.infoItem}>
            <View style={styles.iconCircle}>
              <FontAwesome5 name="money-bag" size={16} color="#D4AF37" />
            </View>
            <View>
              <Text style={styles.infoLabel}>MONEDA</Text>
              <Text style={styles.infoValue}>{getCurrency()}</Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <View style={styles.iconCircle}>
              <Ionicons name="chatbubbles" size={18} color="#007AFF" />
            </View>
            <View>
              <Text style={styles.infoLabel}>IDIOMAS</Text>
              <Text style={styles.infoValue}>{getLanguages()}</Text>
            </View>
          </View>
        </View>

        {/* CLIMA IDÉNTICO A LA TERCERA IMAGEN */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="partly-sunny" size={20} color="#F39C12" />
            <Text style={styles.cardTitle}>
              Clima Actual — {country.capital ? country.capital[0] : ''}
            </Text>
          </View>

          {loadingWeather ? (
            <ActivityIndicator size="large" color="#007AFF" style={{ padding: 20 }} />
          ) : weather ? (
            <>
              {/* Sección Principal del Clima */}
              <View style={styles.weatherMain}>
                <Ionicons name="rainy" size={50} color="#4FC3F7" />
                <View style={styles.weatherTempBox}>
                  <Text style={styles.weatherTemp}>{Math.round(weather.main?.temp)}°C</Text>
                  <Text style={styles.weatherDesc}>{weather.weather?.[0]?.description || 'N/A'}</Text>
                </View>
              </View>

              {/* Fila de Indicadores Secundarios */}
              <View style={styles.weatherStatsRow}>
                <View style={styles.weatherStat}>
                  <Ionicons name="thermometer" size={18} color="#EF5350" />
                  <Text style={styles.statLabel}>SENSACIÓN</Text>
                  <Text style={styles.statValue}>{Math.round(weather.main?.feels_like)}°C</Text>
                </View>
                <View style={styles.weatherStat}>
                  <Ionicons name="water" size={18} color="#29B6F6" />
                  <Text style={styles.statLabel}>HUMEDAD</Text>
                  <Text style={styles.statValue}>{weather.main?.humidity}%</Text>
                </View>
                <View style={styles.weatherStat}>
                  <Ionicons name="leaf" size={18} color="#78909C" />
                  <Text style={styles.statLabel}>VIENTO</Text>
                  <Text style={styles.statValue}>{weather.wind?.speed} m/s</Text>
                </View>
              </View>
            </>
          ) : (
            <Text style={styles.noDataText}>Clima no disponible en este momento.</Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  headerBlueSection: { backgroundColor: '#0052cc', paddingTop: 50, paddingBottom: 40, alignItems: 'center', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  backButton: { position: 'absolute', top: 50, left: 20, flexDirection: 'row', alignItems: 'center', zIndex: 10 },
  mainFlag: { width: 110, height: 70, borderRadius: 8, marginBottom: 15, marginTop: 15 },
  countryName: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 15, textAlign: 'center' },
  capitalBadge: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, alignItems: 'center' },
  capitalBadgeText: { color: '#fff', marginLeft: 8, fontWeight: '600' },
  contentContainer: { padding: 15, marginTop: -20 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginLeft: 8 },
  mapWrapper: { height: 180, borderRadius: 15, overflow: 'hidden', backgroundColor: '#EAEAEA', justifyContent: 'center', marginBottom: 10 },
  mapButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingTop: 10, borderTopWidth: 1, borderColor: '#F2F2F7' },
  mapButtonText: { color: '#007AFF', fontSize: 14, fontWeight: '600', marginLeft: 6 },
  infoItem: { flexDirection: 'row', alignItems: 'flex-start', marginVertical: 8 },
  iconCircle: { width: 30, alignItems: 'center', marginRight: 10, marginTop: 2 },
  infoLabel: { fontSize: 10, color: '#888', fontWeight: 'bold', marginBottom: 2 },
  infoValue: { fontSize: 14, color: '#333', fontWeight: '500' },
  weatherMain: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  weatherTempBox: { marginLeft: 15 },
  weatherTemp: { fontSize: 36, fontWeight: 'bold', color: '#007AFF' },
  weatherDesc: { fontSize: 14, color: '#888', textTransform: 'capitalize' },
  weatherStatsRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderColor: '#F2F2F7', paddingTop: 15 },
  weatherStat: { alignItems: 'center', flex: 1 },
  statLabel: { fontSize: 10, color: '#888', fontWeight: 'bold', marginTop: 5, marginBottom: 2 },
  statValue: { fontSize: 14, fontWeight: '600', color: '#333' },
  noDataText: { textAlign: 'center', color: '#888', fontStyle: 'italic', padding: 20 }
});
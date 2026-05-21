import axios from 'axios';

export const getWeatherByCoordinates = async (lat, lon) => {
  try {
    // RESPALDO DE EMERGENCIA: Si el .env falla (muy común en Expo Go), el sistema usará la llave que pongas aquí a la derecha.
    const API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY || 'PON_TU_LLAVE_AQUI';

    if (!API_KEY || API_KEY === 'PON_TU_LLAVE_AQUI') {
      throw new Error("Falta la API Key del clima");
    }

    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    return response.data;
  } catch (error) {
    console.log("Error en el clima:", error.message);
    throw new Error('Error al obtener el clima');
  }
};
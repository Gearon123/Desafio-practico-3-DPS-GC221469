import axios from 'axios';

export const getCountries = async () => {
  try {
    // Hemos agregado region y subregion a los fields para que el filtro funcione
    const response = await axios.get(
      'https://restcountries.com/v3.1/all?fields=name,flags,capital,capitalInfo,currencies,languages,region,subregion'
    );
    return response.data;
  } catch (error) {
    throw new Error('Error al obtener los datos de los países.');
  }
};
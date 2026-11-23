
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Image,
} from 'react-native';

export default function App() {
  const [pokemon, setPokemon] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPokemon();
  }, []);

  const fetchPokemon = async () => {
    try {
      setError('');
      setLoading(true);

      // Fetch the first 20 Pokémon
      const response = await fetch(
        'https://pokeapi.co/api/v2/pokemon?limit=20'
      );

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = await response.json();

      // Fetch the individual details of each Pokémon
      const pokemonDetails = await Promise.all(
        data.results.map(async (item) => {
          const detailResponse = await fetch(item.url);

          if (!detailResponse.ok) {
            throw new Error('Failed to fetch Pokémon details.');
          }

          return await detailResponse.json();
        })
      );

      setPokemon(pokemonDetails);
    } catch (err) {
      setError(
        'Unable to load Pokémon. Please check your internet connection and try again.'
      );
      console.error('API fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.status}>Loading Pokémon...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Pokémon Collection</Text>
      <Text style={styles.subtitle}>
        Explore the first 20 Pokémon from PokéAPI
      </Text>

      <FlatList
        data={pokemon}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image
              source={{
                uri:
                  item.sprites.other?.['official-artwork']?.front_default ||
                  item.sprites.front_default,
              }}
              style={styles.image}
              resizeMode="contain"
            />

            <View style={styles.info}>
              <Text style={styles.pokemonNumber}>
                POKÉMON #{item.id}
              </Text>

              <Text style={styles.title}>
                {item.name}
              </Text>

              <Text style={styles.body}>
                Type: {item.types
                  .map((type) => type.type.name)
                  .join(', ')}
              </Text>

              <Text style={styles.body}>
                Height: {item.height / 10} m
              </Text>

              <Text style={styles.body}>
                Weight: {item.weight / 10} kg
              </Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingTop: 24,
  },
  center: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#172554',
    marginHorizontal: 20,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginHorizontal: 20,
    marginTop: 6,
    marginBottom: 16,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
  },
  image: {
    width: 110,
    height: 110,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  pokemonNumber: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  title: {
    color: '#111827',
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'capitalize',
    marginBottom: 8,
  },
  body: {
    color: '#4B5563',
    fontSize: 13,
    marginBottom: 4,
  },
  status: {
    marginTop: 12,
    color: '#374151',
    fontSize: 16,
  },
  error: {
    color: '#B91C1C',
    fontSize: 15,
    textAlign: 'center',
  },
});

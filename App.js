import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  TextInput, // Ajout pour le défi API POST
  Button, // Pour les boutons de filtrage et suppression
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@my_favorites_ids';

export default function App() {
  // --- ÉTATS (STATE) ---
  const [users, setUsers] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false); // Défi Filtrage
  const [newUserName, setNewUserName] = useState(''); // Défi API POST
  const [newUserEmail, setNewUserEmail] = useState(''); // Défi API POST

  // --- CYCLE DE VIE ---
  useEffect(() => {
    loadData();
  }, []);

  // --- LOGIQUE MÉTIER ---
  const loadData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('https://jsonplaceholder.typicode.com/users');
      setUsers(response.data);
      const storedFavs = await AsyncStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs));
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = async (userId) => {
    try {
      let newFavorites;
      if (favorites.includes(userId)) {
        newFavorites = favorites.filter(id => id !== userId);
      } else {
        newFavorites = [...favorites, userId];
      }
      setFavorites(newFavorites);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Erreur de sauvegarde', error);
    }
  };

  // Défi 1 : Filtrage des favoris
  const filteredUsers = showOnlyFavorites
    ? users.filter(user => favorites.includes(user.id))
    : users;

  // Défi 2 : Effacer tout (Storage + State)
  const clearAllData = async () => {
    try {
      await AsyncStorage.removeItem(FAVORITES_KEY);
      setFavorites([]);
      Alert.alert('Succès', 'Tous les favoris ont été effacés.');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d’effacer les données');
      console.error(error);
    }
  };

  // Défi 3 : Ajouter un utilisateur via API POST
  const addNewUser = async () => {
    if (!newUserName.trim() || !newUserEmail.trim()) {
      Alert.alert('Champs vides', 'Veuillez remplir le nom et l’email.');
      return;
    }

    const newUser = {
      name: newUserName,
      email: newUserEmail,
      id: users.length + 1, // ID temporaire (sera remplacé par la réponse API)
    };

    try {
      const response = await axios.post('https://jsonplaceholder.typicode.com/users', newUser);
      // L'API renvoie un objet avec un ID unique (généré par le serveur)
      const userFromAPI = { ...newUser, id: response.data.id };
      setUsers(prev => [userFromAPI, ...prev]); // Ajout en tête de liste
      Alert.alert('Succès', `Utilisateur "${newUserName}" ajouté (ID: ${userFromAPI.id})`);
      setNewUserName('');
      setNewUserEmail('');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d’ajouter l’utilisateur');
      console.error(error);
    }
  };

  // --- RENDU GRAPHIQUE ---
  const renderItem = ({ item }) => {
    const isFav = favorites.includes(item.id);
    return (
      <View style={styles.card}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>
        <TouchableOpacity
          onPress={() => toggleFavorite(item.id)}
          style={[styles.favButton, isFav ? styles.favActive : styles.favInactive]}
        >
          <Text style={styles.favText}>{isFav ? '★' : '☆'}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Mon Répertoire API</Text>

      {/* Défi 3 : Formulaire d'ajout d'utilisateur */}
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Nom"
          value={newUserName}
          onChangeText={setNewUserName}
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={newUserEmail}
          onChangeText={setNewUserEmail}
          keyboardType="email-address"
        />
        <Button title="Ajouter un utilisateur" onPress={addNewUser} />
      </View>

      {/* Défi 1 & 2 : Boutons de filtrage et effacer */}
      <View style={styles.buttonsRow}>
        <Button
          title={showOnlyFavorites ? 'Afficher tous' : 'Afficher seulement les favoris'}
          onPress={() => setShowOnlyFavorites(!showOnlyFavorites)}
        />
        <Button title="Effacer tout" onPress={clearAllData} color="#ff4444" />
      </View>

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text>Chargement des contacts...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {showOnlyFavorites ? 'Aucun favori pour le moment.' : 'Aucun utilisateur.'}
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 40,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  form: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  email: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  favButton: {
    padding: 10,
    borderRadius: 20,
  },
  favActive: {
    backgroundColor: '#fff3cd',
  },
  favInactive: {
    backgroundColor: '#f0f0f0',
  },
  favText: {
    fontSize: 24,
    color: '#f1c40f',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#888',
  },
});
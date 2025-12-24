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
  TextInput,
  RefreshControl,
  Platform,
  ScrollView,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const FAVORITES_KEY = '@my_favorites_ids';

export default function HomeScreen() {
  const [users, setUsers] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');

  // Charger les données au démarrage
  useEffect(() => {
    loadData();
  }, []);

  // Fonction pour charger les données (API + Storage)
  const loadData = async () => {
    try {
      // 1. Charger les utilisateurs depuis l'API
      const response = await axios.get('https://jsonplaceholder.typicode.com/users');
      setUsers(response.data);
      
      // 2. Charger les favoris depuis AsyncStorage
      const storedFavs = await AsyncStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs));
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données depuis le serveur');
      console.error(error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Pull-to-refresh
  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Ajouter/retirer des favoris
  const toggleFavorite = async (userId: number) => {
    try {
      let newFavorites;
      if (favorites.includes(userId)) {
        // Retirer des favoris
        newFavorites = favorites.filter(id => id !== userId);
      } else {
        // Ajouter aux favoris
        newFavorites = [...favorites, userId];
      }
      
      // Mettre à jour le state local
      setFavorites(newFavorites);
      
      // Sauvegarder dans AsyncStorage
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sauvegarder le favori');
      console.error(error);
    }
  };

  // Filtrer les utilisateurs (tous ou seulement favoris)
  const filteredUsers = showOnlyFavorites
    ? users.filter(user => favorites.includes(user.id))
    : users;

  // Effacer tous les favoris
  const clearAllFavorites = async () => {
    Alert.alert(
      'Confirmation',
      'Êtes-vous sûr de vouloir effacer tous les favoris ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Effacer',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(FAVORITES_KEY);
              setFavorites([]);
              Alert.alert('Succès', 'Tous les favoris ont été effacés.');
            } catch (error) {
              Alert.alert('Erreur', 'Impossible d\'effacer les données');
            }
          },
        },
      ]
    );
  };

  // Ajouter un nouvel utilisateur (simulation POST)
  const addNewUser = async () => {
    if (!newUserName.trim() || !newUserEmail.trim()) {
      Alert.alert('Champs vides', 'Veuillez remplir le nom et l\'email.');
      return;
    }

    // Créer un nouvel utilisateur avec un ID temporaire
    const newUser = {
      name: newUserName,
      email: newUserEmail,
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      company: { name: 'Nouvelle entreprise' }
    };

    try {
      // Simulation d'un appel API POST
      const response = await axios.post('https://jsonplaceholder.typicode.com/users', newUser);
      
      // L'API renvoie un ID unique
      const userFromAPI = { 
        ...newUser, 
        id: response.data.id || newUser.id 
      };
      
      // Ajouter en tête de liste
      setUsers(prev => [userFromAPI, ...prev]);
      
      Alert.alert(
        'Succès', 
        `Utilisateur "${newUserName}" ajouté avec succès !\nID: ${userFromAPI.id}`
      );
      
      // Réinitialiser les champs
      setNewUserName('');
      setNewUserEmail('');
      
    } catch (error) {
      // En cas d'erreur, ajouter localement pour la démonstration
      setUsers(prev => [newUser, ...prev]);
      Alert.alert(
        'Ajout simulé', 
        `Utilisateur "${newUserName}" ajouté localement (mode démo).`
      );
      setNewUserName('');
      setNewUserEmail('');
    }
  };

  // Rendu d'un élément de la liste
  const renderUserItem = ({ item }: { item: any }) => {
    const isFav = favorites.includes(item.id);
    return (
      <View style={styles.userCard}>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <Text style={styles.userCompany}>
            {item.company?.name || 'Entreprise non spécifiée'}
          </Text>
        </View>
        
        <TouchableOpacity
          onPress={() => toggleFavorite(item.id)}
          style={[styles.favoriteButton, isFav && styles.favoriteButtonActive]}
        >
          <Ionicons 
            name={isFav ? 'star' : 'star-outline'} 
            size={28} 
            color={isFav ? '#FFD700' : '#C7C7CC'} 
          />
        </TouchableOpacity>
      </View>
    );
  };

  // Écran de chargement
  if (isLoading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Chargement des contacts...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Section d'ajout d'utilisateur */}
      <View style={styles.addUserSection}>
        <Text style={styles.sectionTitle}>Ajouter un nouvel utilisateur</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Nom complet"
          placeholderTextColor="#8E8E93"
          value={newUserName}
          onChangeText={setNewUserName}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Adresse email"
          placeholderTextColor="#8E8E93"
          value={newUserEmail}
          onChangeText={setNewUserEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        
        <TouchableOpacity style={styles.addButton} onPress={addNewUser}>
          <Ionicons name="person-add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Ajouter l'utilisateur</Text>
        </TouchableOpacity>
      </View>

      {/* Section de contrôle (filtres) */}
      <View style={styles.controlsSection}>
        <TouchableOpacity
          style={[styles.filterButton, showOnlyFavorites && styles.filterButtonActive]}
          onPress={() => setShowOnlyFavorites(!showOnlyFavorites)}
        >
          <Ionicons 
            name={showOnlyFavorites ? 'filter' : 'filter-outline'} 
            size={18} 
            color={showOnlyFavorites ? '#FFFFFF' : '#007AFF'} 
          />
          <Text style={[
            styles.filterButtonText,
            showOnlyFavorites && styles.filterButtonTextActive
          ]}>
            {showOnlyFavorites ? 'Favoris seulement' : 'Tous les utilisateurs'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.clearButton} 
          onPress={clearAllFavorites}
        >
          <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
          <Text style={styles.clearButtonText}>Effacer les favoris</Text>
        </TouchableOpacity>
      </View>

      {/* Statistiques */}
      <View style={styles.statsSection}>
        <Text style={styles.statsTitle}>
          {filteredUsers.length} utilisateur{filteredUsers.length !== 1 ? 's' : ''} 
          {showOnlyFavorites ? ' favoris' : ''}
        </Text>
        <Text style={styles.statsSubtitle}>
          {favorites.length} favori{favorites.length !== 1 ? 's' : ''} au total
        </Text>
      </View>

      {/* Liste des utilisateurs */}
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderUserItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#007AFF']}
            tintColor="#007AFF"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyListContainer}>
            <Ionicons name="people-outline" size={64} color="#C7C7CC" />
            <Text style={styles.emptyListTitle}>
              {showOnlyFavorites ? 'Aucun favori' : 'Aucun utilisateur'}
            </Text>
            <Text style={styles.emptyListText}>
              {showOnlyFavorites
                ? 'Ajoutez des utilisateurs en favoris pour les voir ici'
                : 'Commencez par ajouter un nouvel utilisateur'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Conteneurs principaux
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },

  // Section d'ajout d'utilisateur
  addUserSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1D1D1F',
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#1D1D1F',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  addButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 10,
    marginTop: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },

  // Section de contrôle
  controlsSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    color: '#007AFF',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 6,
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#FF3B30',
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 6,
  },

  // Section statistiques
  statsSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1D1D1F',
  },
  statsSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 4,
  },

  // Liste
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === 'ios' ? 100 : 80,
  },

  // Carte utilisateur
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1D1D1F',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 15,
    color: '#007AFF',
    marginBottom: 4,
  },
  userCompany: {
    fontSize: 14,
    color: '#8E8E93',
  },
  favoriteButton: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
  },
  favoriteButtonActive: {
    backgroundColor: '#FFF9E6',
  },

  // Liste vide
  emptyListContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyListTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyListText: {
    fontSize: 16,
    color: '#C7C7CC',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
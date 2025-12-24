import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ExploreScreen() {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Ionicons name="compass" size={64} color="#007AFF" />
        <Text style={styles.title}>Explorer les fonctionnalités</Text>
        <Text style={styles.subtitle}>
          Découvrez toutes les capacités de cette application
        </Text>
      </View>

      <View style={styles.featuresContainer}>
        <View style={styles.featureCard}>
          <View style={[styles.featureIcon, { backgroundColor: '#34C75920' }]}>
            <Ionicons name="people" size={32} color="#34C759" />
          </View>
          <Text style={styles.featureTitle}>Gestion des contacts</Text>
          <Text style={styles.featureDescription}>
            Consultez votre liste de contacts utilisateurs récupérés depuis une API externe
          </Text>
        </View>

        <View style={styles.featureCard}>
          <View style={[styles.featureIcon, { backgroundColor: '#FF950020' }]}>
            <Ionicons name="star" size={32} color="#FF9500" />
          </View>
          <Text style={styles.featureTitle}>Favoris persistants</Text>
          <Text style={styles.featureDescription}>
            Marquez vos contacts préférés, ils seront sauvegardés localement sur votre appareil
          </Text>
        </View>

        <View style={styles.featureCard}>
          <View style={[styles.featureIcon, { backgroundColor: '#5856D620' }]}>
            <Ionicons name="add-circle" size={32} color="#5856D6" />
          </View>
          <Text style={styles.featureTitle}>Ajout dynamique</Text>
          <Text style={styles.featureDescription}>
            Ajoutez de nouveaux utilisateurs qui s'intègrent immédiatement à votre liste
          </Text>
        </View>

        <View style={styles.featureCard}>
          <View style={[styles.featureIcon, { backgroundColor: '#FF3B3020' }]}>
            <Ionicons name="filter" size={32} color="#FF3B30" />
          </View>
          <Text style={styles.featureTitle}>Filtrage intelligent</Text>
          <Text style={styles.featureDescription}>
            Filtrez votre liste pour afficher uniquement vos contacts favoris en un clic
          </Text>
        </View>
      </View>

      <View style={styles.aboutContainer}>
        <Text style={styles.aboutTitle}>Technologies utilisées</Text>
        <View style={styles.techList}>
          <View style={styles.techItem}>
            <Ionicons name="logo-react" size={24} color="#61DAFB" />
            <Text style={styles.techText}>React Native & Expo</Text>
          </View>
          <View style={styles.techItem}>
            <Ionicons name="swap-horizontal" size={24} color="#007AFF" />
            <Text style={styles.techText}>Expo Router</Text>
          </View>
          <View style={styles.techItem}>
            <Ionicons name="cloud-download" size={24} color="#34C759" />
            <Text style={styles.techText}>Axios pour les APIs</Text>
          </View>
          <View style={styles.techItem}>
            <Ionicons name="save" size={24} color="#FF9500" />
            <Text style={styles.techText}>AsyncStorage</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Application développée avec ❤️ pour démontrer les capacités de React Native
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1D1D1F',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
  },
  featuresContainer: {
    paddingHorizontal: 20,
    gap: 16,
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  featureIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1D1D1F',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 16,
    color: '#8E8E93',
    lineHeight: 24,
  },
  aboutContainer: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 24,
    borderRadius: 16,
    marginTop: 20,
  },
  aboutTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1D1D1F',
    marginBottom: 16,
  },
  techList: {
    gap: 12,
  },
  techItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  techText: {
    fontSize: 16,
    color: '#1D1D1F',
    marginLeft: 12,
  },
  footer: {
    padding: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
});

import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';

import * as Location from 'expo-location';

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@focusflow_saved_location';

export default function App() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [message, setMessage] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Load previously saved location when app opens
  useEffect(() => {
    loadSavedLocation();
  }, []);

  const loadSavedLocation = async () => {
    try {
      const savedData = await AsyncStorage.getItem(STORAGE_KEY);

      if (savedData !== null) {
        setLocation(JSON.parse(savedData));
        setMessage('Your previous location was restored.');
      }
    } catch (error) {
      setMessage('Could not load saved location.');
    } finally {
      setRestoring(false);
    }
  };

  // Get device location and save it locally
  const getCurrentLocation = async () => {
    setLoading(true);
    setMessage('');
    setPermissionDenied(false);

    try {
      // Check whether location services are enabled
      const servicesEnabled =
        await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        setMessage(
          'Location services are turned off. Please enable GPS in your phone settings.'
        );
        return;
      }

      // Request location permission
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setPermissionDenied(true);
        setMessage(
          'Location permission was denied. Please allow location access to use this feature.'
        );
        return;
      }

      // Get current GPS coordinates
      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      const locationData = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        savedAt: new Date().toISOString(),
      };

      // Update screen
      setLocation(locationData);

      // Save data permanently on device
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(locationData)
      );

      setMessage('Location successfully saved on your device!');

    } catch (error) {
      setMessage(
        'Unable to get or save location. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete saved location
  const clearLocation = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);

      setLocation(null);
      setMessage('Saved location cleared successfully.');
      setPermissionDenied(false);

    } catch (error) {
      setMessage('Unable to clear saved location.');
    }
  };

  const formatDate = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleString();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.content}>

        <Text style={styles.logo}>FocusFlow</Text>

        <Text style={styles.heading}>
          Device Features
        </Text>

        <Text style={styles.subtitle}>
          Task 03 - Location & Local Storage
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            📍 Current Device Location
          </Text>

          <Text style={styles.description}>
            Use your phone GPS to get your current
            location and save it locally.
          </Text>

          <TouchableOpacity
            style={[
              styles.button,
              loading && styles.disabledButton
            ]}
            onPress={getCurrentLocation}
            disabled={loading || restoring}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Get My Location
              </Text>
            )}
          </TouchableOpacity>

          {permissionDenied && (
            <View style={styles.warningBox}>
              <Text style={styles.warningTitle}>
                Permission Required
              </Text>

              <Text style={styles.warningText}>
                Location access was refused. You can
                enable it in your phone's app settings
                and try again.
              </Text>
            </View>
          )}

          {message !== '' && (
            <Text style={styles.message}>
              {message}
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            💾 Saved Location
          </Text>

          {restoring ? (
            <ActivityIndicator color="#8B83FF" />
          ) : location ? (
            <>
              <View style={styles.infoBox}>
                <Text style={styles.label}>
                  Latitude
                </Text>

                <Text style={styles.value}>
                  {location.latitude.toFixed(6)}
                </Text>

                <Text style={styles.label}>
                  Longitude
                </Text>

                <Text style={styles.value}>
                  {location.longitude.toFixed(6)}
                </Text>

                <Text style={styles.label}>
                  Saved At
                </Text>

                <Text style={styles.date}>
                  {formatDate(location.savedAt)}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.clearButton}
                onPress={clearLocation}
              >
                <Text style={styles.buttonText}>
                  Clear Saved Location
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.emptyText}>
              No location saved yet. Tap the button
              above to get and save your location.
            </Text>
          )}
        </View>

        <Text style={styles.footer}>
          Built with React Native, Expo Location
          and AsyncStorage.
        </Text>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101323',
  },

  content: {
    padding: 22,
    paddingTop: 45,
    paddingBottom: 40,
  },

  logo: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#9188FF',
    marginBottom: 18,
  },

  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  subtitle: {
    fontSize: 14,
    color: '#A5A9C2',
    marginTop: 8,
    marginBottom: 25,
  },

  card: {
    backgroundColor: '#1B2039',
    padding: 20,
    borderRadius: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#303654',
  },

  cardTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },

  description: {
    fontSize: 14,
    color: '#B9BDD2',
    lineHeight: 22,
    marginBottom: 20,
  },

  button: {
    backgroundColor: '#7668F5',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  message: {
    color: '#B8B3FF',
    marginTop: 16,
    fontSize: 13,
    lineHeight: 20,
  },

  warningBox: {
    backgroundColor: '#392A31',
    padding: 13,
    borderRadius: 10,
    marginTop: 15,
  },

  warningTitle: {
    color: '#FFB5B5',
    fontWeight: 'bold',
    marginBottom: 6,
  },

  warningText: {
    color: '#F0D4D4',
    lineHeight: 20,
    fontSize: 13,
  },

  infoBox: {
    backgroundColor: '#252B49',
    padding: 15,
    borderRadius: 12,
    marginTop: 5,
  },

  label: {
    color: '#9B9FBA',
    fontSize: 13,
    marginTop: 10,
  },

  value: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 5,
  },

  date: {
    color: '#FFFFFF',
    fontSize: 13,
    marginTop: 5,
  },

  emptyText: {
    color: '#A5A9C2',
    lineHeight: 23,
  },

  clearButton: {
    backgroundColor: '#B94D5D',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 17,
  },

  footer: {
    color: '#777E9F',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 15,
  },
});




















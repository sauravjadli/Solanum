// App.js for React Native
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import axios from 'axios';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// A professional color palette for a modern look
const COLORS = {
  primary: '#4A5D23', // A deep green
  secondary: '#C2C5AA', // A light, earthy tone
  background: '#F5F5F5', // Off-white background
  text: '#333333',
  white: '#FFFFFF',
  accent: '#FF6347', // A touch of color for important actions
};

export default function Predict() {
  const [image, setImage] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  // Clear all state to reset the app
  const clearState = () => {
    setImage(null);
    setPrediction(null);
    setLoading(false);
  };

  // Pick image from the device's gallery
  const pickImage = async () => {
    try {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            clearState();
            setImage(result.assets[0]);
        }
    } catch (error) {
        console.error("Image picking error: ", error);
        Alert.alert("Error", "Could not select image from gallery.");
    }
  };

  // Take a new photo using the camera
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
      return;
    }

    try {
        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            clearState();
            setImage(result.assets[0]);
        }
    } catch (error) {
        console.error("Camera error: ", error);
        Alert.alert("Error", "Could not take photo.");
    }
  };

  // Resize the image and send it to the backend for prediction
  const predict = async () => {
    if (!image) return;
    setLoading(true);

    try {
      // Resize the image to 256x256 before uploading
      const resized = await ImageManipulator.manipulateAsync(
        image.uri,
        [{ resize: { width: 256, height: 256 } }],
        { compress: 1, format: ImageManipulator.SaveFormat.JPEG }
      );

      const formData = new FormData();
      formData.append('file', {
        uri: resized.uri,
        name: 'image.jpg',
        type: 'image/jpeg',
      });
      
      // IMPORTANT: Replace 'localhost' with your computer's local IP address
      // when running on a physical device to connect to the backend.
      const res = await axios.post('http://localhost:8000/predict', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setPrediction(res.data);
    } catch (error) {
      console.error("Prediction Error:", error);
      Alert.alert('Prediction Failed', 'Could not connect to the server or process the image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
            <Text style={styles.title}>Leaf Classifier</Text>
        </View>

        {/* Image Display Area */}
        <View style={styles.imageContainer}>
          {image ? (
            <>
              <Image source={{ uri: image.uri }} style={styles.image} />
              {loading && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color={COLORS.white} />
                  <Text style={styles.loadingText}>Analyzing...</Text>
                </View>
              )}
            </>
          ) : (
            <View style={styles.placeholder}>
              <MaterialCommunityIcons name="image-plus" size={60} color={COLORS.secondary} />
              <Text style={styles.placeholderText}>Select or capture an image to begin</Text>
            </View>
          )}
        </View>

        {/* Prediction Result Area */}
        {prediction && !loading && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Prediction Result</Text>
            <Text style={styles.resultText}>
              <Text style={styles.resultLabel}>Class:</Text> {prediction.class}
            </Text>
            <Text style={styles.resultText}>
              <Text style={styles.resultLabel}>Confidence:</Text> {(prediction.confidence * 100).toFixed(2)}%
            </Text>
          </View>
        )}

        {/* Action Buttons Area */}
        <View style={styles.buttonContainer}>
          {image && !loading ? (
            <>
              <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.primary }]} onPress={predict}>
                <MaterialCommunityIcons name="lightbulb-on-outline" size={24} color={COLORS.white} />
                <Text style={styles.buttonText}>Predict</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={clearState}>
                <MaterialCommunityIcons name="trash-can-outline" size={24} color={COLORS.primary} />
                <Text style={[styles.buttonText, { color: COLORS.primary }]}>Clear</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.primary }]} onPress={pickImage}>
                <MaterialCommunityIcons name="image-multiple" size={24} color={COLORS.white} />
                <Text style={styles.buttonText}>From Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.primary }]} onPress={takePhoto}>
                <MaterialCommunityIcons name="camera" size={24} color={COLORS.white} />
                <Text style={styles.buttonText}>Use Camera</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'semibold',
    color: 'black',
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.text,
    marginTop: 4,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: 10,
    fontSize: 16,
    color: COLORS.secondary,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.white,
    marginTop: 10,
    fontSize: 16,
  },
  resultCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 15,
  },
  resultText: {
    fontSize: 18,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 5,
  },
  resultLabel: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  buttonContainer: {
    width: '100%',
    marginTop: 10,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  secondaryButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 10,
  },
});

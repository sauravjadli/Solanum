import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Easing,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Using the same color palette for consistency
const COLORS = {
  primary: '#4A5D23',
  secondary: '#C2C5AA',
  background: '#F8F7F2',
  text: '#3A3D30',
  white: '#FFFFFF',
};

// A reusable component for the floating leaf background animation
const FloatingLeaf = ({ delay }) => {
  const position = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(position, {
        toValue: 1,
        duration: 12000 + Math.random() * 8000, // Slower, more gentle animation
        easing: Easing.linear,
        useNativeDriver: true,
        delay,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [position]);

  const translateY = position.interpolate({
    inputRange: [0, 1],
    outputRange: [900, -100], // Start from below the screen and move to the top
  });

  const translateX = position.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 15, 0], // Gentle side-to-side sway
  });

  const rotate = position.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={{ 
      transform: [{ translateY }, { translateX }, { rotate }], 
      position: 'absolute', 
      left: `${Math.random() * 100}%`,
      opacity: 0.7
    }}>
      <MaterialCommunityIcons name="leaf" size={30} color={COLORS.secondary} />
    </Animated.View>
  );
};

export default function HomeScreen() {
  const navigation = useNavigation();
  
  // Animations for content entrance
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 40,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Animation */}
      <View style={StyleSheet.absoluteFill}>
        <FloatingLeaf delay={0} />
        <FloatingLeaf delay={3000} />
        <FloatingLeaf delay={6000} />
        <FloatingLeaf delay={9000} />
        <FloatingLeaf delay={10000} />
        <FloatingLeaf delay={11000} />
        <FloatingLeaf delay={12000} />
        <FloatingLeaf delay={13000} />
      </View>
      
      {/* Main Content */}
      <View style={styles.mainContent}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <MaterialCommunityIcons name="sprout" size={120} color={COLORS.primary} style={styles.mainIcon} />
          <Text style={styles.title}>Solanum Scan</Text>
          <Text style={styles.subtitle}>
            Your AI assistant for healthy potato crops.
            Get instant disease diagnosis from a single leaf image.
          </Text>
        </Animated.View>
      </View>

      {/* Button Container */}
      <Animated.View style={[styles.buttonContainer, { opacity: fadeAnim }]}>
        <TouchableOpacity 
          style={styles.button} 
          onPress={() => navigation.navigate('Predict')}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>Start Diagnosis</Text>
          <MaterialCommunityIcons name="arrow-right-circle-outline" size={24} color={COLORS.white} style={{ marginLeft: 10 }}/>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  mainIcon: {
    textAlign: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 15,
    lineHeight: 26,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 50, // Safe area for bottom controls
    marginBottom:80,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
  },
});

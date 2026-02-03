import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
  Easing,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const SplashScreen = () => {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const lineAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animação suave
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 65,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Animação da linha após a primeira animação
      Animated.timing(lineAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }).start(() => {
        // Mostra o botão após animação da linha
        Animated.timing(buttonAnim, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      });
    });
  }, []);

  const lineWidth = lineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

const handleButtonPress = () => {
  router.replace('/TaskManager');
};

  return (
    <View style={styles.container}>
      {/* Background com elementos decorativos */}
      <View style={styles.background}>
        <View style={styles.gradientCircle1} />
        <View style={styles.gradientCircle2} />
      </View>

      {/* Conteúdo principal */}
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={[styles.logoGlow, { backgroundColor: 'rgba(37, 99, 235, 0.05)' }]} />
          <View style={styles.logo}>
            <View style={[styles.logoLine1, { backgroundColor: '#2563EB' }]} />
            <View style={[styles.logoLine2, { backgroundColor: '#059669' }]} />
            <View style={[styles.logoDot, { backgroundColor: '#F59E0B' }]} />
          </View>
        </View>

        {/* Textos */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>TASK MANAGER</Text>
          <Text style={styles.subtitle}>PRODUCTIVITY</Text>
        </View>

        {/* Barra de progresso animada */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBackground}>
            <Animated.View 
              style={[
                styles.progressLine, 
                { 
                  width: lineWidth,
                  backgroundColor: '#3B82F6'
                }
              ]} 
            />
          </View>
          <Text style={styles.status}>CARREGANDO SISTEMA...</Text>
        </View>

        {/* Tags */}
        <View style={styles.tagsContainer}>
          <View style={[styles.tag, styles.tag1]}>
            <Text style={styles.tagText}>ORGANIZAÇÃO</Text>
          </View>
          <View style={[styles.tag, styles.tag2]}>
            <Text style={styles.tagText}>PRODUTIVIDADE</Text>
          </View>
          <View style={[styles.tag, styles.tag3]}>
            <Text style={styles.tagText}>FOCO</Text>
          </View>
        </View>

        {/* Botão (aparece após animação) */}
        <Animated.View
          style={{
            opacity: buttonAnim,
            transform: [
              {
                translateY: buttonAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
            ],
            marginTop: 40,
          }}
        >
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleButtonPress}
            activeOpacity={0.8}
          >
            <Text style={styles.actionButtonText}>INICIAR</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>

      {/* Rodapé */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2026 Product Manager</Text>
        <Text style={styles.footerVersion}>v1.0.0</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  gradientCircle1: {
    position: 'absolute',
    top: -150,
    right: -150,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(37, 99, 235, 0.03)',
  },
  gradientCircle2: {
    position: 'absolute',
    bottom: -100,
    left: -100,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(5, 150, 105, 0.03)',
  },
  content: {
    alignItems: 'center',
    width: width * 0.85,
    maxWidth: 360,
    paddingHorizontal: 20,
    paddingBottom: 60,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 50,
  },
  logoGlow: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    top: -15,
    left: -15,
  },
  logo: {
    width: 100,
    height: 100,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoLine1: {
    position: 'absolute',
    width: 75,
    height: 4,
    borderRadius: 2,
    transform: [{ rotate: '45deg' }],
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  logoLine2: {
    position: 'absolute',
    width: 75,
    height: 4,
    borderRadius: 2,
    transform: [{ rotate: '-45deg' }],
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  logoDot: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 5,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  title: {
    fontSize: 25,
    fontWeight: '400',
    color: '#111827',
    letterSpacing: 2,
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.08)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    letterSpacing: 3,
    fontWeight: '300',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 40,
  },
  progressBackground: {
    width: '100%',
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressLine: {
    height: '100%',
    borderRadius: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  status: {
    fontSize: 14,
    color: '#9CA3AF',
    letterSpacing: 1,
    fontWeight: '400',
    textAlign: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginHorizontal: 6,
  },
  tag1: {
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
  },
  tag2: {
    backgroundColor: 'rgba(5, 150, 105, 0.1)',
  },
  tag3: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  tagText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#374151',
    letterSpacing: 0.5,
  },
  actionButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  footerVersion: {
    fontSize: 11,
    color: '#D1D5DB',
  },
});

export default SplashScreen;
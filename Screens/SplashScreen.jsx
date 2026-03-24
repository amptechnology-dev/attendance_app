import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";

const SplashScreen = () => {
  const navigation = useNavigation();
  const logoScale = useSharedValue(0.7);
  const logoOpacity = useSharedValue(0);
  const appNameOpacity = useSharedValue(0);
  const appNameTranslateY = useSharedValue(30);
  const brandingOpacity = useSharedValue(0);
  const brandingTranslateY = useSharedValue(40);

  useEffect(() => {
    logoScale.value = withTiming(1, {
      duration: 900,
      easing: Easing.out(Easing.exp),
    });
    logoOpacity.value = withTiming(1, { duration: 900 });
    setTimeout(() => {
      appNameOpacity.value = withTiming(1, { duration: 700 });
      appNameTranslateY.value = withTiming(0, { duration: 700 });
    }, 500);
    setTimeout(() => {
      brandingOpacity.value = withTiming(1, { duration: 700 });
      brandingTranslateY.value = withTiming(0, { duration: 700 });
    }, 1100);
    const timer = setTimeout(() => {
      navigation.replace("LoginScreen");
    }, 2200);
    return () => clearTimeout(timer);
  }, [navigation]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));
  const appNameAnimatedStyle = useAnimatedStyle(() => ({
    opacity: appNameOpacity.value,
    transform: [{ translateY: appNameTranslateY.value }],
  }));
  const brandingAnimatedStyle = useAnimatedStyle(() => ({
    opacity: brandingOpacity.value,
    transform: [{ translateY: brandingTranslateY.value }],
  }));

  return (
    <LinearGradient
      colors={["#fdbf00", "#fffbe6", "#fdbf00"]}
      style={styles.container}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      <StatusBar barStyle="light-content" backgroundColor="#fdbf00" />
      <View style={styles.centerContent}>
        <Animated.Image
          source={require("../assets/splash-r.png")}
          style={[styles.logo, logoAnimatedStyle]}
        />
        <Animated.Text style={[styles.appName, appNameAnimatedStyle]}>
          AttenedPro
        </Animated.Text>
      </View>
      <View style={styles.brandingContainer}>
        <Animated.Text style={[styles.brandingText, brandingAnimatedStyle]}>
          Powered by <Text style={{ fontWeight: "bold" }}>AMP Technology</Text>
        </Animated.Text>
      </View>
    </LinearGradient>
  );
};
export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fdbf00",
    justifyContent: "space-between",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 160,
    height: 140,
    resizeMode: "contain",
    marginBottom: 18,
  },
  appName: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#222",
    letterSpacing: 1.5,
    fontFamily: "sans-serif-medium",
    marginTop: 8,
  },
  brandingContainer: {
    alignItems: "center",
    paddingBottom: 32,
  },
  brandingText: {
    fontSize: 16,
    color: "#444",
    fontWeight: "600",
    opacity: 0.8,
    fontStyle: "italic",
    fontFamily: "sans-serif",
  },
});

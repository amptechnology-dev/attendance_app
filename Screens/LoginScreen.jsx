import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { AuthContext } from "../Components/AuthContext";
import { StatusBar } from "expo-status-bar";
import Toast from "react-native-toast-message";
import LottieView from "lottie-react-native";
import { Image } from "expo-image";

const LoginScreen = () => {
  const navigation = useNavigation();
  const [staffId, setStaffId] = useState("");
  const [password, setPassword] = useState("");
  const [secureText, setSecureText] = useState(true);
  const { login, isLoading, isLoggedIn } = useContext(AuthContext);

  const imageOpacity = useSharedValue(0);
  const imageTranslateY = useSharedValue(50);

  useEffect(() => {
    imageOpacity.value = withTiming(1, { duration: 800 });
    imageTranslateY.value = withTiming(0, { duration: 800 });
  }, []);

  const imageAnimatedStyle = useAnimatedStyle(() => ({
    opacity: imageOpacity.value,
    transform: [{ translateY: imageTranslateY.value }],
  }));

  useEffect(() => {
    if (isLoggedIn) {
      navigation.replace("MainTabs");
    }
  }, [isLoggedIn, navigation]);

  const handleSubmit = async () => {
    const success = await login(staffId, password);
    if (success) {
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Logged in successfully!",
      });
    } else {
      Toast.show({
        type: "error",
        text1: "Login failed",
        text2: "Invalid credentials or tokens missing.",
      });
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar style="dark" backgroundColor="#fdbf00" />
      <View style={styles.topSection}>
        <Text style={styles.title}>Login</Text>
        {/* <Animated.Image
          source={require("../assets/splash-r.png")}
          style={[styles.image, imageAnimatedStyle]}
        /> */}
        <Animated.View style={imageAnimatedStyle}>
          <LottieView
            source={require("../assets/Login.json")}
            autoPlay
            loop
            style={[styles.image, imageAnimatedStyle]}
          />
        </Animated.View>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.label}>Staff ID</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your ID"
          keyboardType="number-pad"
          value={staffId}
          onChangeText={setStaffId}
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Enter your password"
            secureTextEntry={secureText}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            onPress={() => setSecureText(!secureText)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={secureText ? "eye-off" : "eye"}
              size={20}
              color="#555"
            />
          </TouchableOpacity>
        </View>

        {/* <TouchableOpacity>
          <Text style={styles.forgotPassword}>Forgot Password?</Text>
        </TouchableOpacity> */}

        <TouchableOpacity
          onPress={handleSubmit}
          style={[styles.loginButton, isLoading && { opacity: 0.6 }]}
          disabled={isLoading}
        >
          <Text style={styles.loginText}>
            {isLoading ? "Logging in..." : "Log In"}
          </Text>
        </TouchableOpacity>
        <View style={styles.brandingContainer}>
          <View style={styles.brandingTopLeft}>
            <View style={styles.logoRow}>
              <Image
                source={require("../assets/icon.png")}
                style={styles.brandLogo}
              />
              <Text style={styles.brandAppName}>AttendPro</Text>
            </View>
          </View>
          <View style={styles.brandingBottomRight}>
            <Text style={styles.poweredBy}>
              Powered by{" "}
              <Text
                style={{
                  fontWeight: "bold",
                  textDecorationLine: "underline",
                }}
                onPress={() => {
                  // Open AMP Technology website
                  const url = "https://amptechnology.in";
                  if (typeof window !== "undefined" && window.open) {
                    window.open(url, "_blank");
                  } else {
                    // For React Native
                    try {
                      const Linking = require("react-native").Linking;
                      Linking.openURL(url);
                    } catch (e) {
                      Alert.alert("Error", "Unable to open link.");
                    }
                  }
                }}
              >
                AMP Technology
              </Text>
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: "#fdbf00",
    minHeight: "100%",
  },
  topSection: {
    alignItems: "center",
    marginTop: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
  },
  image: {
    width: 180,
    height: 180,
    resizeMode: "contain",
    marginTop: 20,
  },
  formContainer: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: 20,
    minHeight: "100%",
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#555",
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginTop: 5,
    fontSize: 16,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginTop: 5,
  },
  passwordInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  eyeIcon: {
    padding: 10,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    color: "#007bff",
    marginTop: 10,
  },
  loginButton: {
    backgroundColor: "#007bff",
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  loginText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  signUpText: {
    textAlign: "center",
    marginTop: 15,
    color: "#333",
  },
  signUpLink: {
    color: "#007bff",
    fontWeight: "bold",
  },
  brandingContainer: {
    flex: 0.3,
    justifyContent: "flex-end",
    alignItems: "center",
    width: "100%",
  },
  brandingTopLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoRow: {
    marginRight: 50,
    flexDirection: "row",
    alignItems: "center",
  },
  brandLogo: {
    width: 32,
    height: 32,
    resizeMode: "contain",
    marginRight: 8,
  },
  brandAppName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  brandingBottomRight: { marginLeft: 80 },
  poweredBy: {
    fontSize: 13,
    color: "#555",
    fontStyle: "italic",
    textAlign: "right",
  },
});

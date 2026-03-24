import React, { useState, useEffect, useRef, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Image } from "expo-image";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { AuthContext } from "../Components/AuthContext";

const API_BASE_URL = "https://attendance-backend.amptechnology.in/api";

const UserProfile = () => {
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const { logout } = useContext(AuthContext);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        let accessToken = await AsyncStorage.getItem("accessToken");
        let refreshToken = await AsyncStorage.getItem("refreshToken");

        if (!accessToken) {
          console.error("No access token found");
          return;
        }

        let response = await axios.get(`${API_BASE_URL}/staff/profile`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        });

        console.log("Profile Response:", response.data);

        const profileData = response.data.data;

        setUser({
          fullName: profileData.fullName,
          designation: profileData.designation,
          mobile: profileData.mobile,
          email: profileData.email,
          aadhaarNo: profileData.aadhaarNo,
          panNo: profileData.panNo,
          staffId: profileData.staffId,
          monthlySalary: profileData.monthlySalary,
          status: profileData.status,
          dateOfJoining: new Date(profileData.dateOfJoining).toDateString(),
          profilePicture: profileData.photo,
          totalAttendance: profileData.totalAttendance || 0,
          present: profileData.present || 0,
          absent: profileData.absent || 0,
        });

        Animated.stagger(200, [
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
              toValue: 1,
              friction: 5,
              useNativeDriver: true,
            }),
          ]),
        ]).start();
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, []);

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <LinearGradient colors={["#fdbf00", "#ffffff"]} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back-outline" size={24} color={"black"} />
        </TouchableOpacity>
        <Animated.View
          style={[
            styles.profileContainer,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <Image
            source={
              user?.profilePicture
                ? { uri: user?.profilePicture }
                : require("../assets/profile.png")
            }
            alt="Profile"
            contentFit='contain'
            style={styles.profileImage}
          />

          <Text style={styles.name}>{user.fullName}</Text>
          <Text style={styles.designation}>{user.designation}</Text>
          <Text style={styles.mobile}>{user.mobile}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </Animated.View>

        <Animated.View style={[styles.detailsContainer, { opacity: fadeAnim }]}>
          <DetailItem label="Staff ID" value={user.staffId} />
          <DetailItem label="Aadhaar No" value={user.aadhaarNo} />
          <DetailItem label="PAN No" value={user.panNo} />
          <DetailItem label="Monthly Salary" value={`₹${user.monthlySalary}`} />
          <DetailItem label="Status" value={user.status} />
          <DetailItem label="Date of Joining" value={user.dateOfJoining} />
        </Animated.View>

        {/* <Animated.View style={[styles.statsContainer, { opacity: fadeAnim }]}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{user.totalAttendance}</Text>
            <Text style={styles.statLabel}>Total Attendance</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{user.present}</Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{user.absent}</Text>
            <Text style={styles.statLabel}>Absent</Text>
          </View>
        </Animated.View> */}

        <TouchableOpacity
          style={styles.editButton}
          onPress={async () => {
            await logout();
            navigation.reset({
              index: 0,
              routes: [{ name: "LoginScreen" }],
            });
          }}
        >
          <Text style={styles.editButtonText}>Log Out</Text>
          <MaterialIcons name="logout" size={24} color="#fff" />
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
};

const DetailItem = ({ label, value }) => (
  <View style={styles.detailItem}>
    <Text style={styles.detailLabel}>{label}:</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

export default UserProfile;

const styles = StyleSheet.create({
  backButton: {
    position: "absolute",
    top: 20,
    left: 10,
    zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 20,
    padding: 6,
  },
  backIcon: {
    width: 24,
    height: 24,
    tintColor: "#333",
  },
  container: {
    flex: 1,
    padding: 20,
  },
  scrollContainer: {
    alignItems: "center",
  },
  profileContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginTop: 50,
    marginBottom: 10,
    borderWidth: 3,
    borderColor: "#000000",
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000000",
  },
  designation: {
    fontSize: 18,
    color: "#000000",
  },
  mobile: {
    fontSize: 16,
    color: "#000000",
  },
  email: {
    fontSize: 16,
    color: "#000000",
  },
  detailsContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 10,
    padding: 15,
    width: "100%",
    marginBottom: 20,
  },
  detailItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.3)",
  },
  detailLabel: {
    fontSize: 16,
    color: "#000000",
    fontWeight: "bold",
  },
  detailValue: {
    fontSize: 16,
    color: "#000000",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  statBox: {
    alignItems: "center",
    padding: 15,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 10,
    flex: 1,
    marginHorizontal: 5,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000000",
  },
  statLabel: {
    fontSize: 14,
    color: "#ddd",
  },
  editButton: {
    flexDirection: "row",
    justifyContent: "center",
    backgroundColor: "#ff4b1f",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    width: "80%",
  },
  editButtonText: {
    marginRight: 10,
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#182848",
  },
  loadingText: {
    fontSize: 18,
    color: "#fff",
  },
});

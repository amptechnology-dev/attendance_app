// import React, { useState, useEffect, useRef } from "react";
// import { View, Text, Image, StyleSheet, Animated } from "react-native";
// import { useNavigation } from "@react-navigation/native";
// import { TouchableOpacity } from "react-native-gesture-handler";
// import { LinearGradient } from "expo-linear-gradient";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";

// const UserProfile = () => {
//   const navigation = useNavigation();
//   const [user, setUser] = useState(null);

//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const scaleAnim = useRef(new Animated.Value(0.8)).current;
//   const translateYAnim = useRef(new Animated.Value(50)).current;

//   // useEffect(() => {
//   //   const fetchUserData = async () => {
//   //     try {
//   //       const response = await fetch(
//   //         "https://attendance-backend.amptechnology.in/api/auth/profile"
//   //       );
//   //       const data = await response.json();
//   //       console.log(data);
//   //       if (response.ok) {
//   //         setUser({
//   //           name: data.name,
//   //           email: data.email,
//   //           mobile: data.mobile,
//   //           profilePicture: data.profilePicture,
//   //           totalAttendance: data.totalAttendance,
//   //           present: data.present,
//   //           absent: data.absent,
//   //         });

//   //         Animated.stagger(200, [
//   //           Animated.parallel([
//   //             Animated.timing(fadeAnim, {
//   //               toValue: 1,
//   //               duration: 800,
//   //               useNativeDriver: true,
//   //             }),
//   //             Animated.spring(scaleAnim, {
//   //               toValue: 1,
//   //               friction: 5,
//   //               useNativeDriver: true,
//   //             }),
//   //             Animated.timing(translateYAnim, {
//   //               toValue: 0,
//   //               duration: 800,
//   //               useNativeDriver: true,
//   //             }),
//   //           ]),
//   //         ]).start();
//   //       } else {
//   //         console.error("Failed to fetch user data:", data);
//   //       }
//   //     } catch (error) {
//   //       console.error("Error fetching user data:", error);
//   //     }
//   //   };

//   //   fetchUserData();
//   // }, []);

//   const API_BASE_URL = "https://attendance-backend.amptechnology.in/api";

//   useEffect(() => {
//     const fetchUserData = async () => {
//       try {
//         let accessToken = await AsyncStorage.getItem("accessToken");
//         let refreshToken = await AsyncStorage.getItem("refreshToken");

//         if (!accessToken) {
//           console.error("No access token found");
//           return;
//         }

//         let response = await axios.get(`${API_BASE_URL}/staff/profile`, {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//             "Content-Type": "application/json",
//           },
//         });

//         console.log("Profile Response:", response.data);

//         if (response.data.accessToken && response.data.refreshToken) {
//           await AsyncStorage.setItem("accessToken", response.data.accessToken);
//           await AsyncStorage.setItem(
//             "refreshToken",
//             response.data.refreshToken
//           );
//         }

//         setUser({
//           name: response.data.fullName,
//           email: response.data.email,
//           mobile: response.data.mobile,
//           profilePicture:
//             response.data.profilePicture || "https://via.placeholder.com/100",
//           totalAttendance: response.data.totalAttendance,
//           present: response.data.present,
//           absent: response.data.absent,
//         });
//       } catch (error) {
//         if (error.response && error.response.status === 401 && refreshToken) {
//           console.log("Access token expired. Refreshing token...");

//           try {
//             const refreshResponse = await axios.post(
//               `${API_BASE_URL}/auth/refresh`,
//               {
//                 refreshToken,
//               }
//             );

//             console.log("Refresh Token Response:", refreshResponse.data);

//             if (
//               refreshResponse.data.accessToken &&
//               refreshResponse.data.refreshToken
//             ) {
//               await AsyncStorage.setItem(
//                 "accessToken",
//                 refreshResponse.data.accessToken
//               );
//               await AsyncStorage.setItem(
//                 "refreshToken",
//                 refreshResponse.data.refreshToken
//               );

//               const retryResponse = await axios.get(
//                 `${API_BASE_URL}/auth/profile`,
//                 {
//                   headers: {
//                     Authorization: `Bearer ${refreshResponse.data.accessToken}`,
//                     "Content-Type": "application/json",
//                   },
//                 }
//               );

//               console.log("Retried Profile Response:", retryResponse.data);

//               if (
//                 retryResponse.data.accessToken &&
//                 retryResponse.data.refreshToken
//               ) {
//                 await AsyncStorage.setItem(
//                   "accessToken",
//                   retryResponse.data.accessToken
//                 );
//                 await AsyncStorage.setItem(
//                   "refreshToken",
//                   retryResponse.data.refreshToken
//                 );
//               }

//               setUser({
//                 name: retryResponse.data.fullName,
//                 email: retryResponse.data.email,
//                 mobile: retryResponse.data.mobile,
//                 profilePicture:
//                   retryResponse.data.profilePicture ||
//                   "https://via.placeholder.com/100",
//                 totalAttendance: retryResponse.data.totalAttendance,
//                 present: retryResponse.data.present,
//                 absent: retryResponse.data.absent,
//               });
//             } else {
//               console.error("Failed to refresh token");
//             }
//           } catch (refreshError) {
//             console.error("Error refreshing token:", refreshError);
//           }
//         } else {
//           console.error("Error fetching user data:", error);
//         }
//       }
//     };

//     fetchUserData();
//   }, []);

//   if (!user) {
//     return (
//       <View style={styles.loadingContainer}>
//         <Text style={styles.loadingText}>Loading...</Text>
//       </View>
//     );
//   }

//   return (
//     <LinearGradient colors={["#fdbf00", "#4b6cb7"]} style={styles.container}>
//       <Animated.View
//         style={[
//           styles.profileContainer,
//           { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
//         ]}
//       >
//         <Image
//           source={{ uri: user.profilePicture }}
//           style={styles.profileImage}
//         />
//         <Text style={styles.name}>{user.fullName}</Text>
//         <Text style={styles.name}>{user.mobile}</Text>
//         <Text style={styles.email}>{user.email}</Text>
//       </Animated.View>

//       <Animated.View
//         style={[
//           styles.statsContainer,
//           { opacity: fadeAnim, transform: [{ translateY: translateYAnim }] },
//         ]}
//       >
//         <View style={styles.statBox}>
//           <Text style={styles.statNumber}>{user.totalAttendance}</Text>
//           <Text style={styles.statLabel}>Total Attendance</Text>
//         </View>
//         <View style={styles.statBox}>
//           <Text style={styles.statNumber}>{user.present}</Text>
//           <Text style={styles.statLabel}>Present</Text>
//         </View>
//         <View style={styles.statBox}>
//           <Text style={styles.statNumber}>{user.absent}</Text>
//           <Text style={styles.statLabel}>Absent</Text>
//         </View>
//       </Animated.View>

//       <Animated.View
//         style={[
//           styles.editButtonContainer,
//           { transform: [{ scale: scaleAnim }] },
//         ]}
//       >
//         <TouchableOpacity
//           style={styles.editButton}
//           onPress={() => navigation.navigate("EditProfile")}
//         >
//           <Text style={styles.editButtonText}>Edit Profile</Text>
//         </TouchableOpacity>
//       </Animated.View>
//     </LinearGradient>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     padding: 20,
//   },
//   profileContainer: {
//     alignItems: "center",
//     marginBottom: 20,
//   },
//   profileImage: {
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//     marginBottom: 10,
//     borderWidth: 3,
//     borderColor: "#fff",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 5,
//   },
//   name: {
//     fontSize: 22,
//     fontWeight: "bold",
//     color: "#fff",
//   },
//   email: {
//     fontSize: 16,
//     color: "#f0f0f0",
//     marginBottom: 20,
//   },
//   statsContainer: {
//     flexDirection: "column",
//     alignItems: "center",
//     backgroundColor: "rgba(255, 255, 255, 0.2)",
//     borderRadius: 10,
//     padding: 15,
//     width: "90%",
//     marginBottom: 20,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 5,
//   },
//   statBox: {
//     alignItems: "center",
//     marginVertical: 5,
//   },
//   statNumber: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#fff",
//   },
//   statLabel: {
//     fontSize: 14,
//     color: "#f0f0f0",
//   },
//   editButtonContainer: {
//     width: "60%",
//   },
//   editButton: {
//     backgroundColor: "#ff4b1f",
//     padding: 12,
//     borderRadius: 10,
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 3 },
//     shadowOpacity: 0.3,
//     shadowRadius: 4,
//   },
//   editButtonText: {
//     color: "#fff",
//     fontSize: 18,
//     fontWeight: "bold",
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#182848",
//   },
//   loadingText: {
//     fontSize: 18,
//     color: "#fff",
//   },
// });

// export default UserProfile;

import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { TouchableOpacity } from "react-native-gesture-handler";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Image } from "expo-image";

const API_BASE_URL = "https://attendance-backend.amptechnology.in/api";

const UserProfile = () => {
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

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

        // console.log("Profile Response:", response.data);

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
    <LinearGradient colors={["#fdbf00", "#4b6cb7"]} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Animated.View
          style={[
            styles.profileContainer,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <Image
            source={{
              uri: user?.profilePicture
                ? `https://attendance-backend.amptechnology.in/${user?.profilePicture?.slice(
                    7
                  )}`
                : "/assets/profile.png",
            }}
            alt="Profile"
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
          onPress={() => navigation.navigate("LoginScreen")}
        >
          <Text style={styles.editButtonText}>Log Out</Text>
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

const styles = StyleSheet.create({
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
    borderColor: "#fff",
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
  },
  designation: {
    fontSize: 18,
    color: "#f0f0f0",
  },
  mobile: {
    fontSize: 16,
    color: "#ddd",
  },
  email: {
    fontSize: 16,
    color: "#ddd",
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
    color: "#fff",
    fontWeight: "bold",
  },
  detailValue: {
    fontSize: 16,
    color: "#f0f0f0",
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
    color: "#fff",
  },
  statLabel: {
    fontSize: 14,
    color: "#ddd",
  },
  editButton: {
    backgroundColor: "#ff4b1f",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    width: "80%",
  },
  editButtonText: {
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

export default UserProfile;

import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../firebase";

export default function Home() {
  const [venues, setVenues] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      const snapshot = await getDocs(collection(db, "venues"));
      let list: any[] = [];

      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });

      setVenues(list);
    };

    fetchData();
  }, []);

  const logout = async () => {
    await signOut(auth);
    router.replace("/login");
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f2f4f7" }}>
      {/* HEADER */}
      <View
        style={{
          padding: 20,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View>
          <Text style={{ fontSize: 28, fontWeight: "bold" }}>
            PlayHub 🏟️
          </Text>
          <Text style={{ color: "#666" }}>
            Book your game anytime
          </Text>
        </View>

        <TouchableOpacity
          onPress={logout}
          style={{
            backgroundColor: "#111",
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 10,
          }}
        >
          <Text style={{ color: "#fff" }}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* VENUES */}
      <FlatList
        data={venues}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/details",
                params: {
                  name: String(item.name || ""),
                  location: String(item.location || ""),
                  price: String(item.price || ""),
                  image: String(item.image || ""),
                  description: String(item.description || ""),
                },
              })
            }
            style={{
              marginBottom: 18,
              borderRadius: 20,
              overflow: "hidden",
              backgroundColor: "#fff",
              elevation: 5,
            }}
          >
            <Image
              source={{ uri: item.image }}
              style={{ width: "100%", height: 180 }}
            />

            <View style={{ padding: 14 }}>
              <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                {item.name}
              </Text>

              <Text style={{ color: "#777", marginTop: 4 }}>
                📍 {item.location}
              </Text>

              <Text
                numberOfLines={2}
                style={{ color: "#555", marginTop: 6 }}
              >
                {item.description || "No description"}
              </Text>

              <Text
                style={{
                  marginTop: 8,
                  color: "green",
                  fontWeight: "bold",
                }}
              >
                ₹{item.price}/hr
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
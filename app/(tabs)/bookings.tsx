import { collection, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { db } from "../../firebase";

export default function Bookings() {
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const snap = await getDocs(collection(db, "bookings"));
      let list: any[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      setBookings(list);
    };

    fetch();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#f2f4f7", padding: 16 }}>
      <Text style={{ fontSize: 26, fontWeight: "bold" }}>
        My Bookings
      </Text>

      <FlatList
        data={bookings}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: "#fff",
              padding: 16,
              borderRadius: 16,
              marginTop: 14,
              elevation: 3,
            }}
          >
            <Text style={{ fontWeight: "bold", fontSize: 16 }}>
              {item.venue_name}
            </Text>

            <Text style={{ color: "#666", marginTop: 4 }}>
              {item.startTime} → {item.endTime}
            </Text>

            <Text
              style={{
                marginTop: 6,
                color:
                  item.status === "accepted"
                    ? "green"
                    : item.status === "rejected"
                    ? "red"
                    : "orange",
              }}
            >
              {item.status}
            </Text>
          </View>
        )}
      />
    </View>
  );
}
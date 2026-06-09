import { collection, doc, getDocs, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { db } from "../../firebase";

export default function Owner() {
  const [bookings, setBookings] = useState<any[]>([]);

  const fetch = async () => {
    const snap = await getDocs(collection(db, "bookings"));
    let list: any[] = [];

    snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
    setBookings(list);
  };

  useEffect(() => {
    fetch();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await updateDoc(doc(db, "bookings", id), { status });
    fetch();
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 22 }}>Owner Panel</Text>

      <FlatList
        data={bookings}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={{ backgroundColor: "#fff", padding: 15, marginTop: 10 }}>
            <Text>{item.venue_name}</Text>
            <Text>
              {item.startTime} → {item.endTime}
            </Text>
            <Text>Status: {item.status}</Text>

            {item.status === "pending" && (
              <View style={{ flexDirection: "row", marginTop: 10 }}>
                <TouchableOpacity
                  onPress={() => updateStatus(item.id, "accepted")}
                  style={{ backgroundColor: "green", padding: 10, marginRight: 10 }}
                >
                  <Text style={{ color: "#fff" }}>Accept</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => updateStatus(item.id, "rejected")}
                  style={{ backgroundColor: "red", padding: 10 }}
                >
                  <Text style={{ color: "#fff" }}>Reject</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}
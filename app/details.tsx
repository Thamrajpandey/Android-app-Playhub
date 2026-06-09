import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams } from "expo-router";
import {
  addDoc,
  collection,
  onSnapshot,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../firebase";

export default function Details() {
  const params = useLocalSearchParams();

  const name = params.name as string;
  const location = params.location as string;
  const price = Number(params.price);
  const image = params.image as string;
  const description = params.description as string;

  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const [bookedSlots, setBookedSlots] = useState<number[]>([]);
  const [start, setStart] = useState<number | null>(null);
  const [end, setEnd] = useState<number | null>(null);

  const [showSuccess, setShowSuccess] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  const formatTime = (t: number) => {
    const h = Math.floor(t);
    const m = t % 1 === 0 ? "00" : "30";

    if (h < 12) return `${h}:${m} AM`;
    if (h === 12) return `12:${m} PM`;
    return `${h - 12}:${m} PM`;
  };

  // Generate 30-min slots
  const slots: number[] = [];
  for (let i = 6; i < 23; i += 0.5) {
    slots.push(i);
  }

  // Realtime bookings
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "bookings"), (snap) => {
      let blocked: number[] = [];

      snap.forEach((doc) => {
        const d = doc.data();

        if (d.status !== "accepted") return;

        if (d.date !== formatDate(date)) return;

        const s = parseFloat(d.startTime);
        const e = parseFloat(d.endTime);

        for (let i = s; i < e; i += 0.5) {
          blocked.push(i);
        }
      });

      setBookedSlots(blocked);
    });

    return () => unsub();
  }, [date]);

  const isBooked = (t: number) => bookedSlots.includes(t);

  // FIXED SELECT LOGIC
  const handleSelect = (t: number) => {
    if (isBooked(t)) return;

    // first tap
    if (start === null) {
      setStart(t);
      setEnd(null);
      return;
    }

    // second tap
    if (end === null) {
      if (t <= start) {
        setStart(t);
        return;
      }

      // overlap check
      for (let i = start; i < t; i += 0.5) {
        if (isBooked(i)) {
          alert("Time unavailable");
          return;
        }
      }

      setEnd(t);
      return;
    }

    // reset selection
    setStart(t);
    setEnd(null);
  };

  const selected =
    start !== null && end !== null;

  const duration =
    selected ? end! - start! : 0;

  const totalPrice = duration * price;

  const handleBooking = async () => {
    if (start === null || end === null) {
      alert("Select a time range");
      return;
    }

    await addDoc(collection(db, "bookings"), {
      venue_name: name,
      location,
      date: formatDate(date),
      startTime: `${start}`,
      endTime: `${end}`,
      status: "pending",
      createdAt: new Date(),
    });

    setShowSuccess(true);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setShowSuccess(false));
    }, 2000);

    setStart(null);
    setEnd(null);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f2f4f7" }}>
      <Image
        source={{ uri: image }}
        style={{
          width: "100%",
          height: 240,
        }}
      />

      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 28, fontWeight: "bold" }}>
          {name}
        </Text>

        <Text style={{ color: "#777", marginTop: 4 }}>
          📍 {location}
        </Text>

        <Text
          style={{
            color: "green",
            fontWeight: "bold",
            marginTop: 10,
            fontSize: 18,
          }}
        >
          ₹{price}/hour
        </Text>

        <Text
          style={{
            marginTop: 18,
            fontWeight: "bold",
            fontSize: 16,
          }}
        >
          About Turf
        </Text>

        <Text
          style={{
            marginTop: 8,
            color: "#555",
            lineHeight: 22,
          }}
        >
          {description}
        </Text>

        {/* DATE */}
        <Text
          style={{
            marginTop: 24,
            fontWeight: "bold",
            fontSize: 16,
          }}
        >
          Select Date
        </Text>

        <TouchableOpacity
          onPress={() => setShowPicker(true)}
          style={{
            backgroundColor: "#fff",
            padding: 14,
            borderRadius: 12,
            marginTop: 10,
          }}
        >
          <Text>{formatDate(date)}</Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            onChange={(e, d) => {
              setShowPicker(false);
              if (d) setDate(d);
            }}
          />
        )}

        {/* TIMELINE */}
        <Text
          style={{
            marginTop: 24,
            fontWeight: "bold",
            fontSize: 16,
          }}
        >
          Select Time
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: 12 }}
        >
          <View style={{ flexDirection: "row" }}>
            {slots.map((t) => {
              const active =
                start !== null &&
                end !== null &&
                t >= start &&
                t < end;

              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => handleSelect(t)}
                  style={{
                    width: 72,
                    height: 62,
                    marginRight: 8,
                    borderRadius: 14,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: isBooked(t)
                      ? "#d1d5db"
                      : active
                      ? "green"
                      : "#fff",
                  }}
                >
                  <Text
                    style={{
                      color: isBooked(t)
                        ? "#666"
                        : active
                        ? "#fff"
                        : "#000",
                      fontSize: 11,
                      fontWeight: "600",
                    }}
                  >
                    {formatTime(t)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* PRICE */}
        {selected && (
          <View
            style={{
              marginTop: 20,
              backgroundColor: "#fff",
              padding: 16,
              borderRadius: 16,
            }}
          >
            <Text style={{ fontWeight: "bold", fontSize: 16 }}>
              Booking Summary
            </Text>

            <Text style={{ marginTop: 8 }}>
              {formatTime(start!)} → {formatTime(end!)}
            </Text>

            <Text
              style={{
                marginTop: 6,
                color: "green",
                fontWeight: "bold",
                fontSize: 18,
              }}
            >
              ₹{totalPrice}
            </Text>
          </View>
        )}

        {/* BUTTON */}
        <TouchableOpacity
          onPress={handleBooking}
          style={{
            marginTop: 24,
            backgroundColor: "green",
            padding: 18,
            borderRadius: 16,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            Confirm Booking
          </Text>
        </TouchableOpacity>
      </View>

      {/* SUCCESS */}
      {showSuccess && (
        <Animated.View
          style={{
            position: "absolute",
            bottom: 40,
            left: 20,
            right: 20,
            backgroundColor: "#111",
            padding: 16,
            borderRadius: 14,
            opacity: fadeAnim,
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontWeight: "bold",
            }}
          >
            ✅ Booking Requested
          </Text>
        </Animated.View>
      )}
    </ScrollView>
  );
}
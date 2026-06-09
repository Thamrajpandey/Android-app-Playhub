import { router } from "expo-router";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import {
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    try {
      const auth = getAuth();
      await signInWithEmailAndPassword(auth, email, password);
      router.replace("/(tabs)");
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: 20,
        backgroundColor: "#fff",
      }}
    >
      <Text style={{ fontSize: 30, fontWeight: "bold" }}>
        Welcome Back 👋
      </Text>

      <Text style={{ color: "#777", marginBottom: 20 }}>
        Login to continue
      </Text>

      <TextInput
        placeholder="Email"
        onChangeText={setEmail}
        style={{
          backgroundColor: "#f2f4f7",
          padding: 14,
          borderRadius: 12,
          marginBottom: 12,
        }}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        onChangeText={setPassword}
        style={{
          backgroundColor: "#f2f4f7",
          padding: 14,
          borderRadius: 12,
        }}
      />

      <TouchableOpacity
        onPress={login}
        style={{
          backgroundColor: "green",
          padding: 16,
          borderRadius: 12,
          marginTop: 20,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>
          Login
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/signup")}>
        <Text style={{ marginTop: 20, textAlign: "center" }}>
          Create new account
        </Text>
      </TouchableOpacity>
    </View>
  );
}
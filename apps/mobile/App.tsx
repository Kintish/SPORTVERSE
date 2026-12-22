import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

const sections = ["Home", "Live", "Scores", "Fanverse", "AI", "Fantasy", "Predictions", "Profile"];

export default function App() {
  const [active, setActive] = useState("Home");
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");

  async function ask() {
    if (!prompt.trim()) return;
    setAnswer("Connecting...");
    try {
      const base = process.env.EXPO_PUBLIC_API_BASE_URL;
      if (!base) throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured");
      const response = await fetch(`${base}/api/chat`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: prompt.trim() }] })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      setAnswer(data.content);
    } catch (error) {
      setAnswer(error instanceof Error ? error.message : "Request failed");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#060817" }}>
      <StatusBar style="light" />
      <View style={{ height: 64, borderBottomColor: "#ffffff18", borderBottomWidth: 1, paddingHorizontal: 18, justifyContent: "center" }}>
        <Text style={{ color: "#63e9ff", fontSize: 10, letterSpacing: 3 }}>SPORTVERSE // {active.toUpperCase()}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: "white", fontSize: 38, fontWeight: "800", letterSpacing: -2 }}>One world.{`\n`}Every sport.</Text>
        {active === "AI" ? (
          <View style={{ marginTop: 24 }}>
            <TextInput value={prompt} onChangeText={setPrompt} placeholder="Ask SPORTVERSE..." placeholderTextColor="#68718f" style={{ color: "white", backgroundColor: "#11162d", borderRadius: 12, padding: 14 }} />
            <TouchableOpacity onPress={ask} style={{ backgroundColor: "#497cff", borderRadius: 12, padding: 14, marginTop: 8, alignItems: "center" }}><Text style={{ color: "white", fontWeight: "700" }}>Ask</Text></TouchableOpacity>
            {answer ? <Text style={{ color: "#b7bfd8", lineHeight: 22, marginTop: 16 }}>{answer}</Text> : null}
          </View>
        ) : (
          <View style={{ marginTop: 24, gap: 10 }}>
            <View style={{ borderColor: "#ffffff18", borderWidth: 1, borderRadius: 14, padding: 18 }}>
              <Text style={{ color: "#63e9ff", fontSize: 9, letterSpacing: 2 }}>PUBLIC SPORTS FEED</Text>
              <Text style={{ color: "white", fontSize: 18, marginTop: 8 }}>Open the web app for live scoreboard detail.</Text>
            </View>
            <Text style={{ color: "#68718f", lineHeight: 20 }}>Mobile MVP navigation is functional. Restricted providers, payments, and account persistence require matching native environment configuration.</Text>
          </View>
        )}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 72, borderTopColor: "#ffffff18", borderTopWidth: 1 }}>
        {sections.map(section => (
          <TouchableOpacity key={section} onPress={() => setActive(section)} style={{ width: 92, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: active === section ? "#63e9ff" : "#68718f", fontSize: 11 }}>{section}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

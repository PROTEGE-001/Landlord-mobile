import { useEffect, useState, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { io } from "socket.io-client";
import { api, API_URL, getToken } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { COLORS } from "../theme";

export default function ChatScreen({ route }) {
  const { listingId } = route.params;
  const { user } = useAuth();
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const socketRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { data } = await api.post("/api/messages/conversations", { listingId });
      setConversation(data.conversation);
      setMessages(data.conversation.messages || []);

      const token = await getToken();
      const socket = io(API_URL, { auth: { token } });
      socket.emit("conversation:join", data.conversation.id);
      socket.on("message:new", (msg) => setMessages((prev) => [...prev, msg]));
      socketRef.current = socket;
    })();
    return () => socketRef.current?.disconnect();
  }, [listingId]);

  async function send() {
    if (!text.trim() || !conversation) return;
    await api.post(`/api/messages/conversations/${conversation.id}`, { text });
    setText("");
    // the message also arrives via the socket broadcast, so no need to manually append here
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.senderId === user.id ? styles.bubbleMine : styles.bubbleTheirs]}>
            <Text style={item.senderId === user.id ? styles.bubbleTextMine : styles.bubbleTextTheirs}>{item.text}</Text>
          </View>
        )}
      />
      <View style={styles.inputRow}>
        <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="Type a message..." onSubmitEditing={send} />
        <TouchableOpacity style={styles.sendBtn} onPress={send}>
          <Text style={styles.sendBtnText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  bubble: { maxWidth: "78%", padding: 10, borderRadius: 16, marginBottom: 8 },
  bubbleMine: { backgroundColor: COLORS.blue, alignSelf: "flex-end", borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: "white", alignSelf: "flex-start", borderWidth: 1, borderColor: COLORS.border, borderBottomLeftRadius: 4 },
  bubbleTextMine: { color: "white" },
  bubbleTextTheirs: { color: COLORS.navy },
  inputRow: { flexDirection: "row", padding: 10, gap: 8, borderTopWidth: 1, borderColor: COLORS.border, backgroundColor: "white" },
  input: { flex: 1, backgroundColor: COLORS.bg, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10 },
  sendBtn: { backgroundColor: COLORS.blue, borderRadius: 20, paddingHorizontal: 18, justifyContent: "center" },
  sendBtnText: { color: "white", fontWeight: "700" },
});

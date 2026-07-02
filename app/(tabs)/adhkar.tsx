import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Card } from "@/components/Card";
import { DhikrCard } from "@/components/DhikrCard";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { useApp } from "@/context/AppContext";
import { dhikrCategories, dhikrSeed } from "@/data/dhikrSeed";
import { useColors } from "@/hooks/useColors";

export default function AdhkarScreen() {
  const colors = useColors();
  const { language, t, markRecent } = useApp();
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");

  const data = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return dhikrSeed.filter((entry) => {
      const categoryMatch = categoryId === "all" || entry.categoryId === categoryId;
      const translated = entry.translations?.[language]?.toLowerCase() ?? "";
      const source = entry.source.toLowerCase();
      const queryMatch = !normalized || entry.arabic.includes(query) || translated.includes(normalized) || source.includes(normalized);
      return categoryMatch && queryMatch;
    });
  }, [categoryId, language, query]);

  return (
    <Screen>
      <Header title={t("adhkar")} subtitle={t("search")} />
      <View style={[styles.search, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="search" size={18} color={colors.mutedForeground} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("search")}
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground }]}
        />
      </View>
      <View style={styles.chips}>
        <Pressable onPress={() => setCategoryId("all")} style={[styles.chip, { backgroundColor: categoryId === "all" ? colors.primary : colors.card, borderColor: colors.border }]}>
          <Text style={[styles.chipText, { color: categoryId === "all" ? "#fff" : colors.navy }]}>{t("all")}</Text>
        </Pressable>
        {dhikrCategories.map((category) => (
          <Pressable key={category.id} onPress={() => setCategoryId(category.id)} style={[styles.chip, { backgroundColor: categoryId === category.id ? colors.primary : colors.card, borderColor: colors.border }]}>
            <Text style={[styles.chipText, { color: categoryId === category.id ? "#fff" : colors.navy }]}>{category.title[language]}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable onPress={() => markRecent(item.id)}>
            <DhikrCard entry={item} />
          </Pressable>
        )}
        ListEmptyComponent={<Card><Text style={{ color: colors.mutedForeground }}>{t("noResults")}</Text></Card>}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { height: 48, borderRadius: 8, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, marginBottom: 12 },
  input: { flex: 1, fontSize: 15 },
  chips: { flexDirection: "row", gap: 8, flexWrap: "wrap", marginBottom: 12 },
  chip: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { fontSize: 12, fontWeight: "800" },
  list: { gap: 12, paddingBottom: 32 }
});

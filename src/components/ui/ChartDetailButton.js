import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { MIN_TOUCH, space, type } from "../../theme";

export default function ChartDetailButton({ onPress, accessibilityLabel }) {
    const { t } = useLanguage();
    const { colors } = useTheme();
    const label = t("growthViewDetail");
    return <TouchableOpacity style={[styles.button, { borderTopColor: colors.hairline }]} onPress={onPress}
        accessibilityRole="button" accessibilityLabel={accessibilityLabel || label}>
        <Text style={[styles.label, { color: colors.primary }]}>{label}</Text>
        <Ionicons accessible={false} name="arrow-forward" size={17} color={colors.primary} />
    </TouchableOpacity>;
}

const styles = StyleSheet.create({
    button: {
        minHeight: MIN_TOUCH,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: space.xs,
        marginTop: space.md,
        paddingTop: space.sm,
        borderTopWidth: 1,
    },
    label: { textAlign: "center", ...type.label },
});

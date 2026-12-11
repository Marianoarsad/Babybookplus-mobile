import React, { useId, useLayoutEffect, useRef, useState } from "react";
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { useTheme } from "../../context/ThemeContext";
import { MIN_TOUCH, type } from "../../theme";
import Gradient from "./Gradient";
import useReducedMotion from "./useReducedMotion";
import useSoftPress from "./useSoftPress";

export function CalendarSurface({ kind = "panel", radius = 28 }) {
    const { colors } = useTheme();
    const p = colors.calendarSurface;
    return <Gradient accessible={false} pointerEvents="none" colors={p[kind]}
        style={[StyleSheet.absoluteFill, { borderRadius: radius,
            boxShadow: `inset 0 2px 2px ${p.highlight}, inset -1px -1px 2px ${p.shade}` }]} />;
}

// Keep the hit area and legend anchor stationary while its visible face compresses.
export function CalendarControl({ ref: controlRef, active = false, kind = "control", circular = false,
    children, style, ...props }) {
    const { colors } = useTheme();
    const p = colors.calendarSurface;
    const { respond, transform } = useSoftPress(0.985);
    const reduced = useReducedMotion();
    const selection = useRef(new Animated.Value(active ? 1 : 0)).current;
    const previousActive = useRef(active);
    const [focused, setFocused] = useState(false);
    const [pressed, setPressed] = useState(false);
    const borderRadius = circular ? MIN_TOUCH / 2 : kind === "day" ? 12 : 999;
    const focus = event => setFocused(Platform.OS === "web" && Boolean(event.currentTarget?.matches?.(":focus-visible")));
    useLayoutEffect(() => {
        selection.stopAnimation();
        const changed = previousActive.current !== active;
        previousActive.current = active;
        if (reduced !== false || !changed) selection.setValue(active ? 1 : 0);
        else Animated.timing(selection, { toValue: active ? 1 : 0, duration: 180,
            easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== "web", isInteraction: false }).start();
        return () => selection.stopAnimation();
    }, [active, reduced, selection]);
    const press = down => { setPressed(down); respond(down); };
    return <Pressable {...props} ref={controlRef}
        aria-pressed={props.accessibilityState?.selected}
        aria-expanded={props.accessibilityState?.expanded}
        onPressIn={() => press(true)} onPressOut={() => press(false)}
        onFocus={focus} onKeyDown={focus} onBlur={() => { setFocused(false); press(false); }}
        style={[styles.control, { borderRadius }, style,
            Platform.OS === "web" && [focused ? styles.focused : styles.unfocused, { outlineColor: p.focus }]]}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius,
            ...(kind === "day" ? { left: 2, right: 2 } : {}),
            boxShadow: pressed ? p.pressedShadow : active ? p.activeShadow : kind === "day" ? p.dayShadow : p.controlShadow,
            transform }]}>
            <CalendarSurface kind={kind} radius={borderRadius} />
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: selection }]}>
                <CalendarSurface kind="active" radius={borderRadius} />
            </Animated.View>
        </Animated.View>
        {children}
    </Pressable>;
}

export function CalendarArtwork({ information = false }) {
    const { colors } = useTheme();
    const p = colors.calendarSurface;
    const id = "calendar-info-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
    if (!information) return <Image accessible={false} source={require("../../assets/navbar/calendar-blue.png")}
        style={styles.calendarIcon} resizeMode="contain" />;
    return <Svg aria-hidden pointerEvents="none" width={29} height={29} viewBox="0 0 32 32" style={styles.calendarArtwork}>
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            {p.active.map((color, index) => <Stop key={index} offset={index / (p.active.length - 1)} stopColor={color} />)}
        </LinearGradient></Defs>
        <Circle cx="16" cy="16" r="12" fill="none" stroke={`url(#${id})`} strokeWidth="3" />
        <Path d="M16 15 L16 23 M16 10 L16 10.2" stroke={`url(#${id})`} strokeWidth="3.5" strokeLinecap="round" />
        <Path d="M7 11 Q10 4 18 5" fill="none" stroke={p.highlight} strokeWidth="1.1" strokeLinecap="round" />
    </Svg>;
}

export function CalendarDateCell({ date, state, marking = {}, onPress, onLongPress, accessibilityLabel, testID, children }) {
    const { colors } = useTheme();
    const p = colors.calendarSurface;
    const selected = Boolean(marking.selected);
    const disabled = Boolean(marking.disabled || marking.disableTouchEvent);
    const periods = marking.periods || [];
    const spoken = periods.map(period => period.accessibilityCategory).filter(Boolean);
    const label = accessibilityLabel || date.dateString;
    return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={spoken.length ? label + ". " + spoken.join(", ") : label}
        accessibilityState={{ selected, disabled }} aria-pressed={selected} disabled={disabled}
        onPress={() => onPress?.(date)} onLongPress={onLongPress ? () => onLongPress(date) : undefined}
        style={({ pressed }) => [styles.day, styles.flatDay, {
            backgroundColor: selected ? p.active[1] : pressed ? p.control[1] : "transparent",
            borderColor: state === "today" && !selected ? p.focus : "transparent",
            opacity: pressed && selected ? .78 : 1,
        }]}>
        <Text style={[styles.dayText, { color: selected ? p.onActive : state === "disabled" ? p.secondary : p.text }]}>
            {children ?? date.day}
        </Text>
        {periods.length > 0 && <View pointerEvents="none" style={styles.markers}>
            {periods.map((period, index) => <View key={index} style={[styles.marker, {
                backgroundColor: period.color,
                borderColor: p.markerBacking,
            }, period.startingDay && styles.markerStart, period.endingDay && styles.markerEnd,
                selected && styles.selectedMarker]} />)}
        </View>}
    </Pressable>;
}

const styles = StyleSheet.create({
    control: { minHeight: MIN_TOUCH, justifyContent: "center", alignItems: "center" },
    focused: { outlineStyle: "solid", outlineWidth: 2, outlineOffset: 2 },
    unfocused: { outlineStyle: "none", outlineWidth: 2, outlineOffset: 2 },
    calendarIcon: { width: 29, height: 29 },
    calendarArtwork: { position: "relative" },
    day: { width: "100%", height: MIN_TOUCH },
    flatDay: { borderWidth: 1, borderRadius: 8, alignItems: "center", justifyContent: "center" },
    dayText: { ...type.label, fontSize: 14, fontWeight: "600", fontVariant: ["tabular-nums"] },
    markers: { position: "absolute", bottom: 3, left: "18%", right: "18%", gap: 1 },
    marker: { height: 2.5, borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderTopRightRadius: 0, borderBottomRightRadius: 0 },
    markerStart: { borderTopLeftRadius: 3, borderBottomLeftRadius: 3, marginLeft: 3 },
    markerEnd: { borderTopRightRadius: 3, borderBottomRightRadius: 3, marginRight: 3 },
    selectedMarker: { borderWidth: StyleSheet.hairlineWidth },
});

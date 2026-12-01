import RecordIcon, { VaccineIcon, SolidFoodIcon, MilkIcon } from "./ui/RecordIcon";
import { recordItemStyle, recordListLayout } from "../theme";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { space, radius, shadow, type } from "../theme";
import { useScreenPadBottom, useScreenPadTop } from "../utils/responsive";
import { useScroll } from "../context/ScrollContext";
import { api } from "../utils/api";
import { useRecordCache, useScreenRefresh } from "../utils/useRecords";
import { EmptyStateCard } from "./common/Cards";
import { AppointmentsSkeleton } from "./ui/Skeleton";
import { useRefreshControl } from "./ui/useRefreshControl";
import ShowMore from "./ui/ShowMore";
import AnimatedReveal from "./ui/AnimatedReveal";
import { feedRowSummary } from "../utils/adapters";
import { todayLocal } from "../utils/dates";
import { compareRecordDates } from "../utils/compareRecordDates.cjs";

// Full activity history remains independent of Home's summary cards.
export default function AllActivity({ profile }) {
    const { colors } = useTheme();
    const styles = useMemo(() => makeStyles(colors), [colors]);
    const padBottom = useScreenPadBottom();
    const padTop = useScreenPadTop();

    const { scrollProps } = useScroll();
    const vaxCache = useRecordCache(profile.id, "vaccinations");
    const checkupCache = useRecordCache(profile.id, "checkups");
    const nutritionCache = useRecordCache(profile.id, "nutrition");
    const milestoneCache = useRecordCache(profile.id, "milestones");
    const [visibleCount, setVisibleCount] = useState(10);
    const load = useCallback(async () => {
        const resources = ["vaccinations", "checkups", "nutrition", "milestones"];
        const outcomes = await Promise.allSettled(resources.map(resource =>
            api.listRecords(profile.id, resource, { loading: "nonblocking" })));
        return resources.filter((_, index) => outcomes[index].status === "rejected");
    }, [profile.id]);
    const { refreshing: loading, failures, refresh } = useScreenRefresh(profile.id, load);
    const complete = [vaxCache, checkupCache, nutritionCache, milestoneCache].every(cache => cache.hasFetched);
    const vax = vaxCache.rows, checkups = checkupCache.rows, nutrition = nutritionCache.rows, milestones = milestoneCache.rows;
    useEffect(() => setVisibleCount(10), [profile.id]);
    const activity = useMemo(() => {
        const todayStr = todayLocal();
        const items = [];
        (vax || [])
            .filter((v) => v.status === "completed" && v.date_given)
            .forEach((v) =>
                items.push({
                    key: `vax-${v.id}`,
                    title: "Vaccination Logged",
                    subtitle: v.vaccine_name || "Vaccine",
                    date: String(v.date_given).slice(0, 10),
                    vaccine: true,
                    tone: "primary",
                }),
            );
        (checkups || [])
            .filter((c) => c.checkup_date)
            .forEach((c) =>
                items.push({
                    key: `chk-${c.id}`,
                    title: "Wellness Checkup",
                    subtitle: c.title || c.doctor_name || "Checkup",
                    date: String(c.checkup_date).slice(0, 10),
                    recordCategory: "checkup",
                    tone: "danger",
                }),
            );
        (nutrition || []).forEach((n) => {
            items.push({
                key: `nut-${n.id}`,
                title: "Feeding Logged",
                subtitle: feedRowSummary(n),
                date: String(n.entry_date).slice(0, 10),
                icon: "restaurant",
                solidFood: n.entry_type === "solid",
                milkFeed: (n.entry_type || "milk") === "milk",
                tone: "success",
            });
        });
        (milestones || [])
            .filter((m) => m.is_completed && m.date_recorded)
            .forEach((m) =>
                items.push({
                    key: `ms-${m.id}`,
                    title: "Milestone Reached",
                    subtitle: m.title || "Milestone",
                    date: String(m.date_recorded).slice(0, 10),
                    milestone: true,
                    tone: "info",
                }),
            );
        const past = items.filter((i) => i.date && i.date <= todayStr);
        past.sort((a, b) => compareRecordDates(b.date || "", a.date || ""));
        return past;
    }, [vax, checkups, nutrition, milestones]);
    const refreshControl = useRefreshControl(loading, refresh);

    const toneColor = { primary: colors.primary, danger: colors.danger, success: colors.success, info: colors.info };

    return (
        <Animated.ScrollView
            style={styles.root}
            contentContainerStyle={[styles.content, { paddingTop: padTop, paddingBottom: padBottom }]}
            refreshControl={refreshControl}
            keyboardShouldPersistTaps="handled"
            {...scrollProps}
        >
            <AnimatedReveal contentStyle={recordListLayout.content}>
            {failures.length > 0 ? <View accessibilityRole="alert">
                <Text style={styles.activitySubtitle}>Some activity could not be refreshed.</Text>
                <TouchableOpacity onPress={refresh} accessibilityRole="button" accessibilityLabel="Retry activity">
                    <Text style={styles.activityTitle}>Retry</Text>
                </TouchableOpacity>
            </View> : null}
            {loading && !complete && activity.length === 0 ? (
                <AppointmentsSkeleton />
            ) : !loading && activity.length === 0 ? (
                <EmptyStateCard message={complete ? "No activity yet." : "Activity is unavailable. Please retry."} icon="time-outline" />
            ) : (
                <View style={styles.activityCard}>
                    {activity.slice(0, visibleCount).map((a, idx, shown) => {
                        const tone = toneColor[a.tone] || colors.primary;
                        return (
                            <View
                                key={a.key}
                                style={styles.activityRow}
                            >
                                <View style={styles.activityLeft}>
                                    <View style={[styles.activityIcon, { backgroundColor: a.recordCategory || a.milestone || a.solidFood || a.milkFeed || a.vaccine ? "transparent" : tone + "1A" }]}>
                                        {a.recordCategory ? <RecordIcon category={a.recordCategory} size={36} /> : a.milestone ? <RecordIcon category="milestone" size={36} /> : a.vaccine ? <VaccineIcon size={36} /> : a.solidFood ? <SolidFoodIcon size={36} /> : a.milkFeed ? <MilkIcon size={36} /> : <Ionicons name={a.icon} size={18} color={tone} />}
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.activityTitle}>{a.title}</Text>
                                        <Text style={styles.activitySubtitle} numberOfLines={1}>
                                            {a.subtitle}
                                        </Text>
                                        <Text style={styles.activityDate}>{a.date}</Text>
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </View>
            )}
            {!loading && (
                <ShowMore
                    total={activity.length}
                    visible={visibleCount}
                    onPress={() => setVisibleCount((c) => c + 10)}
                    noun="activity items"
                />
            )}
            </AnimatedReveal>
        </Animated.ScrollView>
    );
}

const makeStyles = (colors) =>
    StyleSheet.create({
        // transparent, not colors.background: App.js paints the page gradient.

        root: { flex: 1, backgroundColor: "transparent" },
        content: {  padding: 0},
        activityCard: {

            borderRadius: radius.xl,
            borderCurve: "continuous",

            borderColor: colors.hairline,

            ...shadow.card , overflow: "visible", backgroundColor: "transparent", borderWidth: 0, boxShadow: "none"},
        activityRow: { ...recordItemStyle(colors),
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: space.md,
             borderRadius: 24, borderWidth: 0, marginBottom: 12, overflow: "visible", paddingHorizontal: 12, borderBottomWidth: 0},
        activityRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
        activityLeft: { flexDirection: "row", alignItems: "center", gap: space.md, flex: 1 },
        activityIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
        activityTitle: { ...type.label, fontWeight: "700", color: colors.text },
        activitySubtitle: { ...type.caption, fontWeight: "500", color: colors.textMuted, marginTop: 1 },
        activityDate: { ...type.caption, fontWeight: "600", color: colors.textMuted, marginTop: space.xs },
    });

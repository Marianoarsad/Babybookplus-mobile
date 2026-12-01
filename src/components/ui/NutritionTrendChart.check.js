// Focused source contract. Run: node components/ui/NutritionTrendChart.check.js
const fs = require("fs");
const path = require("path");

const chart = fs.readFileSync(path.join(__dirname, "NutritionTrendChart.js"), "utf8").replace(/\r\n/g, "\n");
const screen = fs.readFileSync(path.join(__dirname, "..", "NutritionTracker.js"), "utf8").replace(/\r\n/g, "\n");
const measureSelect = fs.readFileSync(path.join(__dirname, "MilkMeasureSelect.js"), "utf8");
const chartFilter = fs.readFileSync(path.join(__dirname, "GlassChartFilterPopover.js"), "utf8");
const homeChart = fs.readFileSync(path.join(__dirname, "..", "GrowthChart.js"), "utf8");
const trackerScroll = screen.slice(screen.indexOf("<PullToRefreshScrollView"), screen.indexOf("</PullToRefreshScrollView>"));
const checks = [
    ["Home and Nutrition share the View detail button", [homeChart, chart].every(source => source.includes("<ChartDetailButton onPress={onViewDetail}"))],
    ["chart footer is available in the empty state", chart.includes("</View>}\n            {onViewDetail ? <ChartDetailButton")],
    ["each chart opens the corresponding Nutrition card page",
        trackerScroll.includes('openCardDetail("milk")') && trackerScroll.includes('openCardDetail("food")')
        && screen.includes('card={cardDetail === "milk" ? <MilkTypeCard') && screen.includes(': <SolidFoodsCard')],
    ["nutrition overview stays mounted behind the child-scoped card page",
        !/<(?:MilkTypeCard|SolidFoodsCard)\b/.test(trackerScroll) && screen.includes('cardDestination?.childId === id')
        && screen.includes('onRequestClose={onClose}') && screen.includes('{recordOverlays}\n            </NutritionCardDetail>')],
    ["combined card title", screen.includes('title="Nutrition Over Time"')],
    ["legacy cards removed", !screen.includes('title="Milk Over Time"') && !screen.includes('title="Food Over Time"')],
    ["Milk/Food checklist replaces All selector", screen.includes("const NUTRITION_CHARTS") && ["milk", "food"].every((key) => screen.includes(`{ key: "${key}"`)) && !screen.includes("const CHART_SCOPES")],
    ["at most seven x-axis labels", chart.includes("Math.min(7, points.length)")],
    ["year labels are unique and span the axis", chart.includes("evenYearSlots") && chart.includes("axisX(index, years.length)")],
    ["single-year labels use smaller month abbreviations", chart.includes('month: "short"') && chart.includes("fontSize: 11")],
    ["custom ranges use distinct full-axis DD/MM labels", chart.includes("datePreset == null") && chart.includes("new Set(evenDateSlots") && chart.includes("axisX(index, slots.length)") && chart.includes("${iso.slice(8, 10)}/${iso.slice(5, 7)}")],
    ["short ranges align weekday labels to bar geometry", chart.includes("selectedDayCount <= 7") && chart.includes("weekdayAbbreviation") && chart.includes("x: bar.centerX") && chart.includes("width: bar.width")],
    ["zero-based rounded bars", chart.includes("roundedBarPath") && chart.includes("value) || 0) / yAxis.max")],
    ["seven evenly spaced left-side y-axis labels", chart.includes("const Y_TICK_COUNT = 7") && chart.includes("length: Y_TICK_COUNT") && chart.includes("intervals - index") && chart.includes("const leftPad = 42") && chart.includes("x={2}") && chart.includes('textAnchor="start"')],
    ["average caption clears the histogram", chart.includes("paddingBottom: space.md")],
    ["Milk measure filter has its own row below the average header", chart.includes('headerControl ? <View style={styles.controlRow}>{headerControl}</View> : null') && screen.includes("headerControl={(")],
    ["Milk measure filter reuses connected glass without changing its data", screen.includes('<MilkMeasureSelect key={id} selected={activeMeasure} options={measures}') && screen.includes('onSelect={setMeasure} blurTarget={blurTarget}') && measureSelect.includes('growthDropdownGlass') && measureSelect.includes('minWidth: 128')],
    ["Milk measure menu is a connected trigger-width select", measureSelect.includes('appearance="connectedSelect" variant="select" dimBackdrop={false}') && measureSelect.includes('trigger={({ covered }) => header(false, covered)} header={header(true)}') && !screen.includes('measureMenuOpen')],
    ["Nutrition chart switcher shares Growth's glass checklist", screen.includes('name="tune" size={26} color={colors.nutritionSurface.histogramAccent}') && screen.includes('accessibilityLabel={`Nutrition chart filter, ${chartKeys.length} charts shown`}') && screen.includes("<GlassChartFilterPopover") && chartFilter.includes('appearance="glass"') && chartFilter.includes('dimBackdrop={false}')],
    ["Nutrition chart switches use a white convex knob", chartFilter.includes("material.knob") && chartFilter.includes("styles.knob") && chartFilter.includes('accessibilityRole="switch"')],
    ["Nutrition chart switcher keeps one chart visible", chartFilter.includes("checked && selectedKeys.length === 1") && screen.includes("toggleRequiredKey(current, key, NUTRITION_CHART_KEYS)")],
    ["Nutrition chart visibility follows checked keys", screen.includes("showMilkChart ?") && screen.includes("showFoodChart ?") && screen.includes("styles.foodChart")],
    ["Milk measure label has no redundant prefix", !screen.includes("Milk · {activeMeasure.label}")],
    ["unit label clears the top y-axis value", chart.includes("const chartHeight = 216") && chart.includes("const padTop = 28")],
    ["seven-day threshold selects bars or lines", chart.includes("selectedDayCount > 7") && chart.includes("const lineMode") && chart.includes("!lineMode ? (")],
    ["dashed average line stays in bar mode", chart.includes('strokeDasharray="6 6"') && chart.includes("geometry.yFor(average)")],
    ["latest non-empty bar emphasized", chart.includes("point.value > 0 ? index : found") && chart.includes('bar.latest ? "latest" : "bar"')],
    ["long ranges use Growth-style line treatment", chart.includes("LinearGradient") && chart.includes('strokeWidth={2.5}') && chart.includes('r={7}') && chart.includes('strokeDasharray={lineMode ? "4 4" : undefined}')],
    ["line spans the full plot width", chart.includes("leftPad + (index / (points.length - 1)) * plotW")],
    ["chart accessibility follows its visual type", chart.includes('lineMode ? "line chart" : "bar chart"')],
    ["histogram accents follow bars while long-range charts retain their series color", (screen.match(/color={colors.nutritionSurface.series}/g) || []).length === 2 && chart.includes("stroke={material.histogramAccent}")],
    ["legacy feeding pattern is removed", !screen.includes("const pattern =") && !screen.includes('title="Feeding Pattern"')],
];

let failed = 0;
for (const [name, ok] of checks) {
    console.log(`${ok ? "ok  " : "FAIL"}  ${name}`);
    if (!ok) failed++;
}
console.log(failed ? `\n${failed} of ${checks.length} failed` : `\nall ${checks.length} passed`);
process.exit(failed ? 1 : 0);

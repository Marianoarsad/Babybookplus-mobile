// Run: node utils/search.check.js
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const src = fs.readFileSync(path.join(__dirname, "search.js"), "utf8").replace(/^import .*;\s*/m, "").replace(/export function/g, "function");
const { addRecentSearch, searchSuggestions } = new Function("compareRecordDates", `${src}\nreturn { addRecentSearch, searchSuggestions };`)(require("./compareRecordDates.cjs").compareRecordDates);

assert.deepStrictEqual(addRecentSearch(["Checkup", "MMR"], "  mmr  "), ["mmr", "Checkup"]);
assert.deepStrictEqual(addRecentSearch([], "   "), []);
assert.deepStrictEqual(addRecentSearch(["a", "b", "c"], "d", 3), ["d", "a", "b"]);
assert.deepStrictEqual(
    searchSuggestions([{ title: "MMR", date: "2026-01-01" }, { title: "mmr", date: "2025-01-01" }], ["Vaccines"], 8),
    ["MMR", "Vaccines"],
);
const previous = new Function(`${fs.readFileSync(path.join(__dirname, "search.js"), "utf8").replace(/^import .*;\s*/m, "").replace(/export function/g, "function").replace('compareRecordDates(String(b.date || ""), String(a.date || ""))', 'String(b.date || "").localeCompare(String(a.date || ""))')}\nreturn searchSuggestions;`)();
for (const count of [20, 15000]) {
    const items = Array.from({ length: count }, (_, i) => ({ title: i % 17 ? `Title ${i % 23}` : "  TITLE 1  ", date: ["2026-11-08", "2026-01-02", "November 2, 2026", "", "2025-04-02T10:00:00Z"][i % 5] }));
    const order = items.slice();
    for (const limit of [0, 8, 50]) assert.deepStrictEqual(searchSuggestions(items, ["Fallback", "title 1"], limit), previous(items, ["Fallback", "title 1"], limit));
    assert.deepStrictEqual(items, order, "Suggestions must not reorder source records");
}
console.log("search helpers: ok (sparse, 15000 rows, legacy dates, ties, deduplication, fallbacks)");

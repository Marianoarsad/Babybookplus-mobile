// Equal-width canonical dates differ first at an ASCII digit, so lexical order
// matches locale collation without constructing ICU objects on Android.
const formats = {
    5: /^\d{2}:\d{2}$/,
    8: /^\d{2}:\d{2}:\d{2}$/,
    10: /^\d{4}-\d{2}-\d{2}$/,
    15: /^\d{4}-\d{2}-\d{2}\d{2}:\d{2}$/,
    18: /^\d{4}-\d{2}-\d{2}\d{2}:\d{2}:\d{2}$/,
    20: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/,
    24: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
};
function compareRecordDates(a, b) {
    if (a === b) return 0;
    const format = formats[a.length];
    if (a.length === b.length && format && format.test(a) && format.test(b)) return a < b ? -1 : 1;
    return a.localeCompare(b);
}
module.exports = { compareRecordDates };

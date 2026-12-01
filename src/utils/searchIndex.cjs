/* global performance */
const { compareRecordDates } = require('./compareRecordDates.cjs');
// Yield during full-history work so newer input can cancel obsolete queries.
function* prepareSearch(items) {
    let source = [];
    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        source.push({ item, text: item.searchText.toLowerCase(), date: String(item.date || '') });
        if (i % 128 === 127) yield;
    }
    let target = new Array(source.length), work = 0;
    for (let width = 1; width < source.length; width *= 2) {
        for (let start = 0; start < source.length; start += width * 2) {
            const middle = Math.min(start + width, source.length), end = Math.min(start + width * 2, source.length);
            let left = start, right = middle;
            for (let out = start; out < end; out++) {
                target[out] = left < middle && (right >= end || compareRecordDates(source[left].date, source[right].date) >= 0)
                    ? source[left++] : source[right++];
                if (++work % 128 === 0) yield;
            }
        }
        [source, target] = [target, source];
    }
    return source;
}
function* matchSearch(index, query) {
    const rows = [];
    for (let i = 0; i < index.length; i++) {
        if (index[i].text.includes(query)) rows.push(index[i].item);
        if (i % 128 === 127) yield;
    }
    return rows;
}
function runSearchWork(iterator, complete) {
    let canceled = false, handle;
    const idle = typeof requestIdleCallback === 'function';
    const schedule = work => idle ? requestIdleCallback(work, { timeout: 100 }) : setTimeout(work, 0);
    const step = deadline => {
        if (canceled) return;
        const start = performance.now();
        let next;
        do {
            next = iterator.next();
            if (next.done) { complete(next.value); return; }
        } while (performance.now() - start < 4 && (!deadline || deadline.didTimeout || deadline.timeRemaining() > 0));
        handle = schedule(step);
    };
    handle = schedule(step);
    return () => { canceled = true; if (idle) cancelIdleCallback(handle); else clearTimeout(handle); };
}
module.exports = { prepareSearch, matchSearch, runSearchWork };

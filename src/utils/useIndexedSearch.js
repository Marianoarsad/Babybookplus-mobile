import { useEffect, useState } from "react";
import { prepareSearch, matchSearch, runSearchWork } from "./searchIndex.cjs";
const EMPTY = [];
export default function useIndexedSearch(items, query) {
    const [index, setIndex] = useState(null);
    const [result, setResult] = useState(null);
    useEffect(() => runSearchWork(prepareSearch(items), entries => setIndex({ source: items, entries })), [items]);
    useEffect(() => {
        if (!query || index?.source !== items) return undefined;
        return runSearchWork(matchSearch(index.entries, query), rows => setResult({ index, query, rows }));
    }, [index, items, query]);
    const ready = index?.source === items && result?.index === index && result?.query === query;
    return { results: query && ready ? result.rows : EMPTY, searching: !!query && !ready };
}

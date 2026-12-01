const {frames,summarize,pss,histogram}=require('../scripts/performance/capture.cjs');
test('frame parser skips flagged and incomplete native frames',()=>{
 expect(frames('Flags,IntendedVsync,FrameCompleted\n0,1000000,21000000\n1,1,90000000\n0,0,0')).toEqual([20]);
 expect(summarize([10,20,800])).toMatchObject({count:3,p50:20,p95:800,over16_67ms:2,over700ms:1});
 expect(pss(' TOTAL 12345 42')).toBe(12345);expect(pss(' TOTAL PSS: 54321')).toBe(54321);
 expect(histogram('Total frames rendered: 300\nJanky frames: 55 (18.3%)\n50th percentile: 12ms\n90th percentile: 50ms\n95th percentile: 60ms\n99th percentile: 100ms')).toEqual({total:300,janky:55,p50:12,p90:50,p95:60,p99:100});
 expect(histogram('Total frames rendered: 0\n50th percentile: 4950ms').p50).toBe(null);
});

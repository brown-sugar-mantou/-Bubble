// 把一批工作分給幾個 worker 同時跑：par(__filename, jobs, fn) → 結果陣列（只在主執行緒回傳）
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');const os=require('node:os');
async function par(file,jobs,fn){
  if(!isMainThread){for(const i of workerData)parentPort.postMessage([i,fn(jobs[i])]);return new Promise(()=>{});}
  const k=Math.max(1,Math.min(jobs.length,os.cpus().length)),out=[];
  await Promise.all([...Array(k)].map((_,w)=>new Promise((res,rej)=>{const W=new Worker(file,{workerData:jobs.map((_,i)=>i).filter(i=>i%k===w),argv:process.argv.slice(2)});
    W.on('message',([i,r])=>{out[i]=r;});W.on('error',rej);W.on('exit',res);})));
  return out;
}
module.exports={par};

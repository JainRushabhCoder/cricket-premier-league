import fs from "node:fs/promises";import path from "node:path";import type {AuctionState} from "./types";
const file=path.join(process.cwd(),"data","auction-state.json");
const local=process.env.USE_LOCAL_JSON==="true"||!process.env.GITHUB_TOKEN;
async function ghRead():Promise<{state:AuctionState;sha:string}>{
 const {GITHUB_TOKEN,GITHUB_OWNER,GITHUB_REPO,GITHUB_BRANCH="main",GITHUB_DATA_PATH="auction-state.json"}=process.env;
 if(!GITHUB_TOKEN||!GITHUB_OWNER||!GITHUB_REPO)throw Error("Missing GitHub storage environment variables.");
 const u=`https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_DATA_PATH}?ref=${GITHUB_BRANCH}`;
 const r=await fetch(u,{headers:{Authorization:`Bearer ${GITHUB_TOKEN}`,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},cache:"no-store"});
 if(!r.ok)throw Error(`GitHub read failed: ${r.status}`);const f=await r.json();
 return {state:JSON.parse(Buffer.from(f.content.replace(/\n/g,""),"base64").toString("utf8")),sha:f.sha};
}
export async function readState(){if(local)return JSON.parse(await fs.readFile(file,"utf8")) as AuctionState;return (await ghRead()).state;}
export async function writeState(state:AuctionState){if(local){await fs.writeFile(file,JSON.stringify(state,null,2));return;}
 const {GITHUB_TOKEN,GITHUB_OWNER,GITHUB_REPO,GITHUB_BRANCH="main",GITHUB_DATA_PATH="auction-state.json"}=process.env;const old=await ghRead();
 const r=await fetch(`https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_DATA_PATH}`,{method:"PUT",headers:{Authorization:`Bearer ${GITHUB_TOKEN}`,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},body:JSON.stringify({message:"Update auction state",content:Buffer.from(JSON.stringify(state,null,2)).toString("base64"),sha:old.sha,branch:GITHUB_BRANCH})});
 if(!r.ok)throw Error(`GitHub write failed: ${r.status}. Refresh and retry.`);
}
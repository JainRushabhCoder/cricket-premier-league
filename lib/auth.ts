import {createHmac,timingSafeEqual} from "node:crypto";
import {cookies} from "next/headers";

const COOKIE="cpl_admin_session";
function secret(){const value=process.env.ADMIN_SESSION_SECRET;if(!value||value.length<32)throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters.");return value;}
function signature(value:string){return createHmac("sha256",secret()).update(value).digest("hex");}
export function createSession(){const payload=Buffer.from(JSON.stringify({role:"admin",exp:Date.now()+8*60*60*1000})).toString("base64url");return `${payload}.${signature(payload)}`;}
export function validSession(token:string|undefined){try{if(!token)return false;const [payload,sig]=token.split(".");if(!payload||!sig)return false;const expected=Buffer.from(signature(payload));const actual=Buffer.from(sig);if(expected.length!==actual.length||!timingSafeEqual(expected,actual))return false;const data=JSON.parse(Buffer.from(payload,"base64url").toString());return data.role==="admin"&&data.exp>Date.now();}catch{return false;}}
export async function isAdmin(){return validSession((await cookies()).get(COOKIE)?.value);}
export const sessionCookieName=COOKIE;

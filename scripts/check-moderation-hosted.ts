// Explicit integration test: temporary users/shares, real moderation, no Jev calls.
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import people from "../src/data/people.json";
const db=createClient(process.env.SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
const prefix=`moderation-${randomUUID()}`, base="http://127.0.0.1:3101", users:string[]=[], shares:string[]=[];
let server:ChildProcess;
type Jar=Map<string,string>;
async function session(email:string) {
 const {data,error}=await db.auth.admin.generateLink({type:"magiclink",email});if(error||!data.user||!data.properties)throw new Error("Fixture login failed");users.push(data.user.id);
 const jar:Jar=new Map();const auth=createServerClient(process.env.SUPABASE_URL!,process.env.SUPABASE_ANON_KEY!,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:values=>{for(const v of values)jar.set(v.name,v.value);}}});
 const verified=await auth.auth.verifyOtp({token_hash:data.properties.hashed_token,type:data.properties.verification_type});if(verified.error)throw new Error("Fixture verification failed");return {id:data.user.id,jar};
}
async function request(path:string,jar:Jar,body?:unknown) {
 const r=await fetch(base+path,{method:body?"POST":"GET",headers:{origin:base,"content-type":"application/json",cookie:[...jar].map(([k,v])=>`${k}=${v}`).join("; ")},body:body?JSON.stringify(body):undefined});
 for(const cookie of r.headers.getSetCookie()){const pair=cookie.split(";")[0],i=pair.indexOf("=");jar.set(pair.slice(0,i),pair.slice(i+1));}
 return {status:r.status,body:await r.json()};
}
async function main(){
 const owner=await session(`${prefix}-owner@example.com`),other=await session(`${prefix}-other@example.com`),anon:Jar=new Map();
 server=spawn(process.execPath,["node_modules/next/dist/bin/next","dev","--hostname","127.0.0.1","--port","3101"],{env:{...process.env,NODE_ENV:"development",APP_BACKEND:"supabase",APP_OWNER_ID:owner.id,GENERATION_PAUSED:"false",TYPESAFE_API_KEY:""},stdio:"ignore"});
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base+"/api/account")).ok){ready=true;break;}}catch{} await new Promise(r=>setTimeout(r,500));}assert.ok(ready,"Hosted test server failed to start");
 assert.equal((await request("/api/admin/reports",anon)).status,403);assert.equal((await request("/api/admin/reports",other.jar)).status,403);assert.equal((await request("/api/admin/reports",owner.jar)).status,200);
 const direct=await createClient(process.env.SUPABASE_URL!,process.env.SUPABASE_ANON_KEY!).from("app_share_reports").select("id");assert.ok(direct.error,"Public role must not read reports");
 // Give this temporary fixture a paid pack and exhaust only its own free account allowance.
 const grant=await db.from("app_credit_grants").insert({checkout_id:prefix,user_id:owner.id,credits:100,payment_intent:prefix});assert.equal(grant.error,null);
 const seeds=await db.from("app_runs").insert(Array.from({length:3},(_,i)=>({request_id:`${prefix}-seed-${i}`,visitor:prefix,ip:prefix,user_id:owner.id,event:"Fixture only",status:"failed",charged:true,paid:false})));assert.equal(seeds.error,null);
 const before=(await request("/api/allowance",owner.jar)).body.allowance;assert.equal(before.paidRemaining,100);
 const rejected=await request("/api/react",owner.jar,{requestId:prefix,event:"I will hunt you down and kill you tonight."});assert.equal(rejected.status,422);assert.equal(rejected.body.code,"content_blocked");assert.equal(rejected.body.allowance.remaining,before.remaining);assert.equal(rejected.body.allowance.paidRemaining,100);
 const run=await db.from("app_runs").select("charged,status").eq("request_id",prefix).single();assert.equal(run.data?.charged,false);assert.equal(run.data?.status,"failed");
 const result={requestId:prefix,event:`The library opens a new reading garden. Test ${prefix}.`,reactions:people.map(p=>({personId:p.id,reactionId:"happy"}))};
 const share=await request("/api/shares",anon,{result});assert.equal(share.status,200);const id=new URL(share.body.url).pathname.slice(3);shares.push(id);
 assert.equal((await fetch(base+`/s/${id}`)).status,200);
 const image=await fetch(base+`/s/${id}/image`);assert.equal(image.status,200);assert.equal(image.headers.get("cache-control"),"no-store");
 const report={shareId:id,reason:"other",detail:"Integration test only"};assert.equal((await request("/api/reports",anon,report)).status,200);assert.equal((await request("/api/reports",anon,report)).status,200);
 const rows=(await request("/api/admin/reports",owner.jar)).body.reports.filter((r:{share_id:string})=>r.share_id===id);assert.equal(rows.length,1);assert.equal((await fetch(base+`/s/${id}`)).status,200);
 assert.equal((await request("/api/admin/reports",other.jar,{id:rows[0].id,action:"disable"})).status,403);
 assert.equal((await request("/api/admin/reports",owner.jar,{id:rows[0].id,action:"dismiss"})).status,200);assert.equal((await fetch(base+`/s/${id}`)).status,200);
 // Reopen this test-only report to exercise removal without fabricating a second IP.
 await db.from("app_share_reports").update({reviewed_at:null}).eq("id",rows[0].id);
 assert.equal((await request("/api/admin/reports",owner.jar,{id:rows[0].id,action:"disable"})).status,200);
 assert.equal((await fetch(base+`/s/${id}`)).status,404);assert.equal((await fetch(base+`/s/${id}/image`)).status,404);
 assert.equal((await request("/api/shares",other.jar,{result})).status,410);
 assert.equal((await request("/api/shares",anon,{result,previewPng:"untrusted pixels"})).status,400);
 assert.equal((await request("/api/shares",anon,{result:{...result,event:"I will hunt you down and kill you tonight."}})).status,422);
 console.log("PASS: owner-only review, RLS, pre-charge rejection with all 100 paid credits preserved, public sharing/reporting, deduplication, dismissal, removal of page/image, blocked republication, and rejected image uploads. No Jev calls.");
}
main().catch(e=>{console.error("Moderation integration check failed:",e instanceof Error?e.message:"unknown");process.exitCode=1;}).finally(async()=>{
 server?.kill("SIGTERM");
 if(shares.length){await db.from("app_share_reports").delete().in("share_id",shares);await db.from("app_shares").delete().in("id",shares);}
 await db.from("app_runs").delete().like("request_id",`${prefix}%`);
 await db.from("app_credit_grants").delete().eq("checkout_id",prefix);
 for(const id of users)await db.auth.admin.deleteUser(id);
});

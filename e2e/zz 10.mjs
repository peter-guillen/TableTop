import { chromium } from "@playwright/test";
const b=await chromium.launch({channel:"chrome"});const p=await (await b.newContext({viewport:{width:1280,height:800},baseURL:"http://localhost:5192"})).newPage();p.setDefaultTimeout(8000);p.on("pageerror",e=>console.log("PAGEERR",e.message));p.on("console",m=>m.type()==="error"&&console.log("CONSOLE",m.text().slice(0,300)));p.on("response",r=>r.status()>=400&&console.log(r.status(),r.url()));
const look=async t=>{await p.waitForTimeout(2500);console.log(t,p.url(),(await p.locator("body").innerText()).slice(0,400).replace(/\n+/g," | "))};
await p.goto("/conditions");await look("direct:");
await p.goto("/");await p.getByRole("button",{name:"Game Resources"}).hover();await p.waitForTimeout(400);const l=p.getByRole("link",{name:"Conditions",exact:true});console.log("links",await l.count());await l.first().click();await look("menu:");await p.screenshot({path:"/private/tmp/claude-501/s/923063530555/scratchpad/c.png"});await b.close();

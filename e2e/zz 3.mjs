// Live pages and live game data. Login and one made-up character exist only in this browser; every write is blocked
import { chromium } from "@playwright/test";
const b=await chromium.launch({channel:"chrome"});const page=await (await b.newContext({baseURL:"https://rpgtabletop.netlify.app",viewport:{width:1280,height:1000}})).newPage();page.setDefaultTimeout(10000);
let errs=0;page.on("pageerror",e=>{errs++;console.log("PAGEERROR",e.message)});
const list=async n=>{const j=await (await page.request.get("/api/"+n)).json();return Array.isArray(j)?j:Object.values(j).find(Array.isArray)};
const [items,species,bgs,profs]=await Promise.all(["items","species","backgrounds","professions"].map(list));const id=(l,n)=>l.find(x=>x.name===n)._id;
const gear=["Longsword","Kite Shield","Steel Mail","Family Seal"].map(n=>({item:id(items,n),quantity:1}));
const c={_id:"a".repeat(24),userId:"x",identity:{name:"Check"},mode:"classed",origin:{species:id(species,"Human"),background:id(bgs,"Noble")},archetype:{profession:id(profs,"Knight")},progression:{level:1,claimedLevel:0,powerSlots:{spells:3,traits:3}},stats:{resources:{mom:0}},inventory:gear,equipment:{weapons:{mainHand:gear[0].item,offHand:gear[1].item},armor:gear[2].item,accessories:[]},powers:{spells:[],traits:[]},skillRanks:[{skill:"stealth",ranks:1}],createdAt:"2026-12-10T00:00:00Z",updatedAt:"2026-12-10T00:00:00Z"};
await page.route("**/api/**",async r=>{const q=r.request(),p=new URL(q.url()).pathname;if(q.method()!=="GET")return r.abort();if(/\/me$/.test(p))return r.fulfill({json:{_id:"x",username:"check",role:"admin",permissions:["content:edit","content:delete","characters:play"]}});if(p.includes("/api/characters"))return r.fulfill({json:p.endsWith("/characters")?[c]:c});return r.continue();});
const ks=id(items,"Kite Shield");
for(const u of ["/","/rules","/items","/powers","/species","/backgrounds","/professions","/articles","/items/"+ks,"/items/"+ks+"/edit","/characters","/characters/"+c._id,"/characters/"+c._id+"/edit","/characters/create"]){await page.goto(u);await page.waitForLoadState("networkidle");const t=await page.locator("body").innerText();console.log(/Critical Fail|something went wrong|failed to load|Error loading/i.test(t)?"BROKEN":"ok",u.replace(ks,"KITE"),t.length);
 if(u.includes(c._id)&&!u.endsWith("edit"))await page.screenshot({path:"/private/tmp/claude-501/s/923063530555/scratchpad/live-sheet.png",fullPage:true});}
try{await page.goto("/characters/create");await page.locator("select",{hasText:"Select species"}).selectOption("Human");await page.locator("select",{hasText:"Select background"}).selectOption("Noble");await page.locator("select",{hasText:"Select class"}).selectOption("Knight");
await page.getByRole("button",{name:"Inventory",exact:true}).click();console.log("new Knight carries:",await page.getByRole("button",{name:/^Remove /}).evaluateAll(x=>x.map(e=>e.ariaLabel.slice(7))));
await page.getByRole("button",{name:"Skills",exact:true}).click();console.log(await page.getByText(/left to spend/).innerText());}catch(e){console.log("FAIL",e.message.slice(0,300))}
console.log("page errors:",errs);await b.close();

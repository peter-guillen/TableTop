// Read only: login faked in this browser only, writes blocked
import { chromium } from "@playwright/test";
const b=await chromium.launch({channel:"chrome"});const page=await (await b.newContext({baseURL:"https://rpgtabletop.netlify.app"})).newPage();
page.on("pageerror",e=>console.log("PAGEERROR",e.message));
await page.route("**/api/**",async r=>{const q=r.request();if(q.method()!=="GET")return r.abort();if(/\/me$/.test(new URL(q.url()).pathname))return r.fulfill({json:{_id:"x",username:"check",role:"admin",permissions:["content:edit","content:delete"]}});return r.continue();});
await page.goto("/items/6b19fe4bce255c50a475b3ce/edit");await page.waitForTimeout(6000);
console.log("live editor opens:",await page.getByRole("button",{name:"Add Modifier"}).count()===1);
await b.close();

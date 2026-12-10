import { chromium } from "@playwright/test";
const b=await chromium.launch({channel:"chrome"});const page=await (await b.newContext({baseURL:"https://rpgtabletop.netlify.app"})).newPage();let n=0;page.on("request",r=>r.url().includes("/api/")&&n++);page.on("pageerror",e=>console.log("PAGEERROR",e.message));
await page.goto("/articles");await page.waitForTimeout(6000);console.log("visitor /articles: api requests",n,"|",(await page.locator("body").innerText()).slice(0,260).replace(/\n+/g," | "));
await page.goto("/login");await page.waitForTimeout(2000);console.log("login page:",await page.getByRole("button",{name:/demo/i}).count()===1);await b.close();

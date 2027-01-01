import { test, expect } from "@playwright/test";
import { seedAcademicOperationsBrowser, disconnectAcademicBrowserDatabases } from "@tests/helpers/academic-operations-browser";
let fixture:Awaited<ReturnType<typeof seedAcademicOperationsBrowser>>;
test.beforeAll(async()=>{fixture=await seedAcademicOperationsBrowser()});
test.afterAll(disconnectAcademicBrowserDatabases);

async function login(page:import("@playwright/test").Page,role:"student"|"lecturer"){
 await page.goto("/login");
 await page.locator("#login-email").fill(fixture[role].email);
 await page.locator("#login-password").fill(fixture[role].password);
 await page.getByRole("button",{name:"Sign in",exact:true}).click();
 await expect(page).not.toHaveURL(/\/login/,{timeout:60000});
}
async function checkSegmentFilters(page:import("@playwright/test").Page) {
 const region = page.getByRole("region",{name:"Timetable filters and results"});
 await page.route("**/e-learning/timetable",async route=>{if(route.request().method()==="POST") await new Promise(resolve=>setTimeout(resolve,500));await route.continue();});
 await region.getByRole("combobox",{name:"Day",exact:true}).click();
 const otherDay = new Date().getUTCDay() === 0 ? "MONDAY" : "SUNDAY";
 await page.getByRole("option",{name:otherDay,exact:true}).click();
 // A document marker survives filtering and resetting only if the page stays mounted.
 await page.evaluate(()=>{document.documentElement.dataset.timetableCheck="mounted";});
 const url=page.url();
 await region.getByRole("button",{name:"Filter",exact:true}).click();
 await expect(region.getByRole("status")).toHaveText("Loading timetable…");
 await expect(region).toHaveAttribute("aria-busy","false");
 await expect(region.getByRole("heading",{name:"No matching lecture entries"})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.dataset.timetableCheck)).toBe("mounted");
 expect(page.url()).toBe(url);
 await region.getByRole("button",{name:"Reset filters",exact:true}).click();
 await expect(region.getByRole("status")).toHaveText("Loading timetable…");
 await expect(region).toHaveAttribute("aria-busy","false");
 await expect(region.getByText("Teaching Room A").first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.dataset.timetableCheck)).toBe("mounted");
 await page.unroute("**/e-learning/timetable");
}
async function checkAnnouncementFilters(page:import("@playwright/test").Page, role:"student"|"lecturer") {
 await page.route("**/e-learning/announcements?*",async route=>{await new Promise(resolve=>setTimeout(resolve,500));await route.continue();});
 const filters=page.getByRole("region",{name:"Announcement filters"});
 const results=page.getByRole("region",{name:"Announcement results"});
 await page.evaluate(()=>{document.documentElement.dataset.announcementCheck="mounted";});
 await filters.getByRole("link",{name:"Staff (DAPU)",exact:true}).click();
 await expect(results.getByRole("status")).toHaveText("Loading announcements…");
 await expect(results).toHaveAttribute("aria-busy","false");
 await expect(filters.getByRole("link",{name:"Staff (DAPU)",exact:true})).toHaveAttribute("aria-current","page");
 expect(await page.evaluate(()=>document.documentElement.dataset.announcementCheck)).toBe("mounted");
 if(role==="lecturer") {
  await expect(results.getByRole("heading",{name:"Staff timetable update",exact:true})).toBeVisible();
  await filters.getByRole("link",{name:"Clear filters",exact:true}).click();
  await expect(results).toHaveAttribute("aria-busy","false");
  await filters.getByRole("link",{name:"My announcements",exact:true}).click();
  await expect(results.getByRole("status")).toHaveText("Loading announcements…");
  await expect(results.getByRole("heading",{name:"Welcome to your semester",exact:true})).toBeVisible();
 } else {
  await expect(results.getByText("No matching announcements on this page.")).toBeVisible();
 }
 await filters.getByRole("link",{name:"Lecturer",exact:true}).click();
 await expect(results).toHaveAttribute("aria-busy","false");
 await expect(results.getByRole("heading",{name:"Welcome to your semester",exact:true})).toBeVisible();
 await filters.getByRole("link",{name:"Unread",exact:true}).click();
 await expect(results).toHaveAttribute("aria-busy","false");
 if(role==="student") await expect(results.getByText("No matching announcements on this page.")).toBeVisible();
 await filters.getByRole("link",{name:"All",exact:true}).click();
 await expect(results).toHaveAttribute("aria-busy","false");
 await expect(results.getByRole("heading",{name:"Welcome to your semester",exact:true})).toBeVisible();
 await filters.getByRole("link",{name:"HOD",exact:true}).click();
 await expect(results).toHaveAttribute("aria-busy","false");
 await expect(results.getByText("No matching announcements on this page.")).toBeVisible();
 await filters.getByRole("link",{name:"Clear filters",exact:true}).click();
 await expect(results).toHaveAttribute("aria-busy","false");
 await expect(results.getByRole("heading",{name:"Welcome to your semester",exact:true})).toBeVisible();
 await page.unroute("**/e-learning/announcements?*");
}
test("student learns before registration and uses announcements, timetable and persistent theme",async({page})=>{
 const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
 await login(page,"student");
 await page.goto("/student/e-learning");
 await expect(page.getByRole("heading",{name:"Academic Timelines"})).toBeVisible();
 await expect(page.getByText("UPCOMING",{exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Recent Announcements",exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Today's Timetable",exact:true})).toBeVisible();
 await expect(page.getByTestId("today-class").filter({hasText:fixture.courseCode})).toBeVisible();
 await page.screenshot({path:".local/academic-student-overview.png",fullPage:true});
 await page.goto("/student/e-learning/my-learning");
 await expect(page.getByTestId("course-card").filter({hasText:fixture.courseCode,visible:true})).toBeVisible();
 await page.goto("/student/e-learning/study-zone");
 await expect(page.getByText(fixture.courseCode,{exact:false}).first()).toBeVisible();
 await page.goto("/student/e-learning/my-courses");
 await expect(page.getByRole("heading",{name:"My Courses",exact:true})).toBeVisible();
 await page.getByRole("link",{name:"View Course Registration",exact:true}).click();
 await expect(page).toHaveURL(new RegExp("course-control/registration$"));
 await expect(page.getByRole("heading",{name:"Course Registration",exact:true})).toBeVisible();
 await expect(page.getByTestId("registration-deadline")).toContainText("Registration opens in");
 await expect(page.getByTestId("registration-deadline")).toContainText("Seconds");
 await page.screenshot({path:".local/academic-course-registration.png",fullPage:true});
 await page.goto("/student/e-learning/course-control/registration-status");
 await expect(page.getByRole("heading",{name:"Registration History",exact:true})).toBeVisible();
 await page.goto("/student/e-learning/applications");
 await expect(page).toHaveURL(/my-courses$/);
 await page.goto("/student/e-learning/announcements");
 await expect(page.getByRole("heading",{name:"Welcome to your semester"})).toBeVisible();
 if(await page.getByRole("button",{name:"Mark as read",exact:true}).count()) await page.getByRole("button",{name:"Mark as read",exact:true}).first().click();
 await expect(page.getByRole("button",{name:"Mark as read",exact:true})).toHaveCount(0);
 await page.reload();
 await expect(page.getByRole("heading",{name:"Welcome to your semester"})).toBeVisible();
 await checkAnnouncementFilters(page,"student");
 await page.goto("/student/e-learning/timetable");
 await expect(page.getByText("Teaching Room A").first()).toBeVisible();
 await checkSegmentFilters(page);
 await page.getByRole("button",{name:"list view",exact:true}).click();
 await expect(page.getByText("Teaching Room A").first()).toBeVisible();
 await page.goto("/student/e-learning/calendar");
 await expect(page.getByText("No published academic calendar is available for this period.").filter({visible:true})).toBeVisible();
 await page.getByRole("link",{name:"Open your profile"}).click();
 await expect(page.getByRole("heading",{name:"Profile",exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Dark",exact:true}).click();
 await expect(page.locator(".dapu-theme:visible")).toHaveAttribute("data-theme","dark");
 await page.reload();
 await expect(page.locator(".dapu-theme:visible")).toHaveAttribute("data-theme","dark");
 await page.screenshot({path:".local/academic-profile-desktop.png",fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.getByRole("button",{name:"Open menu",exact:true}).click();
 await expect(page.getByRole("navigation",{name:"E-Learning"}).getByRole("link",{name:"Announcements",exact:true})).toBeVisible();
 await page.screenshot({path:".local/academic-student-mobile.png",fullPage:true});
 expect(errors).toEqual([]);
});
test("lecturer receives independent announcement tools and only assigned timetable choices",async({page})=>{
 await login(page,"lecturer");
 await page.goto("/faculty/e-learning/announcements");
 await page.getByText("Compose announcement",{exact:true}).click();
 await expect(page.getByText("Students in my assigned courses",{exact:true})).toBeVisible();
 await expect(page.getByRole("checkbox").filter({visible:true})).toHaveCount(1);
 await checkAnnouncementFilters(page,"lecturer");
 await page.goto("/faculty/e-learning/timetable");
 await expect(page.getByText("Teaching Room A").first()).toBeVisible();
 await checkSegmentFilters(page);
 await page.goto("/faculty/e-learning/profile");
 await expect(page.getByRole("heading",{name:"Profile",exact:true})).toBeVisible();
});

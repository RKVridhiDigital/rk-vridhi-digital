# Google Sheet + Gmail lead setup (5 minutes) - ZAROORI: ads se pehle

Sheet mein 2 tab banenge: **Leads** (naam + number wale, email bhi aati hai) aur **Events** (anonymous funnel steps, email nahi aati).
Kya hoga: website ki har form (assessment result form bhi) (Start Your Journey + saare 22 blog pages) ka lead pehle rakesh8972@gmail.com par email aayega,
phir Google Sheet mein row banegi. Kuch fail hua to "LEAD ALERT" email poore raw data ke saath aayegi.

1. Gmail rakesh8972@gmail.com se Google Sheets mein naya sheet banao (naam: "RK Vridhi Leads").
2. Extensions > Apps Script. Purana code delete karke `google-apps-script.gs` ka poora code paste karo. Save.
3. Function dropdown se `testLead` chuno > Run. Permissions Allow karo (Sheets + Gmail). Check: "Leads" tab mein 1 test row + inbox mein email.
4. Deploy > New deployment > type: Web app. Execute as: **Me**. Who has access: **Anyone**. Deploy. Web app URL copy karo (https://script.google.com/macros/s/.../exec).
5. `js/lead.js` mein `var ENDPOINT = "";` ke andar woh URL paste karo. Site upload karo. (Sirf yahi ek jagah.)
6. Live site par ek test lead bhejo (Start Your Journey form + ek blog form). Sheet row + email dono aani chahiye.
7. **Daily report (leakage check):** Apps Script > Triggers (clock icon) > Add trigger > function `dailySummary` > Time-driven > Day timer. Roz email aayegi: kitne assessment shuru/complete hue, WhatsApp/call clicks, aur kitne leads mile.
8. Code badalne par: Deploy > Manage deployments > Edit > New version.

Ads source: `?utm_source=google&utm_campaign=...` wale links se aaya lead Source/Campaign/Click ID columns ke saath save hota hai.
Notes: free Gmail ki MailApp limit ~100 emails/day. Honeypot spam rokta hai.

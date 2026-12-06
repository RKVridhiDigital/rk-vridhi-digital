# Tracking events (Step 7)

Route: every event is a `dataLayer.push`. Nothing calls `gtag('event')`, so no event can be counted by both GA4-direct and GTM.
Shared script: `js/tracking.js` (all 42 pages). Quiz: `js/assessment.js`. Journey page: `js/journey.js`.
No personal data (name, phone, email, message) is ever pushed.

Every event also carries `page_location`. Click events from tracking.js carry `page_type` (homepage, service, blog, journey, or the page name) and `cta_location` (header, footer, floating, page, growth_strip).

| Event | Fires when | Extra params |
|---|---|---|
| assessment_start | first quiz answer (or quiz opened via ?goal= deep link, then `prefilled: yes`) | assessment_location |
| assessment_step | each of the 3 questions, once | step_number 1-3, step_name, step_value, goal, budget, market |
| assessment_complete | all 3 answered by the visitor (once) | goal, budget, market, recommended |
| recommendation_view | a recommendation is shown (also on Start Journey with carried answers) | recommended, goal, budget, market, carried |
| package_click / service_click | links inside the quiz result | package_name / service_name |
| click_whatsapp (+ contact_intent) | any wa.me link, incl. quiz "Send this plan" | cta_name, cta_location, contact_method |
| click_phone (+ contact_intent) | any tel: link | cta_location |
| click_email (+ contact_intent) | any mailto: link | cta_location |
| consultation_click | links whose data-event contains "consultation" or "quote" | cta_name, destination |
| service_click | links with data-event about a service/explore/automation level | service_name, cta_name |
| cta_click | other links with data-event or data-cta (growth_strategy_click, start_journey_click...) | cta_name, destination |
| select_service | homepage cards with data-service | service_name |
| generate_lead | consultation form submitted (Start Journey, and now every blog page) | service_name, contact_method |

Naming note: spec names `whatsapp_click` / `call_click` map to the existing `click_whatsapp` / `click_phone`. Existing names were kept so current GTM triggers keep working; no duplicate alias events are fired.

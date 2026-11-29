# Take a break and LFP time (Daniel, WhatsApp, 29 Nov 2026, 10:19–10:24 AM)

Ani asked: "what are the reason and use cases for this button?" (the Take a break button in the portal's top bar).

Daniel:
- LFP = scheduled patients in time blocks (typically). The doctor is paid for volume (number of patients seen) and for time (how long it takes to see them), but only for the actual time.
- Volume takes care of itself: a fee code is submitted for each patient. The question is how to keep track of time.
- The easiest approach right now: Dr. Pannozzo is booked for 35 patients between 9:00 AM and 5:00 PM, with 12:00 noon scheduled as a break.
- "We will likely, though I am not certain, start from the following: 8 hours − 1 hour × 60 minutes. Then divide that out for the time units, then multiply the hourly rate."

Daniel, continued (10:25–10:41 AM):
- "There you go. That is it." (the base case: booked hours − scheduled break, × 60 minutes, into time units, × the hourly rate).
- If the doctor gets distracted and does something the system doesn't capture, they take a break. The break subtracts that time from the base case. Or the system keeps track of time the doctor isn't working, even when the scheduler presumes they are.
- It is a quick and easy way: the system keeps track of the time and subtracts it from the total. The doctor signs off. "That is one way."
- Irrelevant for the FFS model. Only LFP.
- His MOAs will use Claude ("Dolly + Claude = Claudy").
- CEDAR is the doctor's clinical AI and will handle everything: Claude plus data from the Ministry. He wants to apply for the system to be a medical device and see if it can do medicine. UI/UX is arranged for maximum independence of CEDAR: CEDAR does everything automatically (a form comes in, CEDAR has already completed it). The display shown to the doctor is simplified, as per PLIS, and CEDAR is "the angel on the doctor's shoulder".

## What it means
- Starting point (tentative): paid time = scheduled hours − scheduled break. 9:00–5:00 with a 1-hour noon break = 7 h = 420 minutes = 28 units of 15 minutes × the unit rate.
- Take a break exists so that time the doctor is not working inside the schedule (an unscheduled break) comes off that baseline: time is not payable for breaks (payment schedule, section 29).
- Today the portal's Admin › Today builds the day from activity blocks (direct care, indirect care, clinical administration, breaks, gaps), with a 12:00–12:45 lunch in the schedule. Daniel's starting approach is simpler: the schedule is the baseline, breaks come off it.

## Built (29 Nov, physician.html)
- Admin › Today starts with **Base case**: Booked 9:00 AM to 5:00 PM (35 patients, 480 minutes) − scheduled break 12:00 to 1:00 PM (60) − breaks taken with Take a break (a demo 15-minute break at 2:40 PM) = 405 minutes → 27 units × $33.39 = $901.53. A break taken live comes off at once.
- The demo day follows the example: clinic 9:00 to 12:00 and 1:00 to 5:00, lunch at noon; work outside the booked hours (panel review at 8:00, privacy officer and record management after 5:40, inbox in the evening) stays as its own blocks.
- "Confirm" became "Sign off" (Sign off today, Sign off and send time claims, To sign off / Signed off).
- Take a break shows only for LFP doctors; with fee-for-service it is hidden.
- Not built: Simple detecting time not worked inside the schedule on its own (the idle-gap rule still applies only to timed admin sittings).

## To raise with Daniel
- Cedar "juiced on data from the Ministry": the BC Vendor Participation Agreement (20 Oct) bars using Province data to train AI. Using it at run time for a patient's care may be fine; training on it is not. Worth checking before the medical-device application.
- A medical-device application (Health Canada, software as a medical device) will need the clinical risk log, intended use and the doctor's oversight written down; today the design keeps the doctor signing every clinical action.

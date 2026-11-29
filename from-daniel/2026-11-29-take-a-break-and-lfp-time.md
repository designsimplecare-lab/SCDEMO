# Take a break and LFP time (Daniel, WhatsApp, 29 Nov 2026, 10:19–10:24 AM)

Ani asked: "what are the reason and use cases for this button?" (the Take a break button in the portal's top bar).

Daniel:
- LFP = scheduled patients in time blocks (typically). The doctor is paid for volume (number of patients seen) and for time (how long it takes to see them), but only for the actual time.
- Volume takes care of itself: a fee code is submitted for each patient. The question is how to keep track of time.
- The easiest approach right now: Dr. Pannozzo is booked for 35 patients between 9:00 AM and 5:00 PM, with 12:00 noon scheduled as a break.
- "We will likely, though I am not certain, start from the following: 8 hours − 1 hour × 60 minutes. Then divide that out for the time units, then multiply the hourly rate."

## What it means
- Starting point (tentative): paid time = scheduled hours − scheduled break. 9:00–5:00 with a 1-hour noon break = 7 h = 420 minutes = 28 units of 15 minutes × the unit rate.
- Take a break exists so that time the doctor is not working inside the schedule (an unscheduled break) comes off that baseline: time is not payable for breaks (payment schedule, section 29).
- Today the portal's Admin › Today builds the day from activity blocks (direct care, indirect care, clinical administration, breaks, gaps), with a 12:00–12:45 lunch in the schedule. Daniel's starting approach is simpler: the schedule is the baseline, breaks come off it.

## Built
Nothing yet. Proposed to Ani: show the schedule baseline at the top of Admin › Today (booked hours − scheduled break − breaks taken → minutes → units × rate), with the activity blocks below as the evidence, and the demo lunch moved to 12:00–1:00 PM.

# ImmersEE preliminary evaluation

## Phase 10 evaluation addendum

Use the [release evidence](docs/phase-10-3/REPORT.md) to separate automated coverage from participant observations. With consent, assign a short subset of these tasks.

1. Find a motor lesson, select a component, enter and exit focus, then verify that the selection persists. Repeat in lightweight view on a device without WebGL.
2. Change the transmission simulation voltage and check the matching diagram. Ask a follow-up using the Tutor and compare the explanation with one expanded citation. Avoid personal information. Record whether the response was reference-based or AI-assisted.
3. Record synthetic readings in a guided lab. Leave and return through My Learning, complete the task and inspect the CSV and print preview.
4. Find a calculator by topic, change an example, verify units and locate a related definition in the glossary. Reopen a bookmark after reload.

Record completion, assistance requested, unexpected resets, clipped controls and the tester’s own comments. Include physical Android and iOS devices, touch and keyboard-only navigation, screen readers, device rotation, low bandwidth and graphics fallback. A qualified reviewer should independently evaluate formulas, model abstractions, readings, question explanations and English, Filipino and Taglish citations. Automated checks do not establish educational validity, accessibility conformance or learning gains.

Plan a voluntary session with approximately 25 students. Invite five institutions to consider a demonstration or follow-up review under their own approval process. Obtain any required consent and institutional approvals before recruitment. Explain the tasks, the data collected, who will see it, and how long it will be kept. Participants may skip questions or leave the session. The activity concerns the usability of a virtual learning tool.

Assign a short participant code on the evaluator’s worksheet. Record broad device and browser details and relevant usability observations. Keep contact and consent records separate if the institution requires them. Use a fresh browser profile for the exercise and leave the optional report name blank. Share only participant-approved notes or anonymized exports.

## Participant tasks

| Task | What completion looks like |
| --- | --- |
| Find a learning pathway | Open the Power Systems pathway and locate its suggested starting lesson. |
| Run a transformer experiment | Make a prediction, record two distinct settings, explain the model relationship, and complete its assessment. |
| Review a report | Find the completed experiment in My Learning. Open the report and download its observation CSV. Find the simulated results and limitations. |
| Identify a component | Choose a motor component on the cutaway and read its feedback. Repeat a question using the component list or the studio-preview alternative. |
| Inspect a waveform | Use the oscilloscope probe, change frequency, and explain what happens to the period at constant amplitude. |
| Resume learning | Bookmark a lesson, refresh a direct link, and resume or review the saved task from My Learning. |

Allow participants to refer to built-in hints, the glossary and the source panel. Log whether they completed each assigned task independently, completed it with help, left it incomplete, or skipped it. A task recorded as completed should meet the observable criterion in the table. Record only useful technical context and specific difficulties.

## Questionnaire

Use a five-point scale from strongly disagree (1) to strongly agree (5), with a separate option to skip. Ask for one example or improvement in each section.

| Area | Prompts |
| --- | --- |
| Usability | I could find the next step. I could operate the model or its component list. I could recover my saved work after a refresh. |
| Educational clarity | I could explain why a trial reading changed. I could distinguish synthetic observations from physical measurements. The component feedback helped me connect the part to its function. |
| Satisfaction | I was satisfied with this session overall. I would use ImmersEE as a supplement to electrical engineering study. |
| Technical performance | The model or fallback appeared in a reasonable time. The text and controls were readable on my screen. The graph and controls responded to my input. |

In follow-up notes, ask which control or explanation caused the most trouble, what the learner expected, and which screen helped them reach the correct interpretation. Avoid asking participants for unrelated personal details.

## Proposed targets and reporting

| Indicator | Calculation | Proposed target | Observed numerator | Observed denominator | Result |
| --- | --- | --- | --- | --- | --- |
| Product acceptance | Ratings of 4 or 5 for “I would use ImmersEE as a supplement” / valid responses to that item | ≥70% | | | |
| Assigned activity completion | Assigned tasks that met the completion criterion / assigned tasks | ≥80% | | | |
| Overall satisfaction | Ratings of 4 or 5 for “I was satisfied with this session overall” / valid responses to that item | ≥70% | | | |
| Institutional interest | Institutions that request an agreed follow-up / institutions approached | ≥2 of 5 | | | |

Record sample size, missing responses, device mix, assistance levels, recurring issues, and any departures from the plan. Treat these measures as early product feedback. The table contains targets and fields for future observations.

## Physical-device checklist

| Device | Browser and interaction to verify |
| --- | --- |
| Android phone | Chrome, one-finger orbit, pinch zoom, scrolling past the viewer, orientation change, CSV share |
| iPhone | Safari, touch controls, viewport resizing, reduced motion, print or PDF through the system share flow |
| Tablet | Portrait and landscape with touch and an external keyboard where available |
| Windows laptop | Edge or Chrome and Firefox, keyboard focus order, pointer controls and file import/export |
| Lower-performance device | WebGL fallback, label readability, playback responsiveness and progress persistence |

On each device use Wi-Fi and a constrained connection when feasible. Record three cold starts for the homepage, generator, and oscilloscope. Note first visible lesson content, first callout or fallback, response to controls, and signs of memory pressure. Check refresh on a lesson, a lab and a report. Check keyboard focus, both themes, enlarged text, and reduced motion. Record the actual device and browser separately from any automated engine result.

Independent instructor and physical-device reviews are pending. [Instructor review materials](INSTRUCTOR_REVIEW.md)

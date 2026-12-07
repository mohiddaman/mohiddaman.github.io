/* Site content. Edit this file, not the HTML.
   Rules (from the ACTIVITIES project):
   - Use the exact wording in the activity files. No invented numbers.
   - Name a person or organisation only once they have agreed (see "people" at the bottom).
   - confirm: true marks a line still waiting on an answer; it shows a small "to confirm" tag. Remove before launch.
   - stage: "finished" | "ongoing" | "demo" | "planned" | null. null means the activity file doesn't say yet; the site shows "Stage unknown".
     It comes only from the Stage line in the activity file. stageConfirm: true when the file still asks to confirm it.
   - Empty strings ("") are facts still missing from the activity files. The site leaves them empty. Never fill them in here without the file.
   - Evidence: only proofs with a url or a preview appear on the proofs page. Upload status is never shown to readers. */
window.SITE = {
  name: "Mohid Daman Khan",
  problem: "The information existed. It just didn’t travel.",
  intro: "In the villages my family comes from, doctors, schools and even maps exist on paper but don’t reach people.",
  updated: "December 2026",
  siteUrl: "",   // the live address once the .me domain is set up, e.g. "https://name.me". Used on the printable list.


  /* One entry per key, in keypad order. Wording from the activity files (activities/01-…10-… in the project).
     label: the short name printed on the key (7 letters max). line: the one line in the home list.
     did: "what I did" in the plain list. key: which result the plain list shows.
     place: where it sits on the sketch map (x 0–1280, y 0–400; Multan old city is at 640, 330). edge: "left"/"right" = an arrow off the map. */
  activities: [
    { id: "01", label: "MATHS", short: "OLYMPIADS", title: "Maths olympiads", grades: "Grades 9–12", hours: "18 hrs/week, 18 weeks/year",
      stage: null, stageConfirm: true,
      line: "Represented Pakistan at the International Tournament of Young Mathematicians.",
      did: "Competitor, Pakistan team member at ITYM, and head of the LGS team at ACCA Fintastic.",
      role: "Competitor; Pakistan team member at ITYM; head of the LGS team at ACCA Fintastic.",
      summary: "Maths competitions at national and international level.",
      results: [
        { text: "Silver medal, National Tournament of Young Mathematicians", proof: "P01-01" },
        { text: "Represented Pakistan at the International Tournament of Young Mathematicians", proof: "P01-02" },
        { text: "ICAP National Maths Competition: 1st in round one (3,000+ students), reached the national grand final", proof: "P01-03" },
        { text: "Led the school’s ACCA Fintastic team", proof: "P01-04" }
      ], key: 0,
      place: { x: 30, y: 260, text: "Competitions", edge: "left", confirm: true } },
    { id: "02", label: "HEALTH", short: "HEALTH STUDY", title: "Health access study", grades: "Grade 11 (break)", hours: "12 hrs/week, 10 weeks/year", caseId: "health-study",
      stage: null, stageConfirm: true,
      line: "Timed routes from 45 settlements to care, counting only a doctor actually on duty.",
      did: "Lead researcher and data analyst. I timed routes from 45 settlements and compared them with what households do when pain begins.",
      role: "Lead researcher and data analyst, with an academic supervisor.",
      summary: "How far rural households really are from care, counting only a doctor actually on duty, not one listed on the register.",
      results: [
        { text: "Timed routes from 45 settlements", proof: "P02-01" },
        { text: "From 64% of settlements, the trip took over two hours", proof: "P02-02" }
      ], key: 0,
      place: { x: 1100, y: 255, text: "Settlements and the nearest doctor on duty" } },
    { id: "03", label: "POOCHHO", short: "POOCHHO", title: "Poochho health line", grades: "Grades 11–12", hours: "13 hrs/week, 26 weeks/year", caseId: "poochho",
      stage: "ongoing", stageConfirm: true, stageNote: "Built and running",
      line: "A health line on any basic phone: give a missed call, and it calls back with advice in Saraiki or Urdu.",
      did: "Developer and field tester. A caller gives a missed call, and the line calls back with recorded advice in Saraiki or Urdu on pain and where to go for care. It never diagnoses or names a medicine.",
      role: "Developer and field tester.",
      summary: "Give a missed call from any basic phone and the line calls back with advice in Saraiki or Urdu: what to do about pain and where to go for care. It never diagnoses.",
      results: [
        { text: "450 callers so far", proof: "P03-04", confirm: true },
        { text: "In field testing, 31 of 40 callers went to the care it pointed them to", proof: "P03-05", confirm: true },
        { text: "Every script signed off by a clinician before it went out", proof: "P03-02" }
      ], key: 0,
      place: { x: 930, y: 175, text: "Any basic phone, by missed call" } },
    { id: "04", label: "SCHOOL", short: "SCHOOL STUDY", title: "School conditions study", grades: "Grade 12 (break)", hours: "12 hrs/week, 14 weeks/year", caseId: "school-study",
      stage: null, stageConfirm: true,
      line: "Surveyed 50+ rural schools on roof, walls, toilet and water, and set each against attendance by gender.",
      did: "Research paper author and surveyor, with a university professor. I surveyed rural schools on roof, walls, toilet and water, then set each against attendance by gender.",
      role: "Author and surveyor, working with a university professor.",
      summary: "Does the state of a rural school building explain why girls attend less than boys?",
      results: [
        { text: "Surveyed 50+ rural schools on roof, walls, toilet and water", proof: "P04-03" },
        { text: "A working toilet predicted 9 points of the gap in girls’ attendance", proof: "P04-04" }
      ], key: 1,
      place: { x: 250, y: 300, text: "Rural schools in the study" } },
    { id: "05", label: "COUNCIL", short: "COUNCIL", title: "Student council", grades: "Grades 9–12", hours: "8 hrs/week, 40 weeks/year",
      stage: "ongoing", stageConfirm: true,
      line: "Represented students to the school and ran a monthly forum where they raised problems.",
      did: "Prefect, then Student Body Head. I represented students to the school and ran a monthly forum where students raised problems.",
      role: "Prefect, then Student Body Head.",
      summary: "Represented students to the school and ran a monthly forum where they raised problems.",
      results: [
        { text: "Represented 250+ students", proof: "P05-01" },
        { text: "The monthly prefect-student forum led to 5 water coolers and more sports-ground hours", proof: "P05-02" },
        { text: "Ran 9 events and trained 14 prefects", proof: "P05-03" }
      ], key: 1,
      place: { x: 430, y: 282, text: "My school: student council" } },
    { id: "06", label: "CS+MATH", short: "CS CLUB", title: "CS at LGS & Maths Community", grades: "Grades 10–12", hours: "9 hrs/week, 20 weeks/year",
      stage: "ongoing",
      line: "Founded the school’s computer science club, and a free maths group for students who couldn’t pay for academies.",
      did: "Founder and president of CS at LGS; founder of the Maths Community. The club runs Arduino and Python workshops and team projects. In the Maths Community I posted worked solutions and answered questions.",
      role: "Founder and president of the club; founder of the Maths Community.",
      summary: "The school’s computer science club, and a free maths group for students who couldn’t pay for academies.",
      results: [
        { text: "Arduino and Python workshops; 6 projects finished", proof: "P06-01" },
        { text: "Maths Community grew to about 150 students from nine schools", proof: "P06-03", confirm: true }
      ], key: 0,
      place: { x: 470, y: 322, text: "My school: CS club" } },
    { id: "07", label: "JALLU", short: "JALLU WALI", title: "Reopening the Jallu Wali school", grades: "Grades 11–12", hours: "10 hrs/week, 16 weeks/year", caseId: "jallu-wali",
      stage: "finished", stageConfirm: true,
      line: "Redesigned a padlocked primary school in my father’s village. It reopened with 20 enrolled children.",
      did: "Architectural designer, site lead and fundraiser. I redesigned the school, ran the site and raised money for materials, and a village team rebuilt it.",
      role: "Architectural designer, site lead and fundraiser.",
      summary: "The government primary school in my father’s village had been padlocked for two years. I redesigned it, ran the site and raised money for materials.",
      results: [
        { text: "Rebuilt the roof, latrine, wiring and boundary wall", proof: "P07-01" },
        { text: "Raised $1,542 for materials", proof: "P07-03" },
        { text: "Reopened with 20 enrolled children", proof: "P07-04" }
      ], key: 0,
      place: { x: 150, y: 150, text: "Jallu Wali: my father’s village" } },
    { id: "08", label: "NAQSHA", short: "NAQSHA", title: "Naqsha mapping group", grades: "Grades 11–12", hours: "8 hrs/week, 18 weeks/year", caseId: "naqsha",
      stage: "ongoing", stageConfirm: true,
      line: "Traced two unmapped villages in OpenStreetMap: 12 km of road and 200 buildings.",
      did: "Project head and mapathon lead. I trained student mappers and we traced two villages in OpenStreetMap, then checked them on the ground.",
      role: "Project head and mapathon lead.",
      summary: "Two villages had no roads or buildings on any map, so no health or aid service could be routed to them.",
      results: [
        { text: "Traced 12 km of road and 200 buildings in OpenStreetMap, then checked them on the ground", proof: "P08-01" },
        { text: "Trained 6 student mappers", proof: "" }
      ], key: 0,
      place: { x: 390, y: 140, text: "Two villages missing from every map", confirm: true } },
    { id: "09", label: "DEBATE", short: "MUN", title: "Debate & Model UN", grades: "Grades 9–12", hours: "16 hrs/week, 21 weeks/year",
      stage: null, stageConfirm: true,
      line: "Best Delegate at BNMUN; one of five on LGS’s school team at LUMUN.",
      did: "Delegate; Chief of Staff, LGS Debate Club (Grade 10); committee role at BNMMUN II (Grade 11).",
      role: "Delegate; Chief of Staff, LGS Debate Club.",
      summary: "Debate and Model UN at school and on the LUMUN, BNMUN and BMMUN circuits.",
      results: [
        { text: "Best Delegate, BNMUN (Grade 10)", proof: "P09-01" },
        { text: "Outstanding Diplomacy, BMMUN VI (Grade 10)", proof: "P09-02" },
        { text: "One of five on LGS’s school team at LUMUN", proof: "P09-04" }
      ], key: 0,
      place: { x: 1250, y: 130, text: "Model UN conferences", edge: "right", confirm: true } },
    { id: "10", label: "POTTERY", short: "POTTERY", title: "Multani blue pottery", grades: "Grades 9–12", hours: "3 hrs/week, 9 weeks/year",
      stage: "ongoing", stageNote: "Ongoing hobby",
      line: "Mixed, painted and fired Multani blue pottery by hand. 8 pieces made.",
      did: "Potter and painter. I mixed quartz, Multani clay and scrap glass by hand, cast each piece in plaster moulds, hand-painted cobalt patterns and fired at 850°C.",
      role: "Potter and painter.",
      summary: "Traditional Multani blue pottery, made by hand.",
      results: [
        { text: "Mixed quartz, Multani clay and scrap glass by hand, painted cobalt patterns and fired at 850°C", proof: "P10-02" },
        { text: "8 pieces made", proof: "P10-01" }
      ], key: 1,
      place: { x: 680, y: 342, text: "Blue pottery workshop", confirm: true } }
  ],


  /* Case studies. Write these in Mohid's own words before launch. */
  cases: {
    "poochho": { activity: "03", figure: "Demo player: the same message in Saraiki, then Urdu, with English subtitles",
      sections: [
        ["The problem", "In villages where literacy and smartphones can’t be assumed, health advice rarely reaches the people who need it."],
        ["What I built", "A missed-call line. The caller rings off, the line calls back for free, plays the 1122 emergency message first, then advice in Saraiki or Urdu on pain and where to go for care."],
        ["Rules it follows", "It triages and directs. It never diagnoses and never names a medicine or a dose. No script goes live until a clinician has signed it."],
        ["What happened", "450 callers so far. In field testing, 31 of 40 callers went to the care it pointed them to."],
        ["Limits", "To write: what it can’t do yet, and what comes next."]
      ] },
    "jallu-wali": { activity: "07", figure: "Slider: first drawing and second drawing, with pins on what changed",
      sections: [
        ["The problem", "On the district register the school was open. In fact it was padlocked, and its classrooms had become the village latrine."],
        ["First drawing", "New plaster and paint. The boys who played cricket there laughed: paint won’t stop the smell."],
        ["Second drawing", "A new latrine first, a vent in each back wall facing the canal, floors relaid in fresh brick on lime, and the yard left open for cricket."],
        ["What happened", "My cousins, a village mason and the cricket boys rebuilt it. $1,542 for materials. Twenty children enrolled."],
        ["Limits", "To write."]
      ] },
    "naqsha": { activity: "08", figure: "Slider: the two villages on OpenStreetMap, before and after",
      sections: [
        ["The problem", "Two villages had no roads or buildings on any map, so no health or aid service could be routed to them."],
        ["What we did", "I trained 6 student mappers. We traced roads and buildings from satellite imagery through Humanitarian OpenStreetMap Team tasks, then checked them on the ground."],
        ["What happened", "12 km of road and 200 buildings now on the map."],
        ["Limits", "To write."]
      ] },
    "health-study": { activity: "02", figure: "Map: routes from 45 settlements to the nearest doctor on duty",
      sections: [
        ["The question", "How far are rural households from care, counting only a doctor actually on duty?"],
        ["Method", "I timed the routes from 45 settlements and compared them with what households use when pain begins."],
        ["Finding", "From 64% of settlements, the trip took over two hours."],
        ["Limits", "To write."]
      ] },
    "school-study": { activity: "04", figure: "Chart: each building condition against the girls’ attendance gap",
      sections: [
        ["The question", "Does the state of a rural school building explain why girls attend less than boys?"],
        ["Method", "I surveyed 50+ rural schools on roof, walls, toilet and water, and set each against attendance by gender."],
        ["Finding", "A working toilet predicted 9 points of the gap in girls’ attendance."],
        ["Limits", "To write."]
      ] }
  },

  /* Proofs. Fill these in from the project's proof lists, nothing else.
     date: when the proof is from. url: view-only Google Drive link. preview: image path for the panel
     (redacted screenshot, blurred photo, document thumbnail), e.g. "proofs/P07-01.jpg".
     public: true | false | "ask". false shows "Private. Available on request." with no link.
     A proof appears on the proofs page only once it has a preview or a url. Nobody else sees upload status. */
  evidence: [
    { id: "P01-01", act: "01", what: "NTYM silver medal", type: "Certificate", date: "", url: "", preview: "", public: true },
    { id: "P01-02", act: "01", what: "ITYM team listing", type: "Document", date: "", url: "", preview: "", public: true },
    { id: "P01-03", act: "01", what: "ICAP round-one result and finalist notice", type: "Document", date: "", url: "", preview: "", public: true },
    { id: "P01-04", act: "01", what: "ACCA Fintastic team head confirmation", type: "Document", date: "", url: "", preview: "", public: "ask" },
    { id: "P02-01", act: "02", what: "Route map of the 45 settlements", type: "Map", date: "", url: "", preview: "", public: true },
    { id: "P02-02", act: "02", what: "Method note", type: "Document", date: "", url: "", preview: "", public: true },
    { id: "P02-03", act: "02", what: "Supervisor confirmation", type: "Letter", date: "", url: "", preview: "", public: false },
    { id: "P03-01", act: "03", what: "Demo recording (labelled demo, no real caller)", type: "Audio", date: "", url: "", preview: "", public: true },
    { id: "P03-02", act: "03", what: "Clinician sign-off on the script", type: "Letter", date: "", url: "", preview: "", public: "ask" },
    { id: "P03-03", act: "03", what: "System setup and code, no numbers", type: "Code", date: "", url: "", preview: "", public: "ask" },
    { id: "P03-04", act: "03", what: "Call log summary, counts only", type: "Data", date: "", url: "", preview: "", public: true },
    { id: "P03-05", act: "03", what: "Field-test record, 31 of 40, counts only", type: "Data", date: "", url: "", preview: "", public: true },
    { id: "P04-01", act: "04", what: "Paper or abstract", type: "Paper", date: "", url: "", preview: "", public: "ask" },
    { id: "P04-02", act: "04", what: "Journal status", type: "Letter", date: "", url: "", preview: "", public: "ask" },
    { id: "P04-03", act: "04", what: "Survey form", type: "Document", date: "", url: "", preview: "", public: true },
    { id: "P04-04", act: "04", what: "Chart: toilet vs attendance gap", type: "Chart", date: "", url: "", preview: "", public: true },
    { id: "P05-01", act: "05", what: "Appointment letter", type: "Letter", date: "", url: "", preview: "", public: "ask" },
    { id: "P05-02", act: "05", what: "Photo of the new water coolers", type: "Photo", date: "", url: "", preview: "", public: true },
    { id: "P05-03", act: "05", what: "Event flyers", type: "Photo", date: "", url: "", preview: "", public: true },
    { id: "P06-01", act: "06", what: "Club projects on GitHub", type: "Code", date: "", url: "", preview: "", public: true },
    { id: "P06-02", act: "06", what: "Workshop photos", type: "Photo", date: "", url: "", preview: "", public: true },
    { id: "P06-03", act: "06", what: "Maths Community member count, names hidden", type: "Screenshot", date: "", url: "", preview: "", public: true },
    { id: "P06-04", act: "06", what: "Sample worked solution", type: "Document", date: "", url: "", preview: "", public: true },
    { id: "P07-01", act: "07", what: "Before and after photos, same angles", type: "Photo", date: "", url: "", preview: "", public: true },
    { id: "P07-02", act: "07", what: "First and second drawings", type: "Drawing", date: "", url: "", preview: "", public: true },
    { id: "P07-03", act: "07", what: "Cost sheet with three supplier quotes", type: "Document", date: "", url: "", preview: "", public: true },
    { id: "P07-04", act: "07", what: "Reopened class, faces blurred", type: "Photo", date: "", url: "", preview: "", public: true },
    { id: "P08-01", act: "08", what: "OpenStreetMap edit history", type: "Link", date: "", url: "", preview: "", public: true },
    { id: "P08-02", act: "08", what: "Before and after map", type: "Map", date: "", url: "", preview: "", public: true },
    { id: "P09-01", act: "09", what: "Best Delegate certificate", type: "Certificate", date: "", url: "", preview: "", public: true },
    { id: "P09-02", act: "09", what: "Outstanding Diplomacy certificates", type: "Certificate", date: "", url: "", preview: "", public: true },
    { id: "P09-03", act: "09", what: "BNMMUN II appointment", type: "Document", date: "", url: "", preview: "", public: true },
    { id: "P09-04", act: "09", what: "LUMUN team listing", type: "Document", date: "", url: "", preview: "", public: true },
    { id: "P10-01", act: "10", what: "Photos of the 8 pieces", type: "Photo", date: "", url: "", preview: "", public: true },
    { id: "P10-02", act: "10", what: "Process photos", type: "Photo", date: "", url: "", preview: "", public: true }
  ],

  /* Shown on the proofs page until real proofs are in, so the design can be judged. Not a real proof. */
  proofSample: { id: "SAMPLE", what: "Example only: how each proof will look once it’s uploaded", type: "Document", date: "Date it’s from" },

  /* Names appear only after agreeing. Until then the text above stays generic. */
  people: {},

  about: [
    "Lahore Grammar School, Multan. Cambridge A-Levels in Maths, Physics and Computer Science, with Further Maths and Economics at AS.",
    "Applying for applied maths, data science and computer science.",
    "I self-studied through O- and A-Levels without academies or tutors, mostly from past papers."
  ]
};

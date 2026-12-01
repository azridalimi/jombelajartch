/* jombelajartch · jadual (schedule) data
   Edit this file to add exams or assignments. Times are Malaysia time (+08:00).
   type: exam | assign | quiz      status: pending | done
   Assignment list copied from eLearning UTM on 1 Dec 2026. */
window.JADUAL = {
  updated: "2026-12-01",
  elearning: "https://elearning.utm.my/26271/",
  subjects: [
    { code: "SCSC1013", sec: "03", ms: "Sistem dan Organisasi Komputer", en: "Computer System and Organization", eid: 13894, notes: "../SCSC1013/", nick: ["cso", "computer system", "digital logic", "k-map", "flip-flop", "boolean"] },
    { code: "SCSE1013", sec: "06", ms: "Konsep Asas Pengaturcaraan", en: "Fundamental Programming Concepts", eid: 13858, notes: "../SCSE-1013/", nick: ["fpc", "programming", "c++", "pengaturcaraan", "coding"] },
    { code: "SCSS1013", sec: "04", ms: "Struktur Diskret", en: "Discrete Structure", eid: 13908, notes: "../DISCRETE-STRUCTURE/", nick: ["discrete", "diskret", "set theory", "relation", "logic"] },
    { code: "SCST1053", sec: "02", ms: "Pengenalan kepada Pengkomputeran Awan", en: "Introduction to Cloud Computing", eid: 14406, notes: null, nick: ["cloud", "awan", "aws"] },
    { code: "SCST1133", sec: "02", ms: "Ekosistem Kejuruteraan Data", en: "Data Engineering Ecosystem", eid: 14628, notes: "../SCST1133-Topic-3-and-Topic-5/", nick: ["data engineering", "dee", "data ecosystem", "lifecycle"] },
    { code: "UHLB1112", sec: "33", ms: "Kemahiran Komunikasi Bahasa Inggeris", en: "English Communication Skills", eid: 5902, notes: null, nick: ["english", "bahasa inggeris", "communication"] },
    { code: "ULRS1122", sec: "22", ms: "Aspirasi Negara Bangsa", en: "Malaysian Nation-State Aspiration", eid: 12582, notes: null, nick: ["aspirasi", "negara bangsa", "kenegaraan"] }
  ],
  items: [
    { id: "scsc-t1", s: "SCSC1013", type: "exam", title: "TEST 1 (Section 03)", start: "2026-12-10T11:00:00+08:00", end: "2026-12-10T13:00:00+08:00", venue: "N24, Dewan Kuliah 8", scope: "Modul 1 hingga Modul 4 Part 2", status: "pending" },
    { id: "scsc-lab1", s: "SCSC1013", type: "assign", title: "Lab 1 Submission", start: "2026-11-28T00:00:00+08:00", status: "done" },
    { id: "scsc-pop", s: "SCSC1013", type: "quiz", title: "POP QUIZ", start: "2026-10-25T00:00:00+08:00", status: "done" },

    { id: "scse-t1", s: "SCSE1013", type: "assign", title: "Lab Exercise (Tool) 1", start: "2026-10-26T22:00:00+08:00", status: "done" },
    { id: "scse-t3", s: "SCSE1013", type: "assign", title: "Lab Exercise (Tool) 3", start: "2026-11-02T22:00:00+08:00", status: "done" },
    { id: "scse-c4", s: "SCSE1013", type: "assign", title: "Lab Exercise (Coding) 4", start: "2026-11-06T22:00:00+08:00", status: "done" },
    { id: "scse-c5", s: "SCSE1013", type: "assign", title: "Lab Exercise (Coding) 5", start: "2026-11-20T22:00:00+08:00", status: "done" },
    { id: "scse-c6", s: "SCSE1013", type: "assign", title: "Lab Exercise (Coding) 6", start: "2026-11-20T22:00:00+08:00", status: "done" },
    { id: "scse-a1", s: "SCSE1013", type: "assign", title: "Assignment 1 (Group)", start: "2026-11-22T22:00:00+08:00", status: "done" },

    { id: "scss-a1", s: "SCSS1013", type: "assign", title: "Assignment 1", start: "2026-11-06T17:00:00+08:00", status: "done" },
    { id: "scss-a2", s: "SCSS1013", type: "assign", title: "Assignment 2", start: "2026-11-24T17:00:00+08:00", status: "done" },
    { id: "scss-tut1", s: "SCSS1013", type: "assign", title: "Tutorial Chapter 1 Set Theory Upload", start: null, status: "done" },
    { id: "scss-tut2", s: "SCSS1013", type: "assign", title: "Tutorial Chapter 2 Upload", start: null, status: "pending" },
    { id: "scss-tut3", s: "SCSS1013", type: "assign", title: "Tutorial Chapter 3 Part 3 Recurrence and Recursive Upload", start: null, status: "pending" },

    { id: "scst53-q1", s: "SCST1053", type: "quiz", title: "Topic 01 Quiz: Cloud Concepts Overview", start: "2026-10-21T23:59:00+08:00", status: "pending" },
    { id: "scst53-q2", s: "SCST1053", type: "quiz", title: "Topic 02 Quiz: Cloud Economies and Billing", start: "2026-10-26T08:00:00+08:00", status: "done" },
    { id: "scst53-it", s: "SCST1053", type: "assign", title: "Industry Talk: Creative Thinking (Reflection & LinkedIn Post)", start: "2026-11-09T08:00:00+08:00", status: "done" },
    { id: "scst53-w6", s: "SCST1053", type: "assign", title: "Attendance picture Week 06 Lab", start: "2026-11-18T12:30:00+08:00", status: "pending" },

    { id: "scst33-cs", s: "SCST1133", type: "assign", title: "Case Study", start: "2026-11-17T10:00:00+08:00", status: "done" },
    { id: "scst33-sp", s: "SCST1133", type: "assign", title: "Slide Presentation", start: "2026-11-17T10:00:00+08:00", status: "done" },
    { id: "scst33-a1", s: "SCST1133", type: "assign", title: "Assignment 1: Industry Talk & Academic Writing", start: "2026-11-20T00:00:00+08:00", status: "done" },
    { id: "scst33-vid", s: "SCST1133", type: "assign", title: "Video: The Data Engineering Lifecycle", start: "2026-11-30T00:00:00+08:00", status: "done" }
  ]
};

// Generates a sample data/students.xlsx so you can try the app immediately.
// Run with: npm run seed
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

const rows = [
  {
    "Student Name": "Aarav Kumar",
    "Gmail ID": "aarav.kumar@gmail.com",
    "Class": "8",
    "Section": "A",
    "Roll Number": "801",
    "Tamil - Term 1": 78,
    "Tamil - Term 2": 85,
    "English - Term 1": 88,
    "English - Term 2": 91,
    "Mathematics - Term 1": 92,
    "Mathematics - Term 2": 95,
    "Science - Term 1": 81,
    "Science - Term 2": 79,
    "Social Science - Term 1": 74,
    "Social Science - Term 2": 80,
    "Computer Science - Term 1": 89,
    "Computer Science - Term 2": 94,
    "Teacher Remarks": "Aarav is a diligent student who actively participates in class discussions. Keep encouraging consistent revision.",
    "Photo": "",
  },
  {
    "Student Name": "Meera Iyer",
    "Gmail ID": "meera.iyer@gmail.com",
    "Class": "8",
    "Section": "A",
    "Roll Number": "802",
    "Tamil - Term 1": 90,
    "Tamil - Term 2": 93,
    "English - Term 1": 85,
    "English - Term 2": 89,
    "Mathematics - Term 1": 70,
    "Mathematics - Term 2": 76,
    "Science - Term 1": 88,
    "Science - Term 2": 92,
    "Social Science - Term 1": 91,
    "Social Science - Term 2": 94,
    "Computer Science - Term 1": 96,
    "Computer Science - Term 2": 98,
    "Teacher Remarks": "Meera shows excellent understanding of concepts. Needs a bit more practice with Mathematics problem-solving.",
    "Photo": "",
  },
  {
    "Student Name": "Rohan Das",
    "Gmail ID": "rohan.das@gmail.com",
    "Class": "9",
    "Section": "B",
    "Roll Number": "915",
    "Tamil - Term 1": 65,
    "Tamil - Term 2": 60,
    "English - Term 1": 72,
    "English - Term 2": 70,
    "Mathematics - Term 1": 55,
    "Mathematics - Term 2": 62,
    "Science - Term 1": 68,
    "Science - Term 2": 71,
    "Social Science - Term 1": 60,
    "Social Science - Term 2": 58,
    "Computer Science - Term 1": 77,
    "Computer Science - Term 2": 82,
    "Teacher Remarks": "Rohan has shown improvement this term. Extra attention on Tamil grammar and Social Science revision recommended.",
    "Photo": "",
  },
];

const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(rows);
XLSX.utils.book_append_sheet(wb, ws, "Students");

const outDir = path.join(__dirname, "..", "data");
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, "students.xlsx");
XLSX.writeFile(wb, outPath);

fs.writeFileSync(
  path.join(outDir, "meta.json"),
  JSON.stringify({ fileName: "students.xlsx (sample)", updatedAt: new Date().toISOString() }, null, 2)
);

console.log(`Sample data written to ${outPath}`);
console.log("Try logging in with: aarav.kumar@gmail.com");

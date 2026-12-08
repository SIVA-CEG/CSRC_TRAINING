require('dotenv').config();
const pool = require('./db');

const rows = [
  ['Full Stack Web Development with React & Node', 'Software', 'A hands-on programme covering modern frontend and backend development.', 'Build REST APIs\nDevelop React interfaces\nDeploy a complete application', 'B.E / B.Tech / MCA students and working professionals', 'Offline', 'CSRC Seminar Hall, Anna University', 'Dr. A. Kumar', '2027-01-20', '2027-01-24', '5 days', 4500, 40],
  ['Introduction to Machine Learning', 'Data Science', 'Foundations of supervised and unsupervised learning with Python.', 'Understand ML workflow\nTrain and evaluate models\nWork with scikit-learn', 'Graduates with basic Python knowledge', 'Hybrid', 'Online + CSRC Lab 2', 'Dr. S. Priya', '2027-02-03', '2027-02-05', '3 days', 3000, 50],
  ['Industrial IoT and Embedded Systems', 'Electronics', 'Practical training on sensors, microcontrollers and cloud dashboards.', 'Interface sensors\nCommunicate over MQTT\nBuild a dashboard', 'Diploma / B.E / B.Tech', 'Offline', 'ECE Department Lab', 'Dr. R. Mohan', '2027-02-15', '2027-02-19', '5 days', 5000, 30],
  ['Research Paper Writing Workshop', 'Research', 'A short workshop on structuring and publishing quality research papers.', 'Structure a paper\nUse reference managers\nAvoid plagiarism', 'Research scholars and faculty', 'Online', 'Online (Zoom)', 'Dr. L. Meena', '2027-03-01', '2027-03-01', '1 day', 0, 100],
];

(async () => {
  for (const r of rows) {
    await pool.query(
      `INSERT INTO trainings (title,category,description,objectives,eligibility,mode,venue,coordinator,start_date,end_date,duration_text,fee,seats_total)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`, r);
  }
  console.log('Seeded trainings');
  await pool.end();
})().catch((e) => { console.error(e); process.exit(1); });
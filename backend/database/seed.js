/**
 * THET Connect — Prototype seed script
 * Populates fictional demonstration data only. Run with: npm run seed
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function seed() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'thet_connect',
    multipleStatements: true,
  });

  console.log('Connected. Seeding fictional demo data...');

  // ---- Users ----
  const passwordHash = await bcrypt.hash('password123', 10);
  const users = [
    ['Fatou Jallow', 'admin@thetconnect.demo', 'admin'],
    ['Lamin Sanyang', 'officer@thetconnect.demo', 'officer'],
    ['Isatou Ceesay', 'institution@thetconnect.demo', 'institution'],
    ['Modou Njie', 'intern@thetconnect.demo', 'intern'],
  ];
  const userIds = {};
  for (const [name, email, role] of users) {
    const [res] = await conn.execute(
      'INSERT INTO users (name, email, password, role, status) VALUES (?,?,?,?,\'active\')',
      [name, email, passwordHash, role]
    );
    userIds[role] = res.insertId;
  }

  // ---- Institutions ----
  const institutions = [
    ['University of The Gambia', 'University', 'Faji Kunda, Kanifing', 'Dr. Awa Bojang', 'contact@utg.demo', '+220 900 0001'],
    ['Gambia Technical Training Institute', 'TVET Institution', 'Kanifing', 'Ebrima Sowe', 'contact@gtti.demo', '+220 900 0002'],
    ['Management Development Institute', 'Training Centre', 'Kanifing', 'Mariama Jallow', 'contact@mdi.demo', '+220 900 0003'],
    ['Gambia College', 'College', 'Brikama', 'Momodou Trawally', 'contact@gc.demo', '+220 900 0004'],
  ];
  const institutionIds = [];
  for (const row of institutions) {
    const [res] = await conn.execute(
      'INSERT INTO institutions (name, type, location, contact_person, email, phone, status) VALUES (?,?,?,?,?,?,\'active\')',
      row
    );
    institutionIds.push(res.insertId);
  }

  // ---- Skills ----
  const skills = [
    ['JavaScript', 'Technology'], ['React', 'Technology'], ['Node.js', 'Technology'],
    ['Python', 'Technology'], ['SQL', 'Technology'], ['Networking', 'Technology'],
    ['Cybersecurity', 'Technology'],
    ['Project Management', 'Business'], ['Communication', 'Business'],
    ['Leadership', 'Business'], ['Data Analysis', 'Business'],
    ['Hardware Support', 'Technical'], ['System Administration', 'Technical'],
    ['Database Administration', 'Technical'],
  ];
  const skillIds = {};
  for (const [name, category] of skills) {
    const [res] = await conn.execute('INSERT INTO skills (name, category) VALUES (?,?)', [name, category]);
    skillIds[name] = res.insertId;
  }

  // ---- Opportunities ----
  const opportunities = [
    ['IT Support Intern', 'Tech Solutions Gambia', 'IT', 'Provide first-line IT and hardware support across the organisation.', 'Kanifing', 2, ['Hardware Support', 'Networking', 'System Administration'], 'Open'],
    ['Frontend Developer Intern', 'Digital Gambia', 'IT', 'Build and maintain React-based interfaces for public digital services.', 'Banjul', 2, ['JavaScript', 'React', 'Communication'], 'Open'],
    ['Backend Developer Intern', 'DataHub Gambia', 'IT', 'Develop REST APIs and manage relational databases.', 'Kanifing', 1, ['Node.js', 'SQL', 'Database Administration'], 'Open'],
    ['Data Analyst Intern', 'DataHub Gambia', 'Data', 'Analyse organisational data and build reporting dashboards.', 'Kanifing', 2, ['Python', 'SQL', 'Data Analysis'], 'Closing Soon'],
    ['Network Support Intern', 'Future Systems Ltd', 'IT', 'Support LAN/WAN infrastructure and cybersecurity monitoring.', 'Brikama', 1, ['Networking', 'Cybersecurity', 'System Administration'], 'Open'],
    ['Finance Assistant Intern', 'Tech Solutions Gambia', 'Finance', 'Support the finance team with reporting and reconciliation.', 'Kanifing', 1, ['Data Analysis', 'Communication', 'Project Management'], 'Open'],
    ['Admin Support Intern', 'Digital Gambia', 'Administration', 'Provide administrative and coordination support.', 'Banjul', 2, ['Communication', 'Leadership', 'Project Management'], 'Open'],
    ['Systems Engineer Intern', 'Future Systems Ltd', 'Engineering', 'Assist with systems deployment and administration.', 'Kanifing', 1, ['System Administration', 'Database Administration', 'Networking'], 'Filled'],
    ['Health Informatics Intern', 'Digital Gambia', 'Healthcare', 'Support digitisation of health records and reporting tools.', 'Banjul', 1, ['SQL', 'Data Analysis', 'Communication'], 'Open'],
    ['ICT Training Intern', 'Tech Solutions Gambia', 'Education', 'Assist in delivering basic ICT training sessions.', 'Brikama', 2, ['Communication', 'Leadership', 'JavaScript'], 'Closing Soon'],
  ];
  const opportunityIds = [];
  for (const [title, org, sector, desc, loc, positions, reqSkills, status] of opportunities) {
    const [res] = await conn.execute(
      `INSERT INTO opportunities (title, organisation, sector, description, location, positions, start_date, end_date, deadline, status)
       VALUES (?,?,?,?,?,?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 6 MONTH), DATE_ADD(CURDATE(), INTERVAL 3 WEEK), ?)`,
      [title, org, sector, desc, loc, positions, status]
    );
    const oppId = res.insertId;
    opportunityIds.push(oppId);
    for (const s of reqSkills) {
      await conn.execute('INSERT INTO opportunity_skills (opportunity_id, skill_id) VALUES (?,?)', [oppId, skillIds[s]]);
    }
  }

  // ---- Interns ----
  const firstNames = ['Modou', 'Awa', 'Lamin', 'Fatou', 'Ebrima', 'Isatou', 'Momodou', 'Mariama', 'Ousman', 'Binta',
    'Alieu', 'Jainaba', 'Sulayman', 'Adama', 'Yusupha', 'Ndey', 'Kebba', 'Haddy', 'Bakary', 'Sainabou'];
  const lastNames = ['Njie', 'Bojang', 'Sanyang', 'Jallow', 'Sowe', 'Ceesay', 'Trawally', 'Jatta', 'Sanneh', 'Darboe'];
  const programmes = ['BSc Information Systems', 'BSc Computer Science', 'Diploma in ICT', 'BSc Public Health',
    'BSc Business Administration', 'Diploma in Electrical Engineering'];
  const levels = ['Year 2', 'Year 3', 'Final Year', 'Diploma Level 2'];
  const statuses = ['Registered', 'Pending Placement', 'Placed', 'Active', 'Completed'];
  const skillNames = Object.keys(skillIds);

  const internIds = [];
  for (let i = 0; i < 16; i++) {
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[(i * 3) % lastNames.length];
    const fullName = `${fn} ${ln}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@student.demo`;
    const institutionId = institutionIds[i % institutionIds.length];
    const programme = programmes[i % programmes.length];
    const level = levels[i % levels.length];
    const gender = i % 2 === 0 ? 'Male' : 'Female';
    const status = statuses[i % statuses.length];

    const [res] = await conn.execute(
      `INSERT INTO interns (full_name, email, phone, institution_id, programme, academic_level, gender, status, start_date, end_date, placement_organisation)
       VALUES (?,?,?,?,?,?,?,?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 6 MONTH), NULL)`,
      [fullName, email, `+220 700 ${1000 + i}`, institutionId, programme, level, gender, status]
    );
    const internId = res.insertId;
    internIds.push(internId);

    // Assign 3-5 semi-random but deterministic skills per intern
    const numSkills = 3 + (i % 3);
    for (let s = 0; s < numSkills; s++) {
      const skillName = skillNames[(i + s * 2) % skillNames.length];
      try {
        await conn.execute('INSERT INTO intern_skills (intern_id, skill_id) VALUES (?,?)', [internId, skillIds[skillName]]);
      } catch (e) { /* ignore duplicate */ }
    }
  }

  // Link the demo "intern" user to the first intern record
  await conn.execute('UPDATE interns SET user_id = ? WHERE id = ?', [userIds.intern, internIds[0]]);

  // ---- Placements ----
  const placementStatuses = ['Pending', 'Approved', 'Active', 'Completed'];
  const supervisors = ['Ms. Awa Ceesay', 'Mr. Ebrima Manneh', 'Mrs. Fatou Sowe', 'Mr. Lamin Jobe'];
  for (let i = 0; i < 8; i++) {
    const internId = internIds[i];
    const opportunityId = opportunityIds[i % opportunityIds.length];
    const status = placementStatuses[i % placementStatuses.length];
    const supervisor = supervisors[i % supervisors.length];
    await conn.execute(
      `INSERT INTO placements (intern_id, opportunity_id, supervisor, start_date, end_date, status)
       VALUES (?,?,?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 6 MONTH), ?)`,
      [internId, opportunityId, supervisor, status]
    );
  }

  console.log('Seed complete.');
  console.log('Demo logins (password: password123):');
  console.log('  Administrator      -> admin@thetconnect.demo');
  console.log('  Programme Officer  -> officer@thetconnect.demo');
  console.log('  Institution Officer-> institution@thetconnect.demo');
  console.log('  Intern             -> intern@thetconnect.demo');

  await conn.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

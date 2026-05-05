exports.seed = async function (knex) {
  await knex('projects').del();
  await knex('projects').insert([
    { name: 'Website Redesign', description: 'Revamp the company website', status: 'active' },
    { name: 'Mobile App', description: 'Build iOS and Android app', status: 'active' },
    { name: 'Legacy Migration', description: 'Migrate old system to cloud', status: 'completed' },
    { name: 'Old Marketing Site', description: 'Deprecated marketing site', status: 'active', deleted_at: new Date() },
  ]);
};

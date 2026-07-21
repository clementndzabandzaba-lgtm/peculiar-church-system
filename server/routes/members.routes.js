const db = require('../database/db');
const { buildCrudRouter } = require('../utils/crud');

const router = buildCrudRouter(db, {
  table: 'members',
  fields: [
    'member_code', 'first_name', 'last_name', 'gender', 'date_of_birth', 'national_id',
    'phone', 'email', 'address', 'emergency_contact_name', 'emergency_contact_phone',
    'join_date', 'baptism_status', 'marital_status', 'occupation', 'photo', 'transfer_letter', 'membership_status',
  ],
  required: ['member_code', 'first_name', 'last_name', 'gender'],
  searchField: "(first_name || ' ' || last_name || ' ' || IFNULL(member_code, ''))",
  orderBy: 'last_name, first_name',
});

module.exports = router;

import type { RegisterFile } from '../register/register';

/**
 * Made-up register for tests. Every number is 9s so it can never match a real SEBI registration,
 * and the names are invented. Not SEBI data.
 */
export const TEST_REGISTER: RegisterFile = {
  format: 1,
  asOf: '2026-12-20',
  source: 'Test data (not SEBI)',
  rows: [
    ['INA999999901', 'Meera Iyer', 'a'],
    ['INH999999902', 'Lotus Peak Research Private Limited', 'a'],
    ['INH999999903', 'Arjun Mehta', 'i'],
    ['INZ999999904', 'Saffron Line Broking Ltd', 'a'],
    ['INZ999999904', 'Saffron Line Broking Ltd', 'i'],
  ],
};

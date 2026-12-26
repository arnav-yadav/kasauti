import { checkWithJourney, extract, loadRegister, registerReasons, type RegisterFile } from '..';
import { TEST_REGISTER } from '../__fixtures__/register';

const REG = loadRegister(TEST_REGISTER);
const NOW = Date.parse('2026-12-26T10:00:00Z');
const keys = (input: string, now = NOW) => registerReasons(extract(input), REG, now).map((r) => r.key);
const regs = (input: string) =>
  extract(input)
    .signals.filter((s) => s.kind === 'registration_number')
    .map((s) => s.value);

describe('finding SEBI numbers', () => {
  it('reads numbers typed with spaces, dashes or the letter O', () => {
    expect(regs('Reg no INA 999 9999 01')).toEqual(['INA999999901']);
    expect(regs('INH-9999999O2 call now')).toEqual(['INH999999902']);
    expect(regs('ina: 999999901')).toEqual(['INA999999901']);
  });

  it('does not read ordinary words and amounts as numbers', () => {
    expect(regs('invest in a 5000 plan, inbox me')).toEqual([]);
    expect(regs('INH999999902 9876543210')).toEqual(['INH999999902']);
  });
});

describe('register lookups', () => {
  it('a found number is a note, never evidence of safety', () => {
    const v = checkWithJourney('SEBI RA Meera Iyer, INA999999901. Pay to meera@okaxis', [], NOW, REG);
    expect(v.reasons.map((r) => r.key)).toContain('register_found');
    expect(v.reasons.map((r) => r.key)).not.toContain('registration_check');
    expect(v.kind).toBe('cant_tell');
  });

  it('a cancelled or suspended number is enough for Likely scam', () => {
    expect(keys('Arjun Mehta, SEBI RA INH999999903')).toEqual(['register_inactive']);
    expect(checkWithJourney('Arjun Mehta, SEBI RA INH999999903', [], NOW, REG).kind).toBe('likely_scam');
  });

  it('when a number is listed both active and cancelled, the cancellation wins', () => {
    expect(keys('Broker INZ999999904')).toEqual(['register_inactive']);
  });

  it('a different name next to a real number is a name mismatch', () => {
    const [r] = registerReasons(extract('SEBI Registered RA Ravi Kumar INA999999901, join for tips'), REG, NOW);
    expect(r?.key).toBe('register_name_mismatch');
    expect(r?.slots.claimed).toBe('Ravi Kumar');
    expect(r?.slots.name).toBe('Meera Iyer');
  });

  it('the registered name, or no name at all, is not a mismatch', () => {
    expect(keys('Lotus Peak Research, INH999999902')).toEqual(['register_found']);
    expect(keys('SEBI Registered Research Analyst INH999999902')).toEqual(['register_found']);
    expect(keys('हमारा SEBI नंबर INH999999902 है')).toEqual(['register_found']);
  });

  it('not found is a weak warning that cannot make Likely scam alone', () => {
    expect(keys('SEBI RA INH999999999')).toEqual(['register_not_found']);
    expect(checkWithJourney('SEBI RA INH999999999', [], NOW, REG).kind).toBe('cant_tell');
  });

  it('once the snapshot is over 90 days old, not found is only a note', () => {
    const later = Date.parse('2027-04-01T00:00:00Z');
    expect(keys('SEBI RA INH999999999', later)).toEqual(['register_not_found_old']);
  });

  it('without a register, numbers get the plain look-it-up note as before', () => {
    const v = checkWithJourney('SEBI RA INH999999903', [], NOW);
    expect(v.reasons.map((r) => r.key)).toEqual(['registration_check']);
  });

  it('malformed numbers are not looked up', () => {
    expect(keys('SEBI RA INH12345')).toEqual([]);
  });
});

describe('loading a register file', () => {
  const bad = (rows: RegisterFile['rows'], asOf = '2026-12-20') => () =>
    loadRegister({ format: 1, asOf, source: 't', rows });

  it('rejects malformed files', () => {
    expect(bad([['INA12', 'X', 'a']])).toThrow(/registration number/);
    expect(bad([['INA999999901', ' ', 'a']])).toThrow(/No name/);
    expect(bad([], '26/12/2026')).toThrow(/date/);
  });
});

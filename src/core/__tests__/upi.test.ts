import { classifyHandle, findUpiIds, parseUpiId } from '../upi/handle';
import { parseUpiUri } from '../upi/uri';

const cls = (id: string) => {
  const p = parseUpiId(id);
  if (!p) throw new Error(`unparsed ${id}`);
  return classifyHandle(p);
};

describe('parseUpiId', () => {
  it('parses and lower-cases', () => {
    expect(parseUpiId('  Ravi.Kumar@OKSBI ')).toMatchObject({ id: 'ravi.kumar@oksbi', user: 'ravi.kumar', host: 'oksbi' });
  });
  it('rejects non-IDs', () => {
    for (const s of ['', 'hello', '@ybl', 'a@', 'name@1bank', 'two words@ybl']) expect(parseUpiId(s)).toBeNull();
  });
});

describe('classifyHandle', () => {
  it.each([
    ['abc.brk@validhdfc', 'brk', 'hdfc', true],
    ['xyz.mf@validicici', 'mf', 'icici', true],
    ['some-adviser.ia@validaxis', 'ia', 'axis', false],
    ['big.reit@validsbi', 'reit', 'sbi', false],
    ['small.sreit@validhdfc', 'sreit', 'hdfc', true],
  ])('%s is a valid handle', (id, suffix, bank, confirmed) => {
    expect(cls(id)).toEqual(expect.objectContaining({ kind: 'valid', suffix, bank, bankConfirmed: confirmed }));
  });

  it.each([
    'abc@validhdfc', // no suffix
    'abc.xyz@validhdfc', // unknown suffix
    'abc.brk@vaIidhdfc', // capital I for l
    'abc.brk@va1idhdfc', // digit 1 for l
    'support.brk@yblvalid',
    'abc.brk@vallid',
  ])('%s is not accepted as valid', (id) => {
    expect(cls(id).kind).not.toBe('valid');
  });

  it('flags obvious look-alikes', () => {
    expect(cls('abc@validhdfc').kind).toBe('lookalike');
    expect(cls('abc.brk@va1idhdfc').kind).toBe('lookalike');
    expect(cls('abc.brk@vaIidhdfc').kind).toBe('lookalike');
    expect(cls('invest.brk@ybl').kind).toBe('lookalike');
    expect(cls('ankit.ra@ybl').kind).toBe('ordinary');
  });

  it('treats ordinary IDs as ordinary', () => {
    for (const id of ['ravi@oksbi', '9876543210@paytm', 'shop.123@ybl', 'validator@ybl']) expect(cls(id).kind).toBe('ordinary');
  });
});

describe('findUpiIds', () => {
  it('finds IDs and skips e-mail addresses', () => {
    const ids = findUpiIds('Pay to ravi@oksbi or mail help@support.com, or abc.brk@validhdfc.').map((u) => u.id);
    expect(ids).toEqual(['ravi@oksbi', 'abc.brk@validhdfc']);
  });
});

describe('parseUpiUri', () => {
  it('parses fields and decodes', () => {
    const r = parseUpiUri('upi://pay?pa=abc.brk@validhdfc&pn=ABC%20Securities&am=500.50&cu=inr&tn=Margin+money&mc=6211');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.payment).toMatchObject({
      payeeName: 'ABC Securities',
      amount: 500.5,
      currency: 'INR',
      note: 'Margin money',
      mcc: '6211',
    });
    expect(r.payment.payee.id).toBe('abc.brk@validhdfc');
  });
  it('accepts upper-case scheme and keys', () => {
    const r = parseUpiUri('UPI://PAY?PA=ravi@oksbi&PN=Ravi');
    expect(r.ok && r.payment.payee.id).toBe('ravi@oksbi');
  });
  it('reports errors', () => {
    expect(parseUpiUri('https://example.com')).toEqual({ ok: false, error: 'not_upi' });
    expect(parseUpiUri('upi://pay?pn=x')).toEqual({ ok: false, error: 'no_payee' });
    expect(parseUpiUri('upi://pay?pa=bad')).toEqual({ ok: false, error: 'bad_payee' });
  });
  it('survives broken percent-encoding', () => {
    const r = parseUpiUri('upi://pay?pa=ravi@oksbi&pn=100%25%off');
    expect(r.ok).toBe(true);
  });
});

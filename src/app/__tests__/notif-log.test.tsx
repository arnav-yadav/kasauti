import { fireEvent, renderRouter } from 'expo-router/testing-library';

const ALL = { includeHiddenElements: true } as const;

const mockSetLogging = jest.fn();

jest.mock('../../../modules/kasauti-notify', () => ({
  notifyAvailable: true,
  notifLogEnabled: true,
  getStatus: () => ({
    granted: true,
    logging: false,
    lastSeenAt: 0,
    connectedAt: Date.now(),
    droppedSms: 2,
    otherApps: '{"com.whatsapp":5}',
    entries: 1,
  }),
  getLog: async () => [
    { at: Date.now(), pkg: 'com.phonepe.app', app: 'PhonePe', title: 'Paid ₹500', text: 'to tradingdesk@ybl' },
  ],
  openAccessSettings: () => {},
  setLogging: (on: boolean) => mockSetLogging(on),
  requestRebind: () => {},
  exportLog: async () => 'file:///cache/log.json',
  clearLog: async () => {},
}));

it('the test-build log shows saved notifications and starts logging', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/notif-log' });
  expect(await screen.findByText('to tradingdesk@ybl', ALL)).toBeOnTheScreen();
  expect(screen.getByText(/com\.whatsapp ×5/, ALL)).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Start logging', ALL));
  expect(mockSetLogging).toHaveBeenCalledWith(true);
});

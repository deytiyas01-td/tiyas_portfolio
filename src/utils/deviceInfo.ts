/**
 * Standard browser-disclosed client info (no covert fingerprinting).
 */
export function getDisclosedDeviceInfo() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  let deviceCategory: 'Desktop' | 'Mobile' | 'Tablet' | 'Unknown' = 'Desktop';
  if (/iPad|Tablet/i.test(ua)) deviceCategory = 'Tablet';
  else if (/Mobi|Android|iPhone/i.test(ua)) deviceCategory = 'Mobile';

  let browser = 'Unknown';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Google Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Mozilla Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';

  let operatingSystem = 'Unknown';
  if (/Windows/i.test(ua)) operatingSystem = 'Windows';
  else if (/Mac OS X/i.test(ua)) operatingSystem = 'macOS';
  else if (/Android/i.test(ua)) operatingSystem = 'Android';
  else if (/iPhone|iPad|iOS/i.test(ua)) operatingSystem = 'iOS';
  else if (/Linux/i.test(ua)) operatingSystem = 'Linux';

  return {
    deviceCategory,
    browser,
    operatingSystem,
    deviceModel: 'Not disclosed by browser',
  };
}

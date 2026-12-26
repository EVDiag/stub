// Cloudflare Pages Function: /install/device - shows an iPhone's own device ID (UDID).
//
// GET  hands Safari a one-time "profile service" profile, Apple's own way to ask a
//      phone for its device ID. The phone shows it in Settings and asks before it answers.
// POST is the phone's answer. The ID goes straight back to the phone, to /install/,
//      which shows it. Nothing is stored or logged here.

const UDID = /<key>UDID<\/key>\s*<string>([0-9A-Fa-f]{8}-[0-9A-Fa-f]{16}|[0-9A-Fa-f]{40})<\/string>/;

export function onRequestGet({ request }) {
  const { origin } = new URL(request.url);
  const profile = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <dict>
    <key>URL</key>
    <string>${origin}/install/device</string>
    <key>DeviceAttributes</key>
    <array>
      <string>UDID</string>
    </array>
  </dict>
  <key>PayloadOrganization</key>
  <string>Stub</string>
  <key>PayloadDisplayName</key>
  <string>Stub: show this iPhone's device ID</string>
  <key>PayloadDescription</key>
  <string>Reads the device ID once and shows it to you in Safari. Nothing stays installed.</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
  <key>PayloadUUID</key>
  <string>${crypto.randomUUID().toUpperCase()}</string>
  <key>PayloadIdentifier</key>
  <string>net.evdiag.stub.device-id</string>
  <key>PayloadType</key>
  <string>Profile Service</string>
</dict>
</plist>
`;
  return new Response(profile, {
    headers: {
      'content-type': 'application/x-apple-aspen-config',
      'content-disposition': 'attachment; filename="stub-device-id.mobileconfig"',
      'cache-control': 'no-store',
    },
  });
}

export async function onRequestPost({ request }) {
  const { origin } = new URL(request.url);
  // The answer is a signed envelope with a plain-text property list inside.
  const body = new TextDecoder('latin1').decode(await request.arrayBuffer());
  const found = body.match(UDID);
  const query = found ? `udid=${found[1].toUpperCase()}` : 'error=1';
  // The phone opens the address of a 301 in Safari; any other status is an error to it.
  return new Response(null, {
    status: 301,
    headers: { location: `${origin}/install/?${query}`, 'cache-control': 'no-store' },
  });
}

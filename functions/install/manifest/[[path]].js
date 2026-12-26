// Cloudflare Pages Function: /install/manifest/<version>/<link> - the small file iOS
// reads before it installs a build from a web page. <link> is the last part of a public
// Codemagic artifact link; nothing but Stub's own builds on Codemagic can be named here.

export function onRequestGet({ request, params }) {
  const [version = '', link = '', ...rest] = params.path || [];
  if (rest.length || !/^\d+(\.\d+){1,3}$/.test(version) || !/^[A-Za-z0-9_.-]{20,4000}$/.test(link)) {
    return new Response('Not found', { status: 404 });
  }
  const { origin } = new URL(request.url);
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>items</key>
  <array>
    <dict>
      <key>assets</key>
      <array>
        <dict>
          <key>kind</key>
          <string>software-package</string>
          <key>url</key>
          <string>https://api.codemagic.io/artifacts/${link}</string>
        </dict>
        <dict>
          <key>kind</key>
          <string>display-image</string>
          <key>url</key>
          <string>${origin}/icon-180.png</string>
        </dict>
      </array>
      <key>metadata</key>
      <dict>
        <key>bundle-identifier</key>
        <string>com.stubx.app</string>
        <key>bundle-version</key>
        <string>${version}</string>
        <key>kind</key>
        <string>software</string>
        <key>title</key>
        <string>Stub</string>
      </dict>
    </dict>
  </array>
</dict>
</plist>
`;
  return new Response(manifest, {
    headers: { 'content-type': 'text/xml; charset=utf-8', 'cache-control': 'no-store' },
  });
}

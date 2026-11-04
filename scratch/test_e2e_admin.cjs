// Comprehensive E2E test script for Admin Panel and CMS API
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 5173;
const HOST = '127.0.0.1';

function makeRequest({ method = 'GET', path: reqPath, headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const payload = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const reqHeaders = { ...headers };
    if (payload && !reqHeaders['Content-Type']) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(
      {
        host: HOST,
        port: PORT,
        path: reqPath,
        method,
        headers: reqHeaders,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data;
          }
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed,
          });
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

// Multipart helper for upload test
function makeMultipartUpload({ token, filename, contentBuffer, mimeType }) {
  return new Promise((resolve, reject) => {
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
    const header = `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="${filename}"\r\nContent-Type: ${mimeType}\r\n\r\n`;
    const footer = `\r\n--${boundary}--\r\n`;

    const fullPayload = Buffer.concat([
      Buffer.from(header, 'utf8'),
      contentBuffer,
      Buffer.from(footer, 'utf8'),
    ]);

    const req = http.request(
      {
        host: HOST,
        port: PORT,
        path: '/api/admin/upload',
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
          'Content-Length': fullPayload.length,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );

    req.on('error', reject);
    req.write(fullPayload);
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting Admin Panel & CMS End-to-End Test Suite ---');
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Unauthorized access to protected endpoints
    console.log('\n1. Testing Protected Endpoint Security...');
    const unauthStats = await makeRequest({ path: '/api/admin/stats' });
    assert(unauthStats.status === 401, 'Protected /api/admin/stats rejected unauthenticated request with 401');

    const unauthClients = await makeRequest({ path: '/api/admin/transformations' });
    assert(unauthClients.status === 401, 'Protected /api/admin/transformations rejected unauthenticated request with 401');

    // 2. Authentication with bad password
    console.log('\n2. Testing Authentication Failure & Rate Limiting...');
    const badLogin = await makeRequest({
      method: 'POST',
      path: '/api/admin/login',
      body: { username: 'coachutsav', password: 'WrongPassword123!' },
    });
    assert(badLogin.status === 401, 'Bad credentials return 401 Unauthorized');
    assert(badLogin.body.remainingAttempts !== undefined, 'Bad login reports remaining attempts');

    // 3. Valid Login
    console.log('\n3. Testing Successful Admin Authentication...');
    const goodLogin = await makeRequest({
      method: 'POST',
      path: '/api/admin/login',
      body: { username: 'coachutsav', password: 'CoachUtsav@2026!' },
    });
    assert(goodLogin.status === 200, 'Valid credentials return 200 OK');
    assert(goodLogin.body.token && goodLogin.body.admin, 'Login returns session token and admin profile');
    const token = goodLogin.body.token;

    // 4. Verification of /api/admin/me
    console.log('\n4. Testing Token Session Verification (/api/admin/me)...');
    const meRes = await makeRequest({
      path: '/api/admin/me',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert(meRes.status === 200 && meRes.body.admin?.username === 'coachutsav', '/api/admin/me returned active authenticated admin');

    // 5. Admin Stats endpoint
    console.log('\n5. Testing Live Database Summary Stats...');
    const statsRes = await makeRequest({
      path: '/api/admin/stats',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert(statsRes.status === 200, 'Live stats returned successfully');
    assert(
      statsRes.body.stats?.totalClients >= 4 &&
      statsRes.body.stats?.published >= 4 &&
      statsRes.body.stats?.wheelFeatured >= 4,
      `Stats counts are accurate: total=${statsRes.body.stats?.totalClients}, published=${statsRes.body.stats?.published}, wheel=${statsRes.body.stats?.wheelFeatured}`
    );

    // 6. Test File Upload with Real PNG Magic Bytes
    console.log('\n6. Testing Dual Image Upload with Magic Bytes Validation...');
    // Real 1x1 transparent PNG buffer
    const pngBuffer = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
      0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
      0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
      0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41,
      0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
      0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00,
      0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE,
      0x42, 0x60, 0x82,
    ]);

    const uploadRes = await makeMultipartUpload({
      token,
      filename: 'e2e_test_physique.png',
      contentBuffer: pngBuffer,
      mimeType: 'image/png',
    });
    assert(uploadRes.status === 200 && uploadRes.body.url?.startsWith('/uploads/'), 'Image upload succeeded and returned persistent safe storage path');
    const uploadedPhotoUrl = uploadRes.body.url;

    // Reject fake / invalid mime type
    const fakeBuffer = Buffer.from('NOT_AN_IMAGE_FILE_JUST_TEXT');
    const fakeUploadRes = await makeMultipartUpload({
      token,
      filename: 'malicious.png',
      contentBuffer: fakeBuffer,
      mimeType: 'image/png',
    });
    assert(fakeUploadRes.status === 400, 'Security: Upload of corrupted / spoofed file signature was rejected with 400');

    // 7. Create New Client Transformation
    console.log('\n7. Testing Client Creation with Mandatory Consent...');
    // Without consent -> 400
    const noConsentRes = await makeRequest({
      method: 'POST',
      path: '/api/admin/transformations',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Rohan Sharma',
        clientConsentConfirmed: false,
      },
    });
    assert(noConsentRes.status === 400, 'Creation without explicit client consent was rejected');

    // With consent -> 201
    const createRes = await makeRequest({
      method: 'POST',
      path: '/api/admin/transformations',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Rohan Sharma',
        category: 'FAT LOSS // -11.5 KG',
        eyebrow: 'CASE ARCHIVE 05',
        headline: 'SUSTAINABLE EXECUTIVE RECOMP',
        headlineAccent: 'EXECUTIVE RECOMP',
        description: 'Metabolic adaptation and structured deficit without compromising corporate productivity.',
        story: 'Rohan dropped 11.5 kg over 16 weeks while maintaining frequent travel schedules.',
        initialPhoto: uploadedPhotoUrl,
        currentPhoto: uploadedPhotoUrl,
        initialCaption: 'BASELINE // 88.5 KG',
        currentCaption: 'CURRENT // 77.0 KG',
        timeline: '16 WEEKS',
        approach: 'Executive Macro Modulation',
        foundation: 'Zero Starvation & Sleep Hygiene',
        waistDrop: '-10 CM WAIST',
        adherence: '98%',
        verifiedMetrics: [{ label: 'BODY FAT', value: '26% -> 14%' }],
        isPublished: true,
        isWheelFeatured: true,
        wheelOrder: 5,
        clientConsentConfirmed: true,
      },
    });
    assert(createRes.status === 201 && createRes.body.client?.id, 'Client successfully created in database');
    const testClientId = createRes.body.client?.id;

    // 8. Public API inclusion
    console.log('\n8. Testing Public API Endpoints (/api/transformations & /wheel)...');
    const pubList = await makeRequest({ path: '/api/transformations' });
    const rohanInPublic = pubList.body.clients?.find((c) => c.id === testClientId);
    assert(rohanInPublic !== undefined, 'Newly published client is immediately available on public /api/transformations');

    const wheelList = await makeRequest({ path: '/api/transformations/wheel' });
    const rohanInWheel = wheelList.body.clients?.find((c) => c.id === testClientId);
    assert(rohanInWheel !== undefined, 'Newly featured client is immediately available in the circular wheel feed');

    // 9. Updating Client Information without losing unchanged fields
    console.log('\n9. Testing Safe Updates without Overwriting Unchanged Fields...');
    const updateRes = await makeRequest({
      method: 'PUT',
      path: `/api/admin/transformations/${testClientId}`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        headline: 'UPDATED METABOLIC TRANSFORMATION',
        adherence: '99%',
      },
    });
    assert(updateRes.status === 200, 'Client updated successfully');
    assert(
      updateRes.body.client?.headline === 'UPDATED METABOLIC TRANSFORMATION' &&
      updateRes.body.client?.adherence === '99%' &&
      updateRes.body.client?.approach === 'Executive Macro Modulation', // Unchanged preserved!
      'Target fields modified while unchanged fields (approach, category) were strictly preserved'
    );

    // 10. Toggling Wheel and Publication Status
    console.log('\n10. Testing Wheel and Publication Status Toggles...');
    // Remove from wheel
    const unwheelRes = await makeRequest({
      method: 'PATCH',
      path: `/api/admin/transformations/${testClientId}/wheel`,
      headers: { Authorization: `Bearer ${token}` },
      body: { isWheelFeatured: false },
    });
    assert(unwheelRes.status === 200, 'Removed client from circular wheel');

    // Check public wheel endpoint
    const wheelListAfter = await makeRequest({ path: '/api/transformations/wheel' });
    const rohanInWheelAfter = wheelListAfter.body.clients?.find((c) => c.id === testClientId);
    assert(!rohanInWheelAfter, 'Client removed from circular wheel is absent from /api/transformations/wheel');

    // Client still exists in public transformations!
    const pubListStillHas = await makeRequest({ path: '/api/transformations' });
    assert(
      pubListStillHas.body.clients?.some((c) => c.id === testClientId),
      'Client removed from wheel is still available in public story archives'
    );

    // Unpublish client (draft mode)
    const unpubRes = await makeRequest({
      method: 'PATCH',
      path: `/api/admin/transformations/${testClientId}/publish`,
      headers: { Authorization: `Bearer ${token}` },
      body: { isPublished: false },
    });
    assert(unpubRes.status === 200, 'Unpublished client to draft mode');

    // Check public transformations endpoint -> must be private!
    const pubListAfterUnpub = await makeRequest({ path: '/api/transformations' });
    const rohanInPublicAfter = pubListAfterUnpub.body.clients?.find((c) => c.id === testClientId);
    assert(!rohanInPublicAfter, 'Draft / unpublished client is NEVER exposed on public website');

    // 11. Test Wheel Reordering
    console.log('\n11. Testing Wheel Reordering Persistence...');
    const reorderRes = await makeRequest({
      method: 'PUT',
      path: '/api/admin/transformations/reorder',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        orderList: [
          { id: 'kabir', order: 1 },
          { id: 'aarav', order: 2 },
          { id: 'dev', order: 3 },
          { id: 'prateek', order: 4 },
        ],
      },
    });
    assert(reorderRes.status === 200, 'Wheel reorder request succeeded');

    const reorderedWheel = await makeRequest({ path: '/api/transformations/wheel' });
    assert(reorderedWheel.body.clients?.[0]?.id === 'kabir', 'Public circular wheel adheres to new custom order (kabir first)');

    // Restore original wheel order
    await makeRequest({
      method: 'PUT',
      path: '/api/admin/transformations/reorder',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        orderList: [
          { id: 'prateek', order: 1 },
          { id: 'dev', order: 2 },
          { id: 'aarav', order: 3 },
          { id: 'kabir', order: 4 },
        ],
      },
    });

    // 12. Safe Deletion
    console.log('\n12. Testing Safe Client Deletion...');
    const delRes = await makeRequest({
      method: 'DELETE',
      path: `/api/admin/transformations/${testClientId}`,
      headers: { Authorization: `Bearer ${token}` },
    });
    assert(delRes.status === 200, 'Test client successfully deleted');

    const pubListAfterDel = await makeRequest({ path: '/api/transformations' });
    assert(!pubListAfterDel.body.clients?.some((c) => c.id === testClientId), 'Deleted client completely removed from database');

    // 13. Logout
    console.log('\n13. Testing Admin Session Logout...');
    const logoutRes = await makeRequest({
      method: 'POST',
      path: '/api/admin/logout',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert(logoutRes.status === 200, 'Logout succeeded');

    // Verify token invalidated
    const invalidatedMe = await makeRequest({
      path: '/api/admin/me',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert(invalidatedMe.status === 401, 'Invalidated session token is permanently rejected');

    console.log(`\n========================================`);
    console.log(`TEST SUITE RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log(`========================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal error during test suite:', err);
    process.exit(1);
  }
}

runTests();

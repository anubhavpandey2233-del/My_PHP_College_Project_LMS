
<?php

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../middleware/auth.php';

// Authenticate Student
$user = authenticate($pdo, ['student']);

// Fetch Student Certificates
$stmt = $pdo->prepare("
    SELECT
        cert.id,
        cert.user_id,
        cert.course_id,
        cert.certificate_code,
        cert.certificate_file,
        cert.issued_at,
        cert.status,
        c.title AS course_title
    FROM certificates cert
    INNER JOIN courses c ON cert.course_id = c.id
    WHERE cert.user_id = ?
    ORDER BY cert.issued_at DESC
");

$stmt->execute([$user['id']]);

$certificates = $stmt->fetchAll();

// Generate Certificate PDF URL
$baseUrl = "http://localhost/php-lms-project/backend/uploads/certificates/";

foreach ($certificates as &$certificate) {

    $certificate['certificate_url'] = !empty($certificate['certificate_file'])
        ? $baseUrl . basename($certificate['certificate_file'])
        : null;
}

unset($certificate);

// Response
sendResponse(true, "Certificates fetched successfully", $certificates);


<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../helpers/response.php';

$user = authenticate($pdo, ['admin']);

$data = json_decode(file_get_contents("php://input"), true);

$title = trim($data['title'] ?? '');
$message = trim($data['message'] ?? '');
$audience = $data['audience'] ?? 'all';
$status = $data['status'] ?? 'draft';

if ($title === '' || $message === '') {
    sendError("Title and message are required");
}

if (!in_array($audience, ['all', 'teachers', 'students'], true)) {
    sendError("Invalid audience");
}

if (!in_array($status, ['draft', 'published'], true)) {
    sendError("Invalid status");
}

try {
    $stmt = $pdo->prepare("
        INSERT INTO announcements
        (title, message, audience, status, created_by)
        VALUES (?, ?, ?, ?, ?)
    ");

    $stmt->execute([
        $title,
        $message,
        $audience,
        $status,
        $user['id']
    ]);

    sendResponse(true, "Announcement created successfully", [
        "id" => $pdo->lastInsertId()
    ], 201);

} catch (PDOException $e) {
    sendError("Failed to create announcement", null, 500);
}

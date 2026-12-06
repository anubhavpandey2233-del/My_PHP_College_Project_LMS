
<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../helpers/response.php';

$user = authenticate($pdo, ['admin']);

$data = json_decode(file_get_contents("php://input"), true);

$id = intval($data['id'] ?? 0);
$title = trim($data['title'] ?? '');
$message = trim($data['message'] ?? '');
$audience = $data['audience'] ?? '';
$status = $data['status'] ?? '';

if ($id <= 0) {
    sendError("Valid announcement ID is required");
}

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
    $check = $pdo->prepare("SELECT id FROM announcements WHERE id = ?");
    $check->execute([$id]);

    if (!$check->fetch()) {
        sendError("Announcement not found", null, 404);
    }

    $stmt = $pdo->prepare("
        UPDATE announcements
        SET title = ?, message = ?, audience = ?, status = ?
        WHERE id = ?
    ");

    $stmt->execute([
        $title,
        $message,
        $audience,
        $status,
        $id
    ]);

    sendResponse(true, "Announcement updated successfully");

} catch (PDOException $e) {
    sendError("Failed to update announcement", null, 500);
}

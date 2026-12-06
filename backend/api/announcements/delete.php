
<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../helpers/response.php';

$user = authenticate($pdo, ['admin']);

$data = json_decode(file_get_contents("php://input"), true);
$id = intval($data['id'] ?? 0);

if ($id <= 0) {
    sendError("Valid announcement ID is required");
}

try {
    $stmt = $pdo->prepare("DELETE FROM announcements WHERE id = ?");
    $stmt->execute([$id]);

    if ($stmt->rowCount() === 0) {
        sendError("Announcement not found", null, 404);
    }

    sendResponse(true, "Announcement deleted successfully");

} catch (PDOException $e) {
    sendError("Failed to delete announcement", null, 500);
}

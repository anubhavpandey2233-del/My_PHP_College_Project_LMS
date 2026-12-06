
<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../helpers/response.php';

$user = authenticate($pdo, ['admin', 'teacher', 'student']);

try {
    if ($user['role'] === 'admin') {
        $stmt = $pdo->prepare("
            SELECT a.*, u.name AS author_name
            FROM announcements a
            LEFT JOIN users u ON a.created_by = u.id
            ORDER BY a.created_at DESC
        ");
        $stmt->execute();
    } else {
        $audience = $user['role'] === 'teacher' ? 'teachers' : 'students';

        $stmt = $pdo->prepare("
            SELECT a.*, u.name AS author_name
            FROM announcements a
            LEFT JOIN users u ON a.created_by = u.id
            WHERE a.status = 'published'
            AND a.audience IN ('all', ?)
            ORDER BY a.created_at DESC
        ");
        $stmt->execute([$audience]);
    }

    $announcements = $stmt->fetchAll(PDO::FETCH_ASSOC);

    sendResponse(true, "Announcements fetched successfully", [
        "announcements" => $announcements
    ]);

} catch (PDOException $e) {
    sendError("Failed to fetch announcements", null, 500);
}

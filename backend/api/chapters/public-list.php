
<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$courseId = (int)($_GET['course_id'] ?? 0);

if (!$courseId) {
    sendError("course_id required", null, 422);
}

$stmt = $pdo->prepare("
    SELECT id, title, sort_order
    FROM chapters
    WHERE course_id = ?
    ORDER BY sort_order ASC
");
$stmt->execute([$courseId]);

$chapters = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($chapters as &$chapter) {
    $stmt2 = $pdo->prepare("
        SELECT
            id,
            chapter_id,
            title,
            CASE WHEN is_preview = 1 THEN video_url ELSE NULL END AS video_url,
            is_preview,
            sort_order
        FROM lessons
        WHERE chapter_id = ?
        ORDER BY sort_order ASC
    ");

    $stmt2->execute([$chapter['id']]);
    $chapter['lessons'] = $stmt2->fetchAll(PDO::FETCH_ASSOC);
}

unset($chapter);

sendResponse(true, "Public curriculum fetched", $chapters);

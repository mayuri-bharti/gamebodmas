<?php
header('Content-Type: application/json');

$scoresFile = 'scores.json';

// Ensure the scores file exists
if (!file_exists($scoresFile)) {
    file_put_contents($scoresFile, json_encode(["scores" => []]));
}

// Handle GET request - Return top 10 scores
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $data = file_get_contents($scoresFile);
    $scoresData = json_decode($data, true);
    
    // Safety check
    if (!isset($scoresData['scores']) || !is_array($scoresData['scores'])) {
        $scoresData = ["scores" => []];
    }
    
    // Sort scores descending
    usort($scoresData['scores'], function($a, $b) {
        return $b['score'] <=> $a['score'];
    });
    
    // Return only top 10
    $topScores = array_slice($scoresData['scores'], 0, 10);
    
    echo json_encode(["scores" => $topScores]);
    exit;
}

// Handle POST request - Add a new score
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $jsonObj = json_decode(file_get_contents('php://input'), true);
    
    if (isset($jsonObj['name']) && isset($jsonObj['score'])) {
        $name = strip_tags(trim($jsonObj['name']));
        $score = intval($jsonObj['score']);
        
        if (!empty($name)) {
            $data = file_get_contents($scoresFile);
            $scoresData = json_decode($data, true);
            
            if (!isset($scoresData['scores']) || !is_array($scoresData['scores'])) {
                $scoresData = ["scores" => []];
            }
            
            // Add new score
            $scoresData['scores'][] = [
                "name" => $name,
                "score" => $score,
                "date" => date('Y-m-d H:i:s')
            ];
            
            // Save file
            file_put_contents($scoresFile, json_encode($scoresData));
            
            echo json_encode(["status" => "success", "message" => "Score saved successfully"]);
            exit;
        }
    }
    
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid payload"]);
    exit;
}

// Invalid Method
http_response_code(405);
echo json_encode(["status" => "error", "message" => "Method not allowed"]);
?>

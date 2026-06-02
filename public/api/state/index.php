<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// 数据文件路径（与当前 PHP 文件同级）
$dataFile = __DIR__ . '/data.json';

$defaultState = [
    'eventName' => '',
    'eventDescription' => '',
    'dimensions' => [],
    'players' => [],
    'judges' => [],
    'scores' => [],
    'currentPlayerId' => null,
    'status' => 'waiting',
];

function readState($file, $default) {
    if (file_exists($file)) {
        $content = file_get_contents($file);
        if ($content !== false) {
            $decoded = json_decode($content, true);
            if ($decoded !== null) return $decoded;
        }
    }
    return $default;
}

function writeState($file, $state) {
    $json = json_encode($state, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if ($json === false) {
        return ['ok' => false, 'reason' => 'json_encode failed'];
    }
    $dir = dirname($file);
    if (!is_dir($dir)) {
        return ['ok' => false, 'reason' => 'directory does not exist: ' . $dir];
    }
    // 使用 file_put_contents + LOCK_EX 写入，Windows 上更可靠
    $result = @file_put_contents($file, $json, LOCK_EX);
    if ($result === false) {
        $err = error_get_last();
        return ['ok' => false, 'reason' => 'file_put_contents failed', 'file' => $file, 'php_error' => $err ? $err['message'] : 'unknown'];
    }
    // 验证写入内容
    $verify = file_get_contents($file);
    if ($verify !== $json) {
        return ['ok' => false, 'reason' => 'write verification failed', 'file' => $file];
    }
    return ['ok' => true, 'bytes' => $result];
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $state = readState($dataFile, $defaultState);
    echo json_encode($state, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    $incoming = json_decode($input, true);
    if ($incoming === null && $input !== '') {
        http_response_code(400);
        echo json_encode(['error' => 'invalid json']);
        exit;
    }

    $existing = readState($dataFile, $defaultState);
    $merged = $existing;

    foreach ($incoming as $key => $value) {
        if ($key === 'scores' && is_array($value)) {
            if (count($value) === 0) {
                // 前端明确清空评分（如重置流程）
                $merged['scores'] = [];
            } else {
                // 合并评分：按 judgeId + playerId 去重，保留较新的
                $scoreMap = [];
                foreach ($existing['scores'] as $s) {
                    $k = $s['judgeId'] . ':' . $s['playerId'];
                    $scoreMap[$k] = $s;
                }
                foreach ($value as $s) {
                    $k = $s['judgeId'] . ':' . $s['playerId'];
                    if (!isset($scoreMap[$k]) || ($s['createdAt'] ?? 0) >= ($scoreMap[$k]['createdAt'] ?? 0)) {
                        $scoreMap[$k] = $s;
                    }
                }
                $merged['scores'] = array_values($scoreMap);
            }
        } else {
            $merged[$key] = $value;
        }
    }

    $result = writeState($dataFile, $merged);
    if ($result['ok']) {
        echo json_encode(['ok' => true]);
    } else {
        http_response_code(500);
        echo json_encode([
            'error' => 'failed to write data file',
            'detail' => $result,
            'file' => $dataFile,
            'writable' => file_exists($dataFile) ? is_writable($dataFile) : is_writable(dirname($dataFile)),
        ]);
    }
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'method not allowed']);

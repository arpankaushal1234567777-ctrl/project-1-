<?php
header('Content-Type: application/json');

$response = ['success' => false, 'message' => 'An unknown error occurred.'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    $newHostler = json_decode($input, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        $response['message'] = 'Invalid JSON input.';
        echo json_encode($response);
        exit();
    }

    if (!isset($newHostler['name']) || !isset($newHostler['rollno']) || !isset($newHostler['dob'])) {
        $response['message'] = 'Missing required student data.';
        echo json_encode($response);
        exit();
    }

    $hostlersFile = 'Hostlers.json';
    $hostlers = [];

    if (file_exists($hostlersFile)) {
        $currentHostlers = file_get_contents($hostlersFile);
        if ($currentHostlers === false) {
            $response['message'] = 'Could not read Hostlers.json.';
            echo json_encode($response);
            exit();
        }
        $hostlers = json_decode($currentHostlers, true);
        if (json_last_error() !== JSON_ERROR_NONE && strlen($currentHostlers) > 0) {
            $response['message'] = 'Invalid JSON in Hostlers.json.';
            echo json_encode($response);
            exit();
        }
    }

    // Check for duplicate rollno
    $isDuplicate = false;
    foreach ($hostlers as $hostler) {
        if (isset($hostler['rollno']) && $hostler['rollno'] === $newHostler['rollno']) {
            $isDuplicate = true;
            break;
        }
    }

    if ($isDuplicate) {
        $response['message'] = 'Student with this enrollment number is already registered.';
        echo json_encode($response);
        exit();
    }

    $hostlers[] = $newHostler;

    if (file_put_contents($hostlersFile, json_encode($hostlers, JSON_PRETTY_PRINT)) === false) {
        $response['message'] = 'Could not write to Hostlers.json.';
        echo json_encode($response);
        exit();
    }

    $response['success'] = true;
    $response['message'] = 'Student registered successfully.';

} else {
    $response['message'] = 'Invalid request method.';
}

echo json_encode($response);
?>

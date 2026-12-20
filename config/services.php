<?php

$googleClientId = env('GOOGLE_CLIENT_ID');
$googleClientSecret = env('GOOGLE_CLIENT_SECRET');
$googleRedirect = env('GOOGLE_REDIRECT_URI');

if ($googleClientId === 'your-client-id' || $googleClientSecret === 'your-client-secret') {
    $envLines = @file(base_path('.env'), FILE_IGNORE_NEW_LINES);

    if (is_array($envLines)) {
        foreach ($envLines as $envLine) {
            if (! str_contains($envLine, '=') || str_starts_with(ltrim($envLine), '#')) {
                continue;
            }

            [$key, $value] = explode('=', $envLine, 2);
            $value = trim($value);

            if (strlen($value) >= 2 && $value[0] === '"' && $value[-1] === '"') {
                $value = substr($value, 1, -1);
            }

            if ($key === 'GOOGLE_CLIENT_ID' && ($googleClientId === 'your-client-id' || ! $googleClientId)) {
                $googleClientId = $value;
            } elseif ($key === 'GOOGLE_CLIENT_SECRET' && ($googleClientSecret === 'your-client-secret' || ! $googleClientSecret)) {
                $googleClientSecret = $value;
            } elseif ($key === 'GOOGLE_REDIRECT_URI' && ! $googleRedirect) {
                $googleRedirect = $value;
            }
        }
    }
}

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'google' => [
        'client_id' => $googleClientId,
        'client_secret' => $googleClientSecret,
        'redirect' => $googleRedirect ?: 'http://localhost:8000/auth/google/callback',
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];

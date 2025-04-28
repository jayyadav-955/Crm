<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'ids' => [
        'teams' => [
            'it'=> 4,
            'sales' => 2,
            'support' => 5,
            'accounts' => 1,
            'management'=>6
        ],
        'service_categories' => [
            'whatsapp' => 1,
            'sms' => 2,
            'calls' => 3
        ],
        'help_topics' => [
            'whatsapp' => 1,
            'sms' => 2
        ],
        'ticket_sources' => [
            'lead' => 1
        ],
        'servicehelptopic' => [
            '1' => 1,    //whatsapp '1' is id of category
            '2' => 2          //sms
        ]
    ]
];

<?php
namespace App\Services;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Arr;


    
class WhatsappService
{
    protected $apiUrl = 'https://cloudapi.wbbox.in/api/v1.0/messages/send-template/919833533311';
    protected $apiToken = 'Bearer rJTgCiyhOkODrL8FU3BA6v';

    public function sendTemplateMessage($to, $templateName, $parameters = [], $languageCode = 'en')
    {
        $payload = [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $to,
            'type' => 'template',
            'template' => [
                'name' => $templateName,
                'language' => [
                    'code' => $languageCode
                ],
                'components' => [
                    [
                        'type' => 'body',
                        'parameters' => array_map(function ($param) {
                            return [
                                'type' => 'text',
                                'text' => $param
                            ];
                        }, $parameters)
                    ]
                ]
            ]
        ];

        try {
            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
                'Authorization' => $this->apiToken,
            ])->post($this->apiUrl, $payload);

            if ($response->successful()) {
                Log::info('WhatsApp message sent successfully', ['to' => $to, 'response' => $response->json()]);
                return true;
            } else {
                Log::error('Failed to send WhatsApp message', ['to' => $to, 'error' => $response->body()]);
                return false;
            }
        } catch (\Exception $e) {
            Log::error('Error sending WhatsApp message', ['to' => $to, 'error' => $e->getMessage()]);
            return false;
        }
    }

    public function sendMailMessage($to, $subject, $body)
    {
        try {
            // Ensure $to is an array for compatibility with Mail::to()
            $recipients = Arr::wrap($to);

            // Send email using Laravel's Mail facade with explicit sender details
            Mail::raw($body, function ($message) use ($recipients, $subject) {
                $message->to($recipients)
                    ->subject($subject)
                    ->from('jayalots@gmail.com', 'jay');
            });

            Log::info('Email message sent successfully', [
                'to' => $to,
                'subject' => $subject,
              
            ]);

            return true;
        } catch (\Exception $e) {
            Log::error('Error sending email message', [
                'to' => $to,
                'subject' => $subject,
                'error' => $e->getMessage()
            ]);
            return false;
        }
    }
}
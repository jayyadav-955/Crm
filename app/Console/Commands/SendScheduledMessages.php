<?php
namespace App\Console\Commands;

use App\Models\MeetingM;
use App\Services\WhatsappService;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use App\Models\User;

class SendScheduledMessages extends Command
{
    protected $signature = 'whatsapp:send-scheduled';


    protected $description = 'Send scheduled WhatsApp messages 5 minutes before meetings';

    protected $whatsappService;

    public function __construct(WhatsappService $whatsappService)
    {
        parent::__construct();
        $this->whatsappService = $whatsappService;
    }

    public function handle()
    {
        Log::info('✅ whatsapp:send-scheduled is running');
        $now = Carbon::now();
        $windowStart = $now->copy()->subMinute();
        $windowEnd = $now->copy()->addMinutes(5);

        $this->info("Checking meetings between {$windowStart->toDateTimeString()} and {$windowEnd->toDateTimeString()}");

        $meetings = MeetingM::where('status', 'pending')
            ->whereHas('user', function ($query) {
                $query->whereNotNull('phone_no');
            })
            ->whereRaw("CONCAT(date, ' ', time) BETWEEN ? AND ?", [
                $windowStart->toDateTimeString(),
                $windowEnd->toDateTimeString()
            ])
            ->with('user')
            ->get();

        if ($meetings->isEmpty()) {
            $this->info('No meetings found for sending WhatsApp reminders.');
            Log::info('No meetings found for WhatsApp reminders', [
                'window_start' => $windowStart->toDateTimeString(),
                'window_end' => $windowEnd->toDateTimeString(),
                'now' => $now->toDateTimeString()
            ]);
            return;
        }

        foreach ($meetings as $meeting) {
            try {
                $userPhone = $meeting->user->phone_no ?? null;
                if (empty($userPhone)) {
                    throw new \Exception('User phone number is empty for user ID: ' . $meeting->user_id);
                }

                $this->whatsappService->sendTemplateMessage(
                    to: $userPhone,
                    templateName: 'school_timing',
                    parameters: [$meeting->attendee_name, $meeting->attendee_title],
                    languageCode: 'en'
                );
              

                $meeting->update(['status' => 'sent']);
                $this->info("Sent WhatsApp reminder for meeting ID: {$meeting->id} to {$userPhone}");
                Log::info('WhatsApp reminder sent', [
                    'meeting_id' => $meeting->id,
                    'recipient' => $userPhone,
                    'status' => 'sent',
                    'formatted_date' => (new \DateTime("{$meeting->date} {$meeting->time}", new \DateTimeZone('Asia/Kolkata')))
                        ->format('Y-m-d H:i:s')
                ]);
                  $this->whatsappService->sendMailMessage(
                    to: $meeting->user->email,
                    subject: 'Meeting Reminder',
                    body: <<<EOD
                        Hello {$meeting->user->name},

                         You have a meeting scheduled with: "{$meeting->attendee_name}".

                        🧑 Meeting Type: {$meeting->meeting_type}
                        🗓️ Date: {$meeting->date}
                        ⏰ Time: {$meeting->time}

                        Please be on time and come prepared.

                        Regards,  
                        jay  
                        jayalots@gmail.com
                        EOD
                );
            } catch (\Exception $e) {
                $meeting->update(['status' => 'failed']);
                $this->error("Failed to send WhatsApp reminder for meeting ID: {$meeting->id}. Error: {$e->getMessage()}");
                Log::error('Failed to send WhatsApp reminder', [
                    'meeting_id' => $meeting->id,
                    'recipient' => $userPhone ?? 'none',
                    'status' => 'failed',
                    'error' => $e->getMessage()
                ]);
            }
        }

        $this->info('Scheduled WhatsApp messages processed.');
    }
}
<?php

namespace App\Services;

use Kreait\Firebase\Messaging\CloudMessage;
use Kreait\Firebase\Messaging\Notification;
use Kreait\Firebase\Exception\Messaging\NotFound;
use Kreait\Firebase\Exception\MessagingException;
use App\Models\FcmToken;
use Kreait\Firebase\Messaging;

class FirebaseNotificationService
{
    protected $firebaseMessaging;

    public function __construct()
    {
        $this->firebaseMessaging = app('firebase.messaging');
    }

    public function sendNotification($deviceToken, $title, $body)
    {
        try {
            $notification = Notification::create($title, $body);
            $message = CloudMessage::new()
                ->toToken($deviceToken)
                ->withNotification($notification);
                
            $this->firebaseMessaging->send($message);

            return response()->json(['message' => 'Notification sent successfully']);
        } catch (NotFound $e) {
            $this->removeInvalidToken($deviceToken);
            return response()->json(['error' => 'Device token not found or invalid'], 404);
        } catch (MessagingException $e) {
            if (
                $e->getCode() === 'messaging/invalid-registration-token' ||
                $e->getCode() === 'messaging/registration-token-not-registered'
            ) {
                $this->removeInvalidToken($deviceToken);
            }
            return response()->json(['error' => 'Failed to send notification'], 500);
        } catch (\Exception $e) {
            return response()->json(['error' => 'An unexpected error occurred'], 500);
        }
    }

    public function sendMultiNotification(array $deviceTokens, $title, $body)
    {
        try {
            $notification = Notification::create($title, $body);
            $message = CloudMessage::new()->withNotification($notification);

            // Send the notification to multiple tokens
            $response = $this->firebaseMessaging->sendMulticast($message, $deviceTokens);
            // Handle the response
            $this->handleMulticastResponse($response, $deviceTokens);
        } catch (NotFound $e) {
            foreach ($deviceTokens as $deviceToken) {
                $this->removeInvalidToken($deviceToken);
            }
            return response()->json(['error' => 'Some device tokens not found or invalid'], 404);
        } catch (MessagingException $e) {
            if (
                $e->getCode() === 'messaging/invalid-registration-token' ||
                $e->getCode() === 'messaging/registration-token-not-registered'
            ) {
                foreach ($deviceTokens as $deviceToken) {
                    $this->removeInvalidToken($deviceToken);
                }
            }
            return response()->json(['error' => 'Failed to send notification'], 500);
        } catch (\Exception $e) {
            return response()->json(['error' => 'An unexpected error occurred'], 500);
        }
    }

    protected function removeInvalidToken($deviceToken)
    {
        FcmToken::where('token', $deviceToken)->delete();
    }

    protected function handleMulticastResponse($response, array $deviceTokens)
    {
        foreach ($response as $index => $result) {
            if ($result->error) {
                $this->removeInvalidToken($deviceTokens[$index]);
            }
        }
    }
}
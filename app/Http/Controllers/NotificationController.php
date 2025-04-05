<?php

namespace App\Http\Controllers;

use App\Models\FcmToken;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function storeDeviceToken(Request $request)
    {
        $request->validate(['device_token' => 'required|string']);

        Auth::user()->tokens()->updateOrCreate(
            ['device_token' => $request->device_token],
            ['device_token' => $request->device_token]
        );

        return response()->json(['message' => 'Device token saved']);
    }

    public function markAsSeen($id)
    {
        $notification = auth()->user()->notifications()->find($id);

        if ($notification) {
            $notification->delete();
            return response()->json(['success' => true]);
        }

        return response()->json(['error' => 'Notification not found'], 404);
    }

    // for reference only

    // public function handle(BookingCreated $event): void
    // {
    //     $booking = $event->booking;
    //     $vendorId = $booking->vendor_id;

    //     $user_id=get_vendor_admin_id($vendorId);
    //     $deviceTokens = FCMToken::where([
    //         ['model_id', $user_id],
    //         ['model_type', VendorUser::class]
    //     ])->pluck('token')->toArray();

    //     if (!empty($deviceTokens)) {
    //         $title = "New Booking Received";
    //         $body = "A new booking has been created for " . $booking->date . " at " . $booking->start_time;

    //         // Send Firebase notification
    //         $fnotice = new FirebaseNotificationService();

    //         $fnotice->sendMultiNotification($deviceTokens, $title, $body);
    //     }
    // }

    // for reference only

}

<?php

namespace App\Observers;

use App\Models\Order;
use App\Notifications\UserNotification;
use Illuminate\Support\Facades\Notification;

class OrderObserver
{
    /**
     * Handle the Order "created" event.
     */
    public function created(Order $order): void
    {
        //
    }

    /**
     * Handle the Order "updated" event.
     */
    public function updated(Order $order): void
    {
        if ($order->isDirty('manager_status')) {
            $oldStatus = $order->getOriginal('manager_status');
            $newStatus = $order->manager_status;

            if ($oldStatus === 'pending') {
                if ($newStatus === 'approved') {
                    Notification::send($order->createdBy, new UserNotification([
                        "title" => "Form Approved!",
                        "description" => "Payment Form Approved by Manager",
                        "link" => route('payment.show', $order->id)
                    ]));
                } elseif ($newStatus === 'rejected') {
                    Notification::send($order->createdBy, new UserNotification([
                        "title" => "Form Rejected",
                        "description" => "Payment Form Rejected by Manager",
                        "link" => route('payment.show', $order->id)
                    ]));
                }
            }
        }

        if ($order->isDirty('accounts_status')) {
            $oldStatus = $order->getOriginal('accounts_status');
            $newStatus = $order->accounts_status;

            if ($oldStatus === 'pending') {
                if ($newStatus === 'approved') {
                    Notification::send($order->createdBy, new UserNotification([
                        "title" => "Form Approved!",
                        "description" => "Payment Form Approved by Accounts",
                        "link" => route('payment.show', $order->id)
                    ]));
                } elseif ($newStatus === 'rejected') {
                    Notification::send($order->createdBy, new UserNotification([
                        "title" => "Form Rejected",
                        "description" => "Payment Form Rejected by Accounts",
                        "link" => route('payment.show', $order->id)
                    ]));
                }
            }
        }
    }

    /**
     * Handle the Order "deleted" event.
     */
    public function deleted(Order $order): void
    {
        //
    }

    /**
     * Handle the Order "restored" event.
     */
    public function restored(Order $order): void
    {
        //
    }

    /**
     * Handle the Order "force deleted" event.
     */
    public function forceDeleted(Order $order): void
    {
        //
    }
}

<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Order;
use App\Models\OrderItems;
use App\Models\Service;
use App\Models\Transaction;
use App\Models\Bank;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Faker\Factory as Faker;

class OrderSeeder extends Seeder
{
    public function run()
    {
        $faker = Faker::create();
        $companies = Company::with('services')->get();
        $banks = Bank::where('status', 1)->get();
        $months = ['2025-01', '2025-02', '2025-03', '2025-04'];

        foreach ($companies as $company) {
            $categories = $company->services
                ->map(fn($service) => [
                    'category_id' => $service->category_id,
                    'platform_id' => $service->platform_id,
                ])
                ->unique(function ($item) {
                    return $item['category_id'] . '-' . $item['platform_id'];
                })
                ->values();

            foreach ($months as $month) {
                if ($categories->count() < 2) {
                    continue;
                }

                $selectedCategories = $categories->random(2);

                foreach ($selectedCategories as $cat) {
                    $categoryId = $cat['category_id'];
                    $platformId = $cat['platform_id'];
                    $services = Service::where('category_id', $categoryId)->get();

                    if ($services->isEmpty()) continue;

                    $createdAt = Carbon::createFromFormat('Y-m-d', $month . '-' . rand(1, 28));

                    // Determine payment type based on credit limit
                    $paymentType = $company->credit_limit > 0
                        ? $faker->randomElement(['partial_paid', 'postpaid'])
                        : 'prepaid';

                    // Create order first with zero total
                    $order = Order::create([
                        'company_id' => $company->id,
                        'category_id' => $categoryId,
                        'platform_id' => $platformId,
                        'payment_type' => $paymentType,
                        'total_amount' => 0, // placeholder
                        'amount_pending' => 0,
                        'created_by' => $company->account_manager,
                        'manager_status' => 'approved',
                        'accounts_status' => 'approved',
                        'remark' => $faker->sentence,
                        'created_at' => $createdAt,
                        'updated_at' => $createdAt,
                    ]);

                    // Create OrderItems and calculate total
                    $selectedServices = $services->count() >= 2 ? $services->random(2) : $services;
                    $totalAmount = 0;

                    foreach ($selectedServices as $service) {
                        $quantity = rand(10000, 100000);
                        $unitPrice = $service->price;
                        $taxPercent = $company->charge_tax ? 18 : 0;
                        $itemTotal = $quantity * $unitPrice * (1 + $taxPercent / 100);
                        $totalAmount += $itemTotal;

                        OrderItems::create([
                            'order_id' => $order->id,
                            'service_id' => $service->id,
                            'unit_price' => $unitPrice,
                            'quantity' => $quantity,
                            'extra_quantity' => 0,
                            'tax_percent' => $taxPercent,
                            'total_amount' => $itemTotal,
                            'created_at' => $createdAt,
                            'updated_at' => $createdAt,
                        ]);
                    }

                    // Update total amount in the order
                    $order->update(['total_amount' => $totalAmount]);

                    // Add transaction if required
                    if (in_array($paymentType, ['prepaid', 'partial_paid'])) {
                        $paidAmount = $paymentType === 'prepaid'
                            ? $totalAmount
                            : rand(1000, intval($totalAmount * 0.8));

                        $paymentDate = (clone $createdAt)->addDays(rand(1, 10));

                        $transaction = Transaction::create([
                            'bank_id' => $banks->random()->id,
                            'amount' => $paidAmount,
                            'transaction_type' => $faker->randomElement(['neft', 'upi', 'cheque']),
                            'transaction_id' => $faker->uuid,
                            'payment_date' => $paymentDate,
                            'remark' => $faker->sentence,
                            'created_at' => $paymentDate,
                            'updated_at' => $paymentDate,
                        ]);

                        $order->update(['amount_pending' => $totalAmount - $paidAmount]);

                        $order->transactions()->attach($transaction->id);
                    }else{
                        $order->update(['amount_pending' => $totalAmount]);
                    }
                }
            }
        }
    }
}

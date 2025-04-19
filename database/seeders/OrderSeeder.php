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

        // Fetch companies, services, and banks
        $companies = Company::all();

        $banks = Bank::where('status', 1)->get();

        foreach ($companies as $company) {
            // Generate random number of orders per company over the last 3 years
            for ($i = 0; $i < 10; $i++) {
                $paymentType = $faker->randomElement(['prepaid', 'postpaid', 'partial_paid']);
                $baseTotalAmount = $faker->randomFloat(2, 1000, 10000);
                $managerStatus = $faker->randomElement([null, 'approved', 'pending']);
                $accountsStatus = $faker->randomElement(['approved', 'pending']);
                $createdAt = $faker->dateTimeBetween('-3 years', 'now'); // Order date within last 3 years

                // Create Order
                $category = $company->services->random();
                $order = Order::create([
                    'company_id' => $company->id,
                    'category_id' => $category->category_id,
                    'platform_id' => $category->platform_id,
                    'payment_type' => $paymentType,
                    'total_amount' => $baseTotalAmount,
                    'created_by' => $company->account_manager,
                    'manager_status' => $managerStatus,
                    'accounts_status' => $accountsStatus,
                    'remark' => $faker->sentence,
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]);

                // Create OrderItems
                $services = Service::where('category_id', $category->category_id)->get();
                $selectedServices = $services->count() >= 2
                    ? $services->random(2)
                    : $services;

                foreach ($selectedServices as $service) {
                    $quantity = rand(1000, 500000);
                    $unitPrice = $service->price;
                    $taxPercent = $company->charge_tax ? 18 : 0;
                    $itemTotal = $quantity * $unitPrice * (1 + $taxPercent / 100);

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

                // Create Transaction if needed
                if (in_array($paymentType, ['prepaid', 'partial_paid'])) {
                    $transactionAmount = $paymentType === 'prepaid'
                        ? $baseTotalAmount
                        : rand(500, intval($baseTotalAmount));

                    $paymentDate = (clone $createdAt)->modify('+' . rand(0, 15) . ' days');

                    $transaction = Transaction::create([
                        'bank_id' => $banks->random()->id,
                        'amount' => $transactionAmount,
                        'transaction_type' => $faker->randomElement(['neft', 'imps', 'cheque', 'cash_deposit', 'upi']),
                        'transaction_id' => $faker->uuid,
                        'payment_date' => $paymentDate,
                        'remark' => $faker->sentence,
                        'created_at' => $paymentDate,
                        'updated_at' => $paymentDate,
                    ]);

                    $order->transactions()->attach($transaction->id);
                }
            }
        }
    }
}

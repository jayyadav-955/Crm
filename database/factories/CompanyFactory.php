<?php

namespace Database\Factories;

use App\Models\BusinessType;
use App\Models\PostalCode;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Company>
 */
class CompanyFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $businessTypes = BusinessType::pluck('id')->toArray();
        $postalCodes = PostalCode::pluck('pincode')->toArray();
        $amangers = User::where('team_id', config('services.ids.teams.sales'))->pluck('id')->toArray();

        return [
            'company_name'     => $this->faker->company,
            'business_type' => $this->faker->randomElement($businessTypes),
            'client_type'      => $this->faker->randomElement(['Admin', 'Reseller', 'User']),
            'email'            => $this->faker->unique()->companyEmail,
            'a_email'          => $this->faker->unique()->safeEmail,
            'phone'            => $this->faker->unique()->numerify('##########'),
            'a_phone'          => $this->faker->unique()->numerify('##########'),
            'address_line'     => $this->faker->streetAddress,
            'pincode'          => $this->faker->randomElement($postalCodes),
            'country'          => 'India',
            'charge_tax'       => $this->faker->boolean,
            'cp_name'          => $this->faker->name,
            'credit_limit'     => $this->faker->randomFloat(2, 10000, 100000), // 1k to 100k
            'credit_days'      => $this->faker->randomElement([7, 15, 30, 45, 90]),
            'account_manager'  => $this->faker->randomElement($amangers),
        ];
    }
}
